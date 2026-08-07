import os
import uuid
import json
import logging
from typing import Dict, Any, Optional
from fastapi import FastAPI, HTTPException, status, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import redis

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("infernoserve_api")

app = FastAPI(
    title="InfernoServe AI Model Serving Gateway",
    version="1.0.0",
    description="High-performance asynchronous inference API gateway for transformer models."
)

# Enable CORS for the frontend dashboard
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Redis configurations
REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = int(os.getenv("REDIS_PORT", 6379))
REDIS_DB = int(os.getenv("REDIS_DB", 0))
QUEUE_NAME = "infernoserve_queue"

# Setup Redis connection pool
try:
    redis_pool = redis.ConnectionPool(
        host=REDIS_HOST,
        port=REDIS_PORT,
        db=REDIS_DB,
        decode_responses=True,
        socket_timeout=5.0
    )
    def get_redis_client():
        return redis.Redis(connection_pool=redis_pool)
except Exception as e:
    logger.error(f"Failed to initialize Redis connection pool: {e}")
    get_redis_client = None


# Pydantic Schemas
class InferenceRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=500, description="The input text for sentiment analysis.")

class InferenceResponse(BaseModel):
    task_id: str
    status: str
    message: str

class TaskResult(BaseModel):
    task_id: str
    status: str
    result: Optional[Dict[str, Any]] = None
    executing_worker: Optional[str] = None
    queue_wait_ms: Optional[float] = None
    inference_time_ms: Optional[float] = None


@app.get("/health", status_code=status.HTTP_200_OK)
def health_check(r: redis.Redis = Depends(get_redis_client)):
    try:
        r.ping()
        redis_status = "healthy"
    except Exception:
        redis_status = "unhealthy"
    
    return {
        "status": "online",
        "redis": redis_status,
        "services": {
            "api_gateway": "healthy",
            "model": "distilbert-base-uncased"
        }
    }


@app.post("/inference/analyze", response_model=InferenceResponse, status_code=status.HTTP_202_ACCEPTED)
def submit_inference(request: InferenceRequest, r: redis.Redis = Depends(get_redis_client)):
    if r is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, 
            detail="Redis queue is unavailable"
        )
    
    # Generate unique Task ID
    task_id = f"task_{uuid.uuid4().hex[:16]}"
    
    # Construct task payload
    task_payload = {
        "task_id": task_id,
        "text": request.text,
        "timestamp": redis.time.time() if hasattr(redis, "time") else 0.0 # to calculate queue wait time
    }
    
    try:
        # Save initial task status
        r.hset(f"status:{task_id}", mapping={
            "status": "QUEUED",
            "text": request.text,
            "created_at": str(task_payload["timestamp"])
        })
        # Set TTL on status key to avoid memory leakage (expire after 1 hour)
        r.expire(f"status:{task_id}", 3600)

        # Enqueue task in Redis list
        r.rpush(QUEUE_NAME, json.dumps(task_payload))
        logger.info(f"Task {task_id} successfully queued.")
        
        return InferenceResponse(
            task_id=task_id,
            status="QUEUED",
            message="Inference job successfully added to Redis queue."
        )
    except Exception as e:
        logger.error(f"Error queueing task {task_id}: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference queue write failed: {str(e)}"
        )


@app.get("/inference/tasks/{task_id}", response_model=TaskResult)
def get_task_result(task_id: str, r: redis.Redis = Depends(get_redis_client)):
    if r is None:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE, 
            detail="Redis cache is unavailable"
        )
    
    # Fetch job info from hash
    task_info = r.hgetall(f"status:{task_id}")
    if not task_info:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, 
            detail=f"Task {task_id} not found or expired."
        )
    
    task_status = task_info.get("status")
    
    if task_status == "QUEUED":
        return TaskResult(task_id=task_id, status="QUEUED")
    elif task_status == "PROCESSING":
        return TaskResult(task_id=task_id, status="PROCESSING")
    elif task_status == "COMPLETED":
        # Load computed results
        result_json = task_info.get("result")
        result = json.loads(result_json) if result_json else None
        
        return TaskResult(
            task_id=task_id,
            status="COMPLETED",
            result=result,
            executing_worker=task_info.get("worker_id"),
            queue_wait_ms=float(task_info.get("queue_wait_ms", 0)),
            inference_time_ms=float(task_info.get("inference_time_ms", 0))
        )
    else:
        return TaskResult(task_id=task_id, status="FAILED")


@app.get("/infrastructure/metrics")
def get_infra_metrics(r: redis.Redis = Depends(get_redis_client)):
    if r is None:
        return {"queue_depth": 0, "active_workers": 0}
        
    try:
        # Queue length
        queue_depth = r.llen(QUEUE_NAME)
        # Fetch active workers (registered set)
        active_workers = r.smembers("active_workers")
        # System statistics
        processed_jobs = int(r.get("stats:jobs_processed") or 0)
        
        return {
            "queue_depth": queue_depth,
            "active_workers_count": len(active_workers),
            "active_workers": list(active_workers),
            "total_jobs_processed": processed_jobs,
            "uptime_seconds": int(r.get("stats:uptime") or 3600)
        }
    except Exception as e:
        logger.error(f"Failed to query metrics: {e}")
        return {"queue_depth": 0, "active_workers_count": 0}
