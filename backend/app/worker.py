import os
import time
import json
import uuid
import logging
import redis
from transformers import pipeline

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("infernoserve_worker")

# Configurations
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
REDIS_DB = int(os.getenv("REDIS_DB", 0))
QUEUE_NAME = "infernoserve_queue"

# Unique worker ID
WORKER_ID = f"worker_{uuid.uuid4().hex[:8]}"
logger.info(f"Starting InfernoServe ML Worker: {WORKER_ID}")

# Initialize Model (caches locally or downloads first time)
logger.info("Initializing HuggingFace DistilBERT pipeline...")
start_model_load = time.time()
nlp = pipeline(
    "sentiment-analysis",
    model="distilbert-base-uncased-finetuned-sst-2-english",
    device=-1 # Use CPU for container reference compatibility (GPU requires extra Docker drivers)
)
logger.info(f"Model successfully loaded in {time.time() - start_model_load:.2f}s")

# Connect to Redis
try:
    r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=REDIS_DB, decode_responses=True)
    r.ping()
    # Register worker
    r.sadd("active_workers", WORKER_ID)
    logger.info(f"Worker {WORKER_ID} successfully registered with Redis.")
except Exception as e:
    logger.error(f"Failed to connect to Redis: {e}")
    r = None


def process_queue():
    if r is None:
        logger.error("Redis connection is unavailable. Exiting...")
        return
        
    logger.info("Worker is ready and listening for jobs...")
    
    while True:
        try:
            # Block and wait for a task from the list
            # queue_name is the key, wait indefinitely (0)
            task_data_raw = r.blpop(QUEUE_NAME, timeout=0)
            
            if not task_data_raw:
                continue
                
            # blpop returns a tuple: (queue_name, value)
            _, payload_str = task_data_raw
            payload = json.loads(payload_str)
            
            task_id = payload["task_id"]
            text = payload["text"]
            enqueue_timestamp = payload.get("timestamp", time.time())
            
            logger.info(f"[{WORKER_ID}] Processing task {task_id}")
            
            # Update status in Redis to PROCESSING
            r.hset(f"status:{task_id}", "status", "PROCESSING")
            r.hset(f"status:{task_id}", "worker_id", WORKER_ID)
            
            # Start timing the model inference
            inference_start = time.time()
            
            # Run model prediction
            outputs = nlp(text)
            prediction = outputs[0] # {"label": "POSITIVE"/"NEGATIVE", "score": 0.999}
            
            inference_duration_ms = (time.time() - inference_start) * 1000
            queue_wait_ms = (inference_start - enqueue_timestamp) * 1000
            if queue_wait_ms < 0:
                queue_wait_ms = 0.0
                
            # Prepare result payload
            result_payload = {
                "sentiment": prediction["label"],
                "confidence": round(prediction["score"], 4),
                "text": text
            }
            
            # Update status in Redis to COMPLETED
            r.hset(f"status:{task_id}", mapping={
                "status": "COMPLETED",
                "result": json.dumps(result_payload),
                "queue_wait_ms": str(queue_wait_ms),
                "inference_time_ms": str(inference_duration_ms)
            })
            
            # Increment stats
            r.incr("stats:jobs_processed")
            
            logger.info(f"[{WORKER_ID}] Task {task_id} completed. Inference: {inference_duration_ms:.2f}ms. Wait: {queue_wait_ms:.2f}ms")
            
        except Exception as e:
            logger.error(f"Error processing task: {e}")
            time.sleep(1) # Prevent tight loop on continuous errors


if __name__ == "__main__":
    try:
        process_queue()
    finally:
        # Cleanup worker registration upon exit
        if r:
            try:
                r.srem("active_workers", WORKER_ID)
                logger.info(f"Deregistered worker {WORKER_ID} from active worker list.")
            except Exception as e:
                logger.error(f"Failed to deregister worker: {e}")
