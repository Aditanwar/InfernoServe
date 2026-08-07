"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, 
  Terminal as TerminalIcon, 
  CheckCircle2, 
  Clock, 
  Cpu, 
  Send,
  Loader2,
  ThumbsUp,
  ThumbsDown
} from "lucide-react";
import { useSimulation, SimulatedTask } from "../../context/SimulationContext";

type StepState = "pending" | "active" | "completed";

interface TimelineStep {
  label: string;
  desc: string;
  status: StepState;
}

export default function PlaygroundPage() {
  const { submitTask, workers } = useSimulation();
  const [inputText, setInputText] = useState("InfernoServe is an exceptionally scalable and lightning fast platform!");
  const [currentStep, setCurrentStep] = useState<number>(-1); // -1 is idle
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [result, setResult] = useState<SimulatedTask | null>(null);
  
  const terminalEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll console
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [consoleLogs]);

  const addConsoleLog = (text: string) => {
    setConsoleLogs((prev) => [...prev, `[${new Date().toLocaleTimeString()}] ${text}`]);
  };

  const runAnalysis = async () => {
    if (!inputText.trim()) return;
    
    // Reset states
    setCurrentStep(0);
    setResult(null);
    setConsoleLogs([]);
    
    // Find an online worker for logs
    const onlineWorkers = workers.filter((w) => w.status !== "OFFLINE");
    const selectedWorker = onlineWorkers.length > 0 
      ? onlineWorkers[Math.floor(Math.random() * onlineWorkers.length)].id 
      : "worker_01";

    const taskId = `task_${Math.random().toString(36).substring(2, 10)}`;
    const queueWait = Math.round(40 + Math.random() * 60);
    const inferenceTime = Math.round(180 + Math.random() * 45);

    // Step 1: Submit
    addConsoleLog(`[Client] Initiating POST request to http://localhost:8000/inference/analyze`);
    addConsoleLog(`[Client] Payload: { "text": "${inputText.substring(0, 45)}${inputText.length > 45 ? "..." : ""}" }`);
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Step 2: Queue
    setCurrentStep(1);
    addConsoleLog(`[API Gateway] HTTP POST 202 Accepted. Generated task ID: ${taskId}`);
    addConsoleLog(`[API Gateway] LPUSH ${taskId} to Redis Queue: 'infernoserve_queue'`);
    await new Promise((resolve) => setTimeout(resolve, 800));

    // Step 3: Worker picked task
    setCurrentStep(2);
    addConsoleLog(`[Redis Queue] Queue depth is currently 1. Invoking worker pool.`);
    addConsoleLog(`[Redis Queue] BLPOP - Worker '${selectedWorker}' fetched task ${taskId}`);
    addConsoleLog(`[${selectedWorker}] Setting task status to: PROCESSING`);
    await new Promise((resolve) => setTimeout(resolve, 600));

    // Step 4: Model Inference
    setCurrentStep(3);
    addConsoleLog(`[${selectedWorker}] Pre-processing tokens... Tensor shape: [1, 24]`);
    addConsoleLog(`[${selectedWorker}] Executing PyTorch forward pass on DistilBERT model weights`);
    await new Promise((resolve) => setTimeout(resolve, inferenceTime));

    // Step 5: Result Store
    setCurrentStep(4);
    const positiveWords = ["good", "love", "amazing", "great", "excellent", "awesome", "fast", "scalable", "nice", "perfect", "deploy"];
    const negativeWords = ["bad", "slow", "error", "fail", "broken", "worst", "hate", "leak", "bug", "crash", "high latency"];
    let score = 0.5 + (Math.random() - 0.5) * 0.3;
    const lowerText = inputText.toLowerCase();
    positiveWords.forEach((word) => { if (lowerText.includes(word)) score += 0.15; });
    negativeWords.forEach((word) => { if (lowerText.includes(word)) score -= 0.15; });
    score = Math.max(0.01, Math.min(0.99, score));
    const sentiment = score >= 0.5 ? "POSITIVE" : "NEGATIVE";
    const confidence = score >= 0.5 ? score : 1 - score;

    addConsoleLog(`[${selectedWorker}] Inference succeeded. Class output: ${sentiment} (${(confidence * 100).toFixed(1)}%)`);
    addConsoleLog(`[${selectedWorker}] HSET status:${taskId} in Redis cache database`);
    await new Promise((resolve) => setTimeout(resolve, 500));

    // Step 6: Response Delivered
    setCurrentStep(5);
    addConsoleLog(`[API Gateway] Client polled task status:${taskId} -> COMPLETED`);
    addConsoleLog(`[Client] Connection closed. Total elapsed time: ${queueWait + inferenceTime}ms`);

    // Submit actual context task in background to feed dashboard
    submitTask(inputText);

    setResult({
      id: taskId,
      text: inputText,
      sentiment,
      confidence,
      status: "COMPLETED",
      workerId: selectedWorker,
      queueWaitMs: queueWait,
      inferenceTimeMs: inferenceTime,
      timestamp: Date.now(),
    });
  };

  const steps: TimelineStep[] = [
    { label: "Request Submitted", desc: "FastAPI endpoint resolves ingress payload", status: currentStep > 0 ? "completed" : currentStep === 0 ? "active" : "pending" },
    { label: "Queued in Redis", desc: "Task pushed to queue (LPUSH) in cache broker", status: currentStep > 1 ? "completed" : currentStep === 1 ? "active" : "pending" },
    { label: "Worker Picked Task", desc: "Active worker pulls job (BLPOP) from Redis", status: currentStep > 2 ? "completed" : currentStep === 2 ? "active" : "pending" },
    { label: "Model Inference", desc: "DistilBERT evaluates text tensors on CPU", status: currentStep > 3 ? "completed" : currentStep === 3 ? "active" : "pending" },
    { label: "Result Stored", desc: "Scores cached as JSON with strict TTL boundary", status: currentStep > 4 ? "completed" : currentStep === 4 ? "active" : "pending" },
    { label: "Response Delivered", desc: "API Gateway returns results packet to Client", status: currentStep === 5 ? "completed" : "pending" },
  ];

  return (
    <div className="flex flex-col gap-12">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
          Inference <span className="text-gradient-purple-blue">Playground</span>
        </h1>
        <p className="text-muted-gray text-sm mt-2 max-w-2xl leading-relaxed">
          Input a sentence to test model inference. The engine executes a DistilBERT model pipeline in the background and visualizes each microsecond step.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Input and Timeline */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Input Box */}
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Inference Input Box
            </h2>
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                disabled={currentStep >= 0 && currentStep < 5}
                placeholder="Type anything to analyze its sentiment..."
                className="w-full h-32 px-4 py-3 bg-secondary/35 border border-white/5 focus:border-phonk-purple/50 focus:outline-none rounded-xl text-white font-sans text-sm resize-none disabled:opacity-50 transition-colors duration-200"
              />
            </div>
            <button
              onClick={runAnalysis}
              disabled={currentStep >= 0 && currentStep < 5}
              className="px-6 py-3.5 bg-gradient-to-r from-phonk-purple to-phonk-crimson text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:scale-[1.01] hover:shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-all duration-200 disabled:opacity-50 disabled:scale-100 disabled:shadow-none"
            >
              {currentStep >= 0 && currentStep < 5 ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Analyzing pipeline...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Analyze Sentiment
                </>
              )}
            </button>
          </div>

          {/* Timeline Animation */}
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Inference Pipeline Timeline
            </h2>

            <div className="flex flex-col gap-6 relative pl-6 border-l border-white/5">
              {steps.map((step, idx) => (
                <div key={idx} className="relative flex flex-col gap-1 items-start text-left">
                  {/* Timeline dot */}
                  <div className="absolute left-[-31px] top-1">
                    {step.status === "completed" ? (
                      <div className="w-4 h-4 rounded-full bg-phonk-blue border border-black flex items-center justify-center shadow-[0_0_8px_#00D4FF]">
                        <CheckCircle2 className="w-2.5 h-2.5 text-black" />
                      </div>
                    ) : step.status === "active" ? (
                      <div className="w-4 h-4 rounded-full bg-phonk-purple border border-black flex items-center justify-center shadow-[0_0_8px_#8B5CF6]">
                        <Loader2 className="w-2.5 h-2.5 text-white animate-spin" />
                      </div>
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-secondary border border-white/10" />
                    )}
                  </div>

                  <span className={`text-sm font-bold transition-colors duration-200 ${
                    step.status === "active" ? "text-phonk-purple glow-purple" : 
                    step.status === "completed" ? "text-phonk-blue" : "text-muted-gray"
                  }`}>
                    {step.label}
                  </span>
                  <span className="text-xs text-muted-gray font-light">
                    {step.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Output and Terminal Logs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Results Output */}
          <AnimatePresence mode="wait">
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-6 relative overflow-hidden"
              >
                {/* Glow border based on sentiment */}
                <div className={`absolute inset-x-0 bottom-0 h-[2px] ${
                  result.sentiment === "POSITIVE" ? "bg-phonk-blue glow-blue" : "bg-phonk-crimson glow-crimson"
                }`} />

                <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
                  Inference Results
                </h2>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {result.sentiment === "POSITIVE" ? (
                      <div className="w-12 h-12 rounded-xl bg-phonk-blue/10 border border-phonk-blue/40 flex items-center justify-center text-phonk-blue">
                        <ThumbsUp className="w-6 h-6" />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-phonk-crimson/10 border border-phonk-crimson/40 flex items-center justify-center text-phonk-crimson">
                        <ThumbsDown className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex flex-col">
                      <span className="text-xs text-muted-gray uppercase font-mono tracking-wider">Sentiment Score</span>
                      <span className={`text-xl font-extrabold font-display ${
                        result.sentiment === "POSITIVE" ? "text-phonk-blue" : "text-phonk-crimson"
                      }`}>
                        {result.sentiment}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col text-right">
                    <span className="text-xs text-muted-gray uppercase font-mono">Confidence</span>
                    <span className="text-xl font-mono font-bold text-white">
                      {(result.confidence! * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-4 text-xs font-mono">
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-gray text-[10px]">INFERENCE</span>
                    <span className="text-white font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-phonk-purple" />
                      {result.inferenceTimeMs}ms
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-gray text-[10px]">QUEUE WAIT</span>
                    <span className="text-white font-semibold flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-phonk-blue" />
                      {result.queueWaitMs}ms
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 text-right">
                    <span className="text-muted-gray text-[10px]">WORKER</span>
                    <span className="text-white font-semibold flex items-center gap-1 justify-end">
                      <Cpu className="w-3.5 h-3.5 text-phonk-crimson" />
                      {result.workerId}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Futuristic Terminal Logs */}
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4 font-mono bg-black/60 shadow-inner">
            <div className="flex items-center gap-2 border-b border-white/5 pb-2">
              <TerminalIcon className="w-4 h-4 text-phonk-purple" />
              <span className="text-xs text-white uppercase tracking-wider">Microservice Pipeline Logs</span>
            </div>

            <div className="h-64 overflow-y-auto flex flex-col gap-2 text-[11px] leading-relaxed no-scrollbar font-mono text-left">
              {consoleLogs.length === 0 ? (
                <span className="text-muted-gray italic">Awaiting inference request submission...</span>
              ) : (
                consoleLogs.map((log, index) => {
                  let colorClass = "text-muted-gray";
                  if (log.includes("[Client]")) colorClass = "text-white font-semibold";
                  else if (log.includes("[API Gateway]")) colorClass = "text-phonk-blue";
                  else if (log.includes("[Redis")) colorClass = "text-phonk-crimson";
                  else if (log.includes("[worker") || log.includes("[Worker")) colorClass = "text-phonk-purple";
                  else if (log.includes("Sentiment:")) colorClass = "text-green-400 font-bold";
                  
                  return (
                    <div key={index} className={colorClass}>
                      {log}
                    </div>
                  );
                })
              )}
              <div ref={terminalEndRef} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
