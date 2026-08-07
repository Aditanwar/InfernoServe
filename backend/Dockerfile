FROM python:3.11-slim as builder

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir --user -r requirements.txt

# Create cache directory and pre-download the model weights during the build phase
# This ensures that containers start instantly and don't load/download model files at runtime.
RUN python -c "from transformers import pipeline; pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english')"

# ----------------------------------------------------
# Runner Stage
# ----------------------------------------------------
FROM python:3.11-slim as runner

WORKDIR /app

# Copy python dependencies from builder
COPY --from=builder /root/.local /root/.local
# Copy Hugging Face cache containing downloaded model files
COPY --from=builder /root/.cache/huggingface /root/.cache/huggingface

ENV PATH=/root/.local/bin:$PATH
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

# Copy project files
COPY app/ app/

# Expose port for FastAPI
EXPOSE 8000

# Default cmd (can be overridden in docker-compose for the worker)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
