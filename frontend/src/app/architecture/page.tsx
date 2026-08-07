"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Zap, 
  Database, 
  Cpu, 
  Flame, 
  Layers, 
  ArrowRight,
  Activity,
  Terminal,
  Settings,
  HardDrive
} from "lucide-react";
import { useSimulation } from "../../context/SimulationContext";

interface NodeData {
  id: string;
  name: string;
  sub: string;
  icon: React.ElementType;
  color: string;
  accent: string;
  glow: string;
  desc: string;
  metrics: { label: string; value: string | number; icon: React.ElementType }[];
  details: string[];
}

export default function ArchitecturePage() {
  const { metrics, queueDepth } = useSimulation();
  const [selectedNode, setSelectedNode] = useState<string>("api-gateway");

  const nodes: NodeData[] = [
    {
      id: "api-gateway",
      name: "API Gateway",
      sub: "FastAPI Service",
      icon: Zap,
      color: "border-phonk-blue/40 text-phonk-blue",
      accent: "bg-phonk-blue/10 text-phonk-blue",
      glow: "rgba(0, 212, 255, 0.4)",
      desc: "An asynchronous FastAPI server handling high-throughput ingress, generating Task IDs, pushing payloads to Redis, and serving long-poll status checks.",
      metrics: [
        { label: "Active Conns", value: "248 / sec", icon: Activity },
        { label: "RPS (Throughput)", value: `${metrics.rps.toFixed(1)} req/s`, icon: Zap },
        { label: "Client Timeout", value: "30s max", icon: Settings },
      ],
      details: [
        "Built on Uvicorn ASGI server with uvloop backend.",
        "Fully asynchronous endpoints utilizing FastAPI Depends caching injection.",
        "Decoupled architecture: returns HTTP 202 Accepted, preventing client-side timeouts on deep model layers.",
      ],
    },
    {
      id: "redis-queue",
      name: "Redis Queue",
      sub: "Message Broker",
      icon: Database,
      color: "border-phonk-crimson/40 text-phonk-crimson",
      accent: "bg-phonk-crimson/10 text-phonk-crimson",
      glow: "rgba(255, 46, 99, 0.4)",
      desc: "An in-memory Redis database acting as the core task queue (FIFO list) and task status storage, coordinating communications between API processes and worker threads.",
      metrics: [
        { label: "Queue Depth", value: `${queueDepth} jobs`, icon: Layers },
        { label: "Pending Jobs", value: queueDepth, icon: Activity },
        { label: "Redis Memory", value: "8.4 MB", icon: HardDrive },
      ],
      details: [
        "Implements FIFO list queue using LPUSH / BLPOP operations.",
        "Task statuses stored under hash keys 'status:{task_id}' with a strict 1-hour expiration TTL.",
        "Average list read-write execution: <1.2ms.",
      ],
    },
    {
      id: "worker-cluster",
      name: "Worker Cluster",
      sub: "Distributed Workers",
      icon: Cpu,
      color: "border-phonk-purple/40 text-phonk-purple",
      accent: "bg-phonk-purple/10 text-phonk-purple",
      glow: "rgba(139, 92, 246, 0.4)",
      desc: "A cluster of Python background worker processes performing BLPOP operations on the Redis queue, executing machine learning inferences, and writing results to the cache.",
      metrics: [
        { label: "Worker Count", value: `${metrics.activeWorkersCount} Online`, icon: Cpu },
        { label: "Processing Rate", value: `${(metrics.rps * 0.98).toFixed(1)} /s`, icon: Activity },
        { label: "Success Rate", value: `${metrics.successRate}%`, icon: Zap },
      ],
      details: [
        "Workers poll Redis asynchronously via blocking pop loops.",
        "Auto-scales dynamically based on current queue depth and user stress test configurations.",
        "Resource overhead is controlled (approx. 450MB per worker container caching model weights).",
      ],
    },
    {
      id: "distilbert-model",
      name: "DistilBERT Model",
      sub: "Hugging Face Transformer",
      icon: Flame,
      color: "border-phonk-blue/40 text-phonk-blue",
      accent: "bg-phonk-blue/10 text-phonk-blue",
      glow: "rgba(0, 212, 255, 0.4)",
      desc: "DistilBERT model (distilbert-base-uncased-finetuned-sst-2-english) pre-cached in memory, performing PyTorch sequence-classification checks on input sentences.",
      metrics: [
        { label: "Model Size", value: "268 MB", icon: HardDrive },
        { label: "Model Latency", value: `${metrics.avgLatency}ms avg`, icon: Zap },
        { label: "Accuracy Score", value: "93.5% SST-2", icon: Activity },
      ],
      details: [
        "Lightweight transformer architecture with 6 layers, 768 hidden size, 12 attention heads.",
        "Model layers loaded inside PyTorch pipeline container during build stage to prevent cold starts.",
        "Runs inference in CPU mode, optimizing cost-per-inference on standard cloud clusters.",
      ],
    },
    {
      id: "results-cache",
      name: "Results Cache",
      sub: "Redis Hash Cache",
      icon: Layers,
      color: "border-phonk-purple/40 text-phonk-purple",
      accent: "bg-phonk-purple/10 text-phonk-purple",
      glow: "rgba(139, 92, 246, 0.4)",
      desc: "A structured key-value cache layer within Redis storing completed sentiment classification outputs (labels and confidence scores) for fast client polling.",
      metrics: [
        { label: "Hit Ratio", value: `${metrics.cacheHitRate}%`, icon: Zap },
        { label: "Miss Ratio", value: `${100 - metrics.cacheHitRate}%`, icon: Activity },
        { label: "Cache Size", value: "244 Keys", icon: HardDrive },
      ],
      details: [
        "Ingress clients bypass ML evaluation if matching task hash exists in Results cache.",
        "Improves system scalability for identical or highly repeating text prompts.",
        "Dynamic TTL automatically deletes cached tasks after 3600 seconds.",
      ],
    },
  ];

  const currentNode = nodes.find((n) => n.id === selectedNode) || nodes[0];

  return (
    <div className="flex flex-col gap-12">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
          System <span className="text-gradient-purple-blue">Architecture</span>
        </h1>
        <p className="text-muted-gray text-sm mt-2 max-w-2xl leading-relaxed">
          Interactive architecture visualization of InfernoServe's async model serving cluster. Click on any component node to inspect its live logs, system details, and design specifications.
        </p>
      </div>

      {/* SVG Pipeline Diagram */}
      <div className="glass-panel p-8 rounded-3xl border-white/5 relative overflow-hidden flex flex-col items-center">
        {/* Glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-phonk-purple/5 blur-[120px] pointer-events-none -z-10" />

        {/* Nodes Flex Grid */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-4 w-full relative z-10 items-center">
          {nodes.map((node, index) => {
            const NodeIcon = node.icon;
            const isSelected = selectedNode === node.id;

            return (
              <React.Fragment key={node.id}>
                {/* Component Node Card */}
                <button
                  onClick={() => setSelectedNode(node.id)}
                  className={`w-full p-4 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden group ${
                    isSelected
                      ? `bg-secondary/80 border-phonk-purple/80 shadow-[0_0_20px_rgba(139,92,246,0.3)]`
                      : `bg-secondary/40 border-white/5 hover:border-white/20 hover:bg-secondary/60`
                  }`}
                >
                  {/* Subtle Node Indicator */}
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-mono text-[9px] text-muted-gray tracking-wider">NODE_0{index + 1}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        node.id === "worker-cluster" && metrics.activeWorkersCount === 0
                          ? "bg-phonk-crimson"
                          : "bg-phonk-blue"
                      }`}
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${node.accent} border border-white/5 group-hover:scale-110 transition-transform duration-300`}>
                      <NodeIcon className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="text-xs text-muted-gray uppercase font-mono tracking-wider font-light">
                        {node.sub}
                      </span>
                      <span className="text-sm font-bold text-white truncate">{node.name}</span>
                    </div>
                  </div>
                </button>

                {/* Animated connector for MD+ viewports */}
                {index < nodes.length - 1 && (
                  <div className="hidden md:flex justify-center items-center pointer-events-none relative h-2">
                    <div className="w-full h-[1px] bg-white/5 relative">
                      <motion.div
                        animate={{ x: ["0%", "100%"] }}
                        transition={{
                          repeat: Infinity,
                          duration: 2,
                          delay: index * 0.4,
                          ease: "linear" as const,
                        }}
                        className="absolute top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-phonk-blue shadow-[0_0_8px_#00D4FF]"
                      />
                    </div>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Component Inspector Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Component Description & Metrics */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-6">
            <div className="flex items-center gap-3.5">
              <div className={`p-3 rounded-xl ${currentNode.accent} border border-white/5`}>
                {React.createElement(currentNode.icon, { className: "w-6 h-6" })}
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-muted-gray uppercase font-mono tracking-wider">
                  {currentNode.sub}
                </span>
                <h2 className="text-xl font-bold text-white font-display">{currentNode.name}</h2>
              </div>
            </div>

            <p className="text-sm text-muted-gray leading-relaxed font-light">
              {currentNode.desc}
            </p>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
              {currentNode.metrics.map((metric, idx) => {
                const MetricIcon = metric.icon;
                return (
                  <div key={idx} className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-muted-gray text-xs">
                      <MetricIcon className="w-3.5 h-3.5 text-phonk-purple" />
                      <span>{metric.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-white font-mono">{metric.value}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Component Technical Specs / Logs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-phonk-purple" />
                <span className="font-mono text-xs text-white uppercase tracking-wider">Technical Specifications</span>
              </div>
              <span className="text-[10px] text-muted-gray font-mono">SPEC_V1.0</span>
            </div>

            <ul className="flex flex-col gap-3">
              {currentNode.details.map((detail, idx) => (
                <li key={idx} className="flex gap-2.5 items-start text-xs text-muted-gray leading-relaxed font-mono">
                  <span className="text-phonk-purple select-none mt-0.5">❯</span>
                  <span>{detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
