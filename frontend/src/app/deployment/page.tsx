"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { 
  Box, 
  Terminal as TerminalIcon, 
  Play, 
  CheckCircle2, 
  Layers, 
  HardDrive,
  Copy,
  Check
} from "lucide-react";

export default function DeploymentPage() {
  const [activeTab, setActiveTab] = useState<"compose" | "build" | "logs">("compose");
  const [buildStep, setBuildStep] = useState<number>(-1); // -1 idle, 0 to 5 build, 6 completed
  const [composeUp, setComposeUp] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const dockerComposeContent = `version: '3.8'

services:
  # Message Broker & Status Cache
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    networks:
      - infernoserve_net

  # FastAPI Gateway Service
  api-gateway:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - REDIS_HOST=redis
    depends_on:
      - redis
    networks:
      - infernoserve_net

  # DistilBERT ML Worker Service
  ml-worker:
    build:
      context: .
      dockerfile: Dockerfile
    command: ["python", "app/worker.py"]
    environment:
      - REDIS_HOST=redis
    depends_on:
      - redis
    networks:
      - infernoserve_net

networks:
  infernoserve_net:
    driver: bridge

volumes:
  redis_data:`;

  const buildLogs = [
    "Sending build context to Docker daemon  48.25MB",
    "Step 1/13 : FROM python:3.11-slim as builder",
    " ---> 7bc19a4e3204 (Downloaded python:3.11-slim base image)",
    "Step 2/13 : WORKDIR /app",
    " ---> Using cache",
    "Step 3/13 : COPY requirements.txt .",
    " ---> Using cache",
    "Step 4/13 : RUN pip install --no-cache-dir --user -r requirements.txt",
    " ---> Running in 8c9d21e8e2fa",
    "      Collecting fastapi (0.110.0), uvicorn (0.28.0), redis (5.0.3), transformers (4.38.0)",
    "      Downloading torch CPU wheels (92.5 MB)... Done.",
    " ---> e8a12b8f3d1e",
    "Step 5/13 : RUN python -c \"from transformers import pipeline; pipeline('sentiment-analysis', model='distilbert-base-uncased-finetuned-sst-2-english')\"",
    " ---> Downloading distilbert base model weights (268 MB)...",
    "      Progress: 100% completed. Cached weights saved locally.",
    " ---> d9a2f1c834a3",
    "Step 6/13 : FROM python:3.11-slim as runner",
    " ---> 7bc19a4e3204",
    "Step 7/13 : COPY --from=builder /root/.local /root/.local",
    " ---> a8b212f38c92",
    "Step 8/13 : COPY --from=builder /root/.cache/huggingface /root/.cache/huggingface",
    " ---> f9b8c7d6e5a4",
    "Step 9/13 : COPY app/ app/",
    " ---> b8f2a71d9e8c",
    "Successfully built image: infernoserve-ml-stack:latest"
  ];

  const upLogs = [
    "Creating network \"backend_infernoserve_net\" with driver \"bridge\"",
    "Creating volume \"backend_redis_data\" with default driver",
    "Creating infernoserve-redis ... done",
    "Creating infernoserve-api   ... done",
    "Creating infernoserve-worker ... done",
    "Attaching to infernoserve-redis, infernoserve-api, infernoserve-worker",
    "redis_1   | 1:C 11 Jun 2026 12:00:01.124 # oO0OoO0OoO0Oo Redis is starting oO0OoO0OoO0Oo",
    "redis_1   | 1:C 11 Jun 2026 12:00:01.124 * Running mode=standalone, port=6379.",
    "redis_1   | 1:M 11 Jun 2026 12:00:01.125 * Ready to accept connections tcp",
    "api_1     | INFO:     Started server process [1]",
    "api_1     | INFO:     Waiting for application startup.",
    "api_1     | INFO:     Application startup complete.",
    "api_1     | INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)",
    "worker_1  | INFO:     Starting InfernoServe ML Worker: worker_01",
    "worker_1  | INFO:     Initializing HuggingFace DistilBERT pipeline...",
    "worker_1  | INFO:     HuggingFace model cache verified. Loading local weights...",
    "worker_1  | INFO:     Model successfully loaded in 0.12s",
    "worker_1  | INFO:     Worker worker_01 successfully registered with Redis.",
    "worker_1  | INFO:     Worker is ready and listening for jobs..."
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(dockerComposeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const triggerBuild = () => {
    setActiveTab("build");
    setBuildStep(0);
    setComposeUp(false);

    const steps = [
      { step: 1, delay: 1000 },
      { step: 2, delay: 2000 },
      { step: 3, delay: 3500 },
      { step: 4, delay: 5000 },
      { step: 5, delay: 6500 },
    ];

    steps.forEach((s) => {
      setTimeout(() => {
        setBuildStep(s.step);
      }, s.delay);
    });
  };

  const triggerUp = () => {
    if (buildStep < 5) {
      alert("Please build the Docker image first!");
      return;
    }
    setActiveTab("logs");
    setComposeUp(true);
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
          Docker <span className="text-gradient-purple-blue">Deployment</span>
        </h1>
        <p className="text-muted-gray text-sm mt-2 max-w-2xl leading-relaxed font-light">
          Orchestrate and deploy the model serving cluster locally. Bundled using multi-stage Dockerfiles optimizing image footprints and caching model weights in the container layers.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Walkthrough */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-5">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Deployment Operations
            </h2>

            <p className="text-xs text-muted-gray leading-relaxed font-light">
              InfernoServe relies on multi-container deployments. The setup packages a FastAPI gateway routing client traffic and a background ML worker reading queues from a Redis container.
            </p>

            <div className="flex flex-col gap-3">
              {/* Build button */}
              <button
                onClick={triggerBuild}
                className="w-full py-3 rounded-xl border border-phonk-purple/40 bg-phonk-purple/10 hover:bg-phonk-purple/20 text-white font-bold flex items-center justify-center gap-2 transition-all duration-200"
              >
                <Layers className="w-4 h-4 text-phonk-purple" />
                docker compose build
              </button>

              {/* Up button */}
              <button
                onClick={triggerUp}
                disabled={buildStep < 5}
                className="w-full py-3 rounded-xl border border-phonk-blue/40 bg-phonk-blue/10 hover:bg-phonk-blue/20 text-white font-bold flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-40 disabled:hover:bg-phonk-blue/10"
              >
                <Play className="w-4 h-4 text-phonk-blue" />
                docker compose up
              </button>
            </div>
          </div>

          {/* Docker Optimization details */}
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Docker Layer Caching
            </h2>
            <div className="flex gap-3 items-start text-xs text-muted-gray leading-relaxed">
              <HardDrive className="w-5 h-5 text-phonk-blue shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-white font-mono">Pre-downloading Model Weights</span>
                <p className="font-light">
                  To prevent heavy cold starts, Hugging Face weight downloads are cached during the image build pipeline. This speeds up worker boots to under 200 milliseconds.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Terminals */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {/* Tab bar header */}
          <div className="flex items-center gap-2 bg-secondary/40 border border-white/5 p-1 rounded-xl self-start">
            <button
              onClick={() => setActiveTab("compose")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors duration-200 ${
                activeTab === "compose" ? "bg-white/5 border border-white/10 text-white" : "text-muted-gray hover:text-white"
              }`}
            >
              docker-compose.yml
            </button>
            <button
              onClick={() => setActiveTab("build")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors duration-200 ${
                activeTab === "build" ? "bg-white/5 border border-white/10 text-white" : "text-muted-gray hover:text-white"
              }`}
            >
              Build Console
            </button>
            <button
              onClick={() => setActiveTab("logs")}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold font-mono transition-colors duration-200 ${
                activeTab === "logs" ? "bg-white/5 border border-white/10 text-white" : "text-muted-gray hover:text-white"
              }`}
            >
              Container Logs
            </button>
          </div>

          {/* Terminal Box */}
          <div className="glass-panel rounded-2xl border-white/5 overflow-hidden flex flex-col shadow-2xl">
            {/* Window bar */}
            <div className="bg-secondary px-4 py-3 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-2">
                <TerminalIcon className="w-4 h-4 text-phonk-purple" />
                <span className="text-xs font-mono text-white">
                  {activeTab === "compose" ? "docker-compose.yml" : activeTab === "build" ? "bash — docker compose build" : "bash — docker compose up"}
                </span>
              </div>
              
              {activeTab === "compose" ? (
                <button
                  onClick={handleCopyCode}
                  className="p-1 rounded bg-white/5 hover:bg-white/10 text-muted-gray hover:text-white transition-colors duration-150"
                  title="Copy Docker Compose file"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              ) : (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-phonk-blue opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-phonk-blue"></span>
                </span>
              )}
            </div>

            {/* Content pane */}
            <div className="p-6 bg-black/60 min-h-[360px] max-h-[440px] overflow-y-auto font-mono text-[11px] leading-relaxed no-scrollbar text-left">
              {activeTab === "compose" && (
                <pre className="text-muted-gray font-mono whitespace-pre">{dockerComposeContent}</pre>
              )}

              {activeTab === "build" && (
                <div className="flex flex-col gap-2 font-mono">
                  {buildStep === -1 ? (
                    <span className="text-muted-gray italic">Awaiting build trigger... Run 'docker compose build' to see layers compile.</span>
                  ) : (
                    <>
                      {buildLogs.slice(0, buildStep === 0 ? 3 : buildStep === 1 ? 7 : buildStep === 2 ? 11 : buildStep === 3 ? 14 : buildStep === 4 ? 18 : buildLogs.length).map((log, idx) => (
                        <div key={idx} className={log.includes("Successfully") ? "text-green-400 font-bold" : "text-muted-gray"}>
                          {log}
                        </div>
                      ))}
                      {buildStep < 5 && (
                        <div className="flex items-center gap-2 text-phonk-purple mt-2">
                          <span className="w-3.5 h-3.5 border border-t-transparent border-phonk-purple rounded-full animate-spin" />
                          <span>Compiling container artifacts...</span>
                        </div>
                      )}
                      {buildStep === 5 && (
                        <div className="flex items-center gap-2 text-green-400 font-bold mt-2">
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Image build completed. Ready to spin up cluster.</span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}

              {activeTab === "logs" && (
                <div className="flex flex-col gap-2 font-mono">
                  {!composeUp ? (
                    <span className="text-muted-gray italic">Containers offline. Trigger 'docker compose up' to start the system.</span>
                  ) : (
                    upLogs.map((log, idx) => {
                      let color = "text-muted-gray";
                      if (log.includes("redis_1")) color = "text-phonk-crimson";
                      else if (log.includes("api_1")) color = "text-phonk-blue";
                      else if (log.includes("worker_1")) color = "text-phonk-purple font-semibold";
                      else if (log.includes("Creating")) color = "text-white font-bold";
                      return (
                        <div key={idx} className={color}>
                          {log}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
