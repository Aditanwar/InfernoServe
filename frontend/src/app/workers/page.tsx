"use client";

import React from "react";
import { motion } from "framer-motion";
import { 
  Cpu, 
  Settings, 
  Activity, 
  Database,
  Power,
  TrendingUp,
  HardDrive,
  Clock
} from "lucide-react";
import { useSimulation, WorkerInfo } from "../../context/SimulationContext";

export default function WorkersPage() {
  const { workers, setWorkerStatus, queueDepth } = useSimulation();

  const handleToggleWorker = (worker: WorkerInfo) => {
    if (worker.status === "OFFLINE") {
      setWorkerStatus(worker.id, "IDLE");
    } else {
      setWorkerStatus(worker.id, "OFFLINE");
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            Worker <span className="text-gradient-purple-blue">Management</span>
          </h1>
          <p className="text-muted-gray text-sm mt-2 max-w-xl">
            Scale and inspect background model inference instances. Stop processes to observe queue accumulation and dynamic scaling.
          </p>
        </div>

        {/* Global summary badge */}
        <div className="flex items-center gap-3">
          <div className="glass-panel px-4 py-2.5 rounded-xl border-white/5 flex items-center gap-2 text-xs font-mono">
            <span className="w-2 h-2 rounded-full bg-phonk-purple animate-ping" />
            <span className="text-muted-gray">Active Queue Backlog:</span>
            <span className="text-white font-bold">{queueDepth} Jobs</span>
          </div>
        </div>
      </div>

      {/* Workers Grid */}
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {workers.map((worker) => {
          const isOffline = worker.status === "OFFLINE";
          const isProcessing = worker.status === "PROCESSING";

          return (
            <motion.div
              key={worker.id}
              variants={cardVariants}
              className={`glass-panel rounded-2xl border transition-all duration-300 relative overflow-hidden flex flex-col justify-between min-h-[320px] ${
                isProcessing
                  ? "border-phonk-purple/80 bg-secondary/80 shadow-[0_0_20px_rgba(139,92,246,0.3)] animate-neon-pulse"
                  : isOffline
                  ? "border-white/5 bg-black/40 opacity-60 hover:opacity-85"
                  : "border-white/5 bg-secondary/35 shadow-[0_0_15px_rgba(0,212,255,0.05)] hover:border-white/20"
              }`}
            >
              {/* Card top */}
              <div className="p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className={`w-4 h-4 ${isOffline ? "text-muted-gray" : "text-phonk-blue glow-blue"}`} />
                    <span className="font-mono text-sm font-semibold text-white">{worker.id}</span>
                  </div>
                  
                  {/* Status Indicator */}
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                    isProcessing
                      ? "bg-phonk-purple/10 border-phonk-purple/40 text-phonk-purple glow-purple"
                      : isOffline
                      ? "bg-white/5 border-white/10 text-muted-gray"
                      : "bg-green-500/10 border-green-500/30 text-green-400"
                  }`}>
                    {worker.status}
                  </span>
                </div>

                {/* Worker specifications */}
                {!isOffline ? (
                  <div className="flex flex-col gap-3.5 mt-2">
                    {/* Resource CPU */}
                    <div className="flex flex-col gap-1.5">
                      <div className="flex justify-between text-xs font-mono text-muted-gray">
                        <span>CPU Utilization</span>
                        <span className="text-white font-medium">{worker.cpu}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-black/40 rounded-full overflow-hidden border border-white/5">
                        <motion.div 
                          className="h-full bg-gradient-to-r from-phonk-blue to-phonk-purple"
                          animate={{ width: `${worker.cpu}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </div>

                    {/* Resource RAM */}
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-muted-gray">
                        <HardDrive className="w-3.5 h-3.5" />
                        <span>RAM Buffer</span>
                      </div>
                      <span className="text-white font-medium">{worker.memory} MB</span>
                    </div>

                    {/* Latency average */}
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-muted-gray">
                        <Clock className="w-3.5 h-3.5" />
                        <span>Avg Latency</span>
                      </div>
                      <span className="text-white font-medium">{worker.avgLatency}ms</span>
                    </div>

                    {/* Processed count */}
                    <div className="flex justify-between items-center text-xs font-mono">
                      <div className="flex items-center gap-1.5 text-muted-gray">
                        <Activity className="w-3.5 h-3.5" />
                        <span>Jobs Served</span>
                      </div>
                      <span className="text-white font-medium">{worker.jobsProcessed}</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col justify-center items-center py-10 text-center gap-2">
                    <Power className="w-8 h-8 text-muted-gray opacity-40" />
                    <span className="text-xs text-muted-gray font-mono">Container Offline</span>
                    <span className="text-[10px] text-muted-gray max-w-[180px]">Pre-cached models cleared from RAM. Awaiting trigger signal.</span>
                  </div>
                )}
              </div>

              {/* Toggle switch Button */}
              <div className="p-4 bg-black/20 border-t border-white/5 flex items-center justify-end">
                <button
                  onClick={() => handleToggleWorker(worker)}
                  className={`w-full py-2 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-1.5 transition-colors duration-200 border ${
                    isOffline
                      ? "bg-green-500/10 border-green-500/30 text-green-400 hover:bg-green-500/20"
                      : "bg-phonk-crimson/10 border-phonk-crimson/30 text-phonk-crimson hover:bg-phonk-crimson/20"
                  }`}
                >
                  <Power className="w-3.5 h-3.5" />
                  {isOffline ? "Start Worker Process" : "Kill Worker Process"}
                </button>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
}
