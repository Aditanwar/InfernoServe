"use client";

import React, { createContext, useContext, useState, useEffect, useRef } from "react";

export interface SimulatedTask {
  id: string;
  text: string;
  sentiment?: "POSITIVE" | "NEGATIVE";
  confidence?: number;
  status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
  workerId?: string;
  queueWaitMs?: number;
  inferenceTimeMs?: number;
  timestamp: number;
}

export interface WorkerInfo {
  id: string;
  status: "IDLE" | "PROCESSING" | "OFFLINE";
  jobsProcessed: number;
  avgLatency: number;
  cpu: number;
  memory: number;
}

export interface SystemLog {
  id: string;
  text: string;
  timestamp: string;
  type: "info" | "success" | "warn" | "error" | "redis" | "worker" | "api";
}

export interface ChartDataPoint {
  time: string;
  throughput: number;
  latency: number;
  queueDepth: number;
}

interface SimulationContextType {
  tasks: SimulatedTask[];
  workers: WorkerInfo[];
  logs: SystemLog[];
  chartData: ChartDataPoint[];
  activeUsers: number;
  isLoadTesting: boolean;
  loadTestDuration: number;
  queueDepth: number;
  metrics: {
    rps: number;
    activeWorkersCount: number;
    avgLatency: number;
    p50: number;
    p95: number;
    successRate: number;
    errorRate: number;
    cacheHitRate: number;
  };
  addLog: (text: string, type?: SystemLog["type"]) => void;
  submitTask: (text: string) => Promise<SimulatedTask>;
  setWorkerStatus: (id: string, status: "IDLE" | "PROCESSING" | "OFFLINE") => void;
  startLoadTest: () => void;
  stopLoadTest: () => void;
  clearLogs: () => void;
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

const INITIAL_WORKERS: WorkerInfo[] = [
  { id: "worker_01", status: "IDLE", jobsProcessed: 142, avgLatency: 215, cpu: 12, memory: 412 },
  { id: "worker_02", status: "IDLE", jobsProcessed: 98, avgLatency: 228, cpu: 8, memory: 398 },
  { id: "worker_03", status: "IDLE", jobsProcessed: 165, avgLatency: 204, cpu: 15, memory: 405 },
  { id: "worker_04", status: "OFFLINE", jobsProcessed: 0, avgLatency: 0, cpu: 0, memory: 0 },
];

export function SimulationProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<SimulatedTask[]>([]);
  const [workers, setWorkers] = useState<WorkerInfo[]>(INITIAL_WORKERS);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [chartData, setChartData] = useState<ChartDataPoint[]>([]);
  const [isLoadTesting, setIsLoadTesting] = useState(false);
  const [loadTestDuration, setLoadTestDuration] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);

  // References for keeping track of logs/queues to bypass render closures
  const logsRef = useRef(logs);
  logsRef.current = logs;

  const tasksRef = useRef<SimulatedTask[]>([]);
  tasksRef.current = tasks;

  const addLog = (text: string, type: SystemLog["type"] = "info") => {
    const timeStr = new Date().toLocaleTimeString();
    const newLog: SystemLog = {
      id: `log_${Math.random().toString(36).substring(2, 11)}`,
      text,
      timestamp: timeStr,
      type,
    };
    setLogs((prev) => [newLog, ...prev].slice(0, 100)); // Cap logs at 100
  };

  // Helper to append a text analysis result
  const analyzeSentimentMock = (text: string) => {
    const positiveWords = ["good", "love", "amazing", "great", "excellent", "awesome", "fast", "scalable", "nice", "perfect", "deploy"];
    const negativeWords = ["bad", "slow", "error", "fail", "broken", "worst", "hate", "leak", "bug", "crash", "high latency"];
    
    let score = 0.5 + (Math.random() - 0.5) * 0.3; // base score
    
    const lowerText = text.toLowerCase();
    positiveWords.forEach((word) => {
      if (lowerText.includes(word)) score += 0.15;
    });
    negativeWords.forEach((word) => {
      if (lowerText.includes(word)) score -= 0.15;
    });

    score = Math.max(0.01, Math.min(0.99, score));
    return {
      sentiment: score >= 0.5 ? "POSITIVE" as const : "NEGATIVE" as const,
      confidence: score >= 0.5 ? score : 1 - score,
    };
  };

  // Submit job programmatically
  const submitTask = (text: string): Promise<SimulatedTask> => {
    return new Promise((resolve) => {
      const taskId = `task_${Math.random().toString(36).substring(2, 10)}`;
      addLog(`[API Gateway] POST /inference/analyze - Accepted query "${text.substring(0, 30)}${text.length > 30 ? "..." : ""}"`, "api");
      
      const newTask: SimulatedTask = {
        id: taskId,
        text,
        status: "QUEUED",
        timestamp: Date.now(),
      };
      
      setTasks((prev) => [newTask, ...prev].slice(0, 50));
      addLog(`[Redis Queue] LPUSH ${taskId} to infernoserve_queue`, "redis");

      // Execute in worker pool after dynamic queue wait
      resolve(newTask);
    });
  };

  // Turn workers online/offline or set status
  const setWorkerStatus = (id: string, newStatus: "IDLE" | "PROCESSING" | "OFFLINE") => {
    setWorkers((prev) =>
      prev.map((w) => {
        if (w.id === id) {
          let updated = { ...w, status: newStatus };
          if (newStatus === "OFFLINE") {
            updated.cpu = 0;
            updated.memory = 0;
            addLog(`[Cluster] Worker ${id} taken OFFLINE`, "warn");
          } else if (w.status === "OFFLINE") {
            updated.memory = 380 + Math.random() * 50;
            addLog(`[Cluster] Worker ${id} initialized. HuggingFace model cache verified. Status: IDLE`, "worker");
          }
          return updated;
        }
        return w;
      })
    );
  };

  // Start / Stop stress test
  const startLoadTest = () => {
    setIsLoadTesting(true);
    setLoadTestDuration(0);
    setActiveUsers(50);
    addLog("[Locust Simulator] Commencing load test with 50 concurrent users...", "warn");
  };

  const stopLoadTest = () => {
    setIsLoadTesting(false);
    setActiveUsers(0);
    addLog("[Locust Simulator] Load testing stopped.", "info");
  };

  const clearLogs = () => setLogs([]);

  // Calculate stats based on recent tasks and active state
  const onlineWorkers = workers.filter((w) => w.status !== "OFFLINE");
  const queueDepth = tasks.filter((t) => t.status === "QUEUED").length;

  const completedTasks = tasks.filter((t) => t.status === "COMPLETED");
  const avgLatency = completedTasks.length > 0
    ? Math.round(completedTasks.reduce((acc, t) => acc + ((t.queueWaitMs || 0) + (t.inferenceTimeMs || 0)), 0) / completedTasks.length)
    : 218; // base reference

  // Calculate p50 and p95
  const latencies = completedTasks.map((t) => (t.queueWaitMs || 0) + (t.inferenceTimeMs || 0)).sort((a, b) => a - b);
  const p50 = latencies.length > 0 ? latencies[Math.floor(latencies.length * 0.5)] : 215;
  const p95 = latencies.length > 0 ? latencies[Math.floor(latencies.length * 0.95)] : 285;

  const successRate = 100; // Mock 100% since no true failures simulated unless worker offline
  const errorRate = onlineWorkers.length === 0 && queueDepth > 0 ? 100 : 0;

  // Cache hit rate simulation
  const cacheHitRate = completedTasks.length > 0 
    ? Math.round((completedTasks.filter(t => (t.queueWaitMs || 0) < 5).length / completedTasks.length) * 100)
    : 15;

  // Real-time loop to consume the queue and update stats
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Core worker engine processing jobs in the queue
      const queuedJobs = tasksRef.current.filter((t) => t.status === "QUEUED");
      const availableWorker = workers.find((w) => w.status === "IDLE");

      if (queuedJobs.length > 0 && availableWorker) {
        const targetJob = queuedJobs[queuedJobs.length - 1]; // FIFO queue
        const wId = availableWorker.id;

        // Set worker and job status to processing
        setWorkers((prev) =>
          prev.map((w) => (w.id === wId ? { ...w, status: "PROCESSING", cpu: 85 + Math.random() * 10 } : w))
        );
        setTasks((prev) =>
          prev.map((t) => (t.id === targetJob.id ? { ...t, status: "PROCESSING", workerId: wId } : t))
        );

        addLog(`[Redis Queue] BLPOP - Task ${targetJob.id} fetched by ${wId}`, "redis");
        addLog(`[${wId}] Executing DistilBERT inference on CPU...`, "worker");

        // Simulate inference delay
        const queueWaitMs = Date.now() - targetJob.timestamp;
        const inferenceTimeMs = Math.round(180 + Math.random() * 45); // 180ms - 225ms

        setTimeout(() => {
          const prediction = analyzeSentimentMock(targetJob.text);
          
          setTasks((prev) =>
            prev.map((t) =>
              t.id === targetJob.id
                ? {
                    ...t,
                    status: "COMPLETED",
                    sentiment: prediction.sentiment,
                    confidence: prediction.confidence,
                    queueWaitMs,
                    inferenceTimeMs,
                  }
                : t
            )
          );

          setWorkers((prev) =>
            prev.map((w) =>
              w.id === wId
                ? {
                    ...w,
                    status: "IDLE",
                    jobsProcessed: w.jobsProcessed + 1,
                    cpu: 10 + Math.random() * 10,
                    avgLatency: Math.round((w.avgLatency * w.jobsProcessed + queueWaitMs + inferenceTimeMs) / (w.jobsProcessed + 1)),
                  }
                : w
            )
          );

          addLog(`[${wId}] Sentiment: ${prediction.sentiment} (${(prediction.confidence * 100).toFixed(1)}%) in ${inferenceTimeMs}ms`, "success");
          addLog(`[Redis Cache] SET status:${targetJob.id} -> COMPLETED (TTL 3600)`, "redis");
        }, inferenceTimeMs);
      }

      // 2. Simulate random incoming traffic
      const incomingChance = isLoadTesting ? 0.95 : 0.25;
      if (Math.random() < incomingChance && onlineWorkers.length > 0) {
        const textOptions = [
          "InfernoServe is blazing fast, sub-300ms latency is amazing!",
          "This API Gateway setup is extremely robust, love the design.",
          "I hit a connection pool failure, this needs debugging immediately.",
          "FastAPI and Redis works super well for microservice scaling.",
          "DistilBERT is a bit heavy but serving it asynchronously works great.",
          "Phonk music makes coding 10x faster, highly recommended.",
          "MLOps platform is running stable with zero packet drop."
        ];
        const randomText = textOptions[Math.floor(Math.random() * textOptions.length)];
        const text = isLoadTesting ? `[LoadTest] ${randomText} (Seq: ${Math.floor(Math.random() * 1000)})` : randomText;
        
        submitTask(text);
      }

      // 3. Update Load Test timer and logs
      if (isLoadTesting) {
        setLoadTestDuration((prev) => prev + 1);
        if (Math.random() < 0.3) {
          addLog(`[Locust Simulator] Active users: 50. Total requests sent: ${tasksRef.current.length}`, "info");
        }
      }

      // 4. Update worker resource metrics fluctuation (CPU, Memory jitter)
      setWorkers((prev) =>
        prev.map((w) => {
          if (w.status === "OFFLINE") return w;
          if (w.status === "PROCESSING") return w; // handled inside task timeout
          return {
            ...w,
            cpu: Math.max(2, Math.min(20, Math.round(w.cpu + (Math.random() - 0.5) * 3))),
            memory: Math.max(380, Math.min(460, Math.round(w.memory + (Math.random() - 0.5) * 4))),
          };
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoadTesting, workers, onlineWorkers.length]);

  // Feed Chart Data
  useEffect(() => {
    const chartInterval = setInterval(() => {
      const timeLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
      
      // Calculate current throughput (RPS) in the last few seconds
      const currentRps = isLoadTesting ? Math.round(18 + Math.random() * 6) : Math.round(1 + Math.random() * 2);
      
      const newPoint: ChartDataPoint = {
        time: timeLabel,
        throughput: currentRps,
        latency: avgLatency,
        queueDepth: queueDepth,
      };

      setChartData((prev) => [...prev, newPoint].slice(-15)); // Keep last 15 points
    }, 2000);

    return () => clearInterval(chartInterval);
  }, [isLoadTesting, avgLatency, queueDepth]);

  const metrics = {
    rps: isLoadTesting ? 22 + Math.floor(Math.random() * 3) : queueDepth > 0 ? 1.5 : 0.5,
    activeWorkersCount: onlineWorkers.length,
    avgLatency,
    p50,
    p95,
    successRate,
    errorRate,
    cacheHitRate,
  };

  return (
    <SimulationContext.Provider
      value={{
        tasks,
        workers,
        logs,
        chartData,
        activeUsers,
        isLoadTesting,
        loadTestDuration,
        queueDepth,
        metrics,
        addLog,
        submitTask,
        setWorkerStatus,
        startLoadTest,
        stopLoadTest,
        clearLogs,
      }}
    >
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);
  if (!context) {
    throw new Error("useSimulation must be used within a SimulationProvider");
  }
  return context;
}
