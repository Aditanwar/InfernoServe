# InfernoServe AI — Asynchronous Inference Platform

InfernoServe AI is an enterprise-grade machine learning model serving platform hosting a DistilBERT sentiment analysis model behind a decoupled, high-performance FastAPI and Redis queue architecture.

This documentation represents **Phase 1: Architecture & Data Flow Design** of the project.

---

## 1. System Boundaries & decoupled Architecture

To ensure the API gateway remains non-blocking and capable of sub-ms responses under extreme ingress loads, InfernoServe decouples the HTTP client transaction cycle from the transformer model evaluation.

```
                  ┌───────────────────────────────┐
                  │            Client             │
                  └──────────────┬────────────────┘
                                 │
                   1. POST raw   │  5. GET check status
                   text data     │  (polling task_id)
                                 ▼
                  ┌───────────────────────────────┐
                  │      API Gateway (FastAPI)     │
                  └──────────────┬────────────────┘
                                 │
                   2. LPUSH      │  6. HGET result
                   task payload  │  (cache read)
                                 ▼
                  ┌───────────────────────────────┐
                  │       Redis Queue & Cache     │◄────────────────┐
                  └──────────────┬────────────────┘                 │
                                 │                                  │
                                 │ 3. BLPOP                         │ 4. HSET result
                                 │ (FIFO pick)                      │ (cache write)
                                 ▼                                  │
                  ┌───────────────────────────────┐                 │
                  │      Worker Pool (Python)     ├─────────────────┘
                  └──────────────┬────────────────┘
                                 │
                                 │ ML Inference
                                 ▼
                  ┌───────────────────────────────┐
                  │    DistilBERT-SST-2 Model     │
                  └───────────────────────────────┘
```

### Decoupled Job Lifecycle:
1. **Client Ingress**: The client transmits raw text queries as a POST payload to the FastAPI gateway.
2. **Task Registration**: The Gateway validates the input using Pydantic, generates a unique `task_id` (UUID), stores an initial status of `QUEUED` in the Redis cache, and responds with `HTTP 202 Accepted` immediately.
3. **Queue Push**: The Gateway serializes and pushes the task data onto a Redis FIFO list (`LPUSH infernoserve_queue`).
4. **Worker Consuming**: Background worker processes poll the list using blocking pop (`BLPOP infernoserve_queue 0`). This ensures tasks are immediately distributed to idle workers in a FIFO order.
5. **Model Evaluation**: The worker thread marks the task as `PROCESSING`, executes tokenization, runs the forward inference pass on the DistilBERT model, and writes the classification results to the Redis cache (`HSET status:{task_id}`).
6. **Polled Retrieval**: The client polls `GET /inference/tasks/{task_id}` until the cache status reads `COMPLETED`, returning the final confidence scores and latency metrics.

---

## 2. Component Specifications

### API Gateway (FastAPI)
- **Framework**: FastAPI (ASGI) powered by Uvicorn. Selected for native asynchronous coroutines and automatic Swagger documentation.
- **Role**: Validates payloads, coordinates queue push operations, and serves result lookups.

### Message Broker & Status Cache (Redis)
- **Role**: In-memory broker hosting:
  - `infernoserve_queue` (List): The FIFO queue.
  - `status:{task_id}` (Hash): Job statuses, timestamps, worker logs, and inference outputs.
- **TTL Constraint**: All cache results expire automatically after 3600 seconds to prevent RAM bloating.

### Worker Pool
- **Role**: Python scripts polling the queue and executing model evaluations on CPU/GPU.
- **Model**: Hugging Face’s **DistilBERT** (`distilbert-base-uncased-finetuned-sst-2-english`). It has 60% of the size of BERT while retaining 97% of its language understanding performance, making it highly optimized for low-latency CPU serving.
