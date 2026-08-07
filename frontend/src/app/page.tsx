"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Flame, 
  Cpu, 
  Database, 
  Layers, 
  Zap, 
  Server, 
  ArrowRight,
  TrendingUp
} from "lucide-react";

export default function LandingPage() {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5, ease: "easeOut" as const } },
  };

  const pipelineNodes = [
    { name: "Client", icon: Cpu, color: "border-white/20 text-white" },
    { name: "FastAPI", icon: Zap, color: "border-phonk-blue/40 text-phonk-blue glow-blue" },
    { name: "Redis Queue", icon: Database, color: "border-phonk-crimson/40 text-phonk-crimson glow-crimson" },
    { name: "Worker Pool", icon: Server, color: "border-phonk-purple/40 text-phonk-purple glow-purple" },
    { name: "DistilBERT", icon: Flame, color: "border-phonk-blue/40 text-phonk-blue glow-blue" },
    { name: "Result Store", icon: Layers, color: "border-phonk-purple/40 text-phonk-purple glow-purple" },
  ];

  const stats = [
    {
      title: "300ms Median Latency",
      desc: "Optimized transformer pipelines serving sentiment scores within fractions of a second.",
      icon: Zap,
      border: "hover:border-phonk-blue/50",
      glow: "shadow-[0_0_15px_rgba(0,212,255,0.1)] hover:shadow-[0_0_25px_rgba(0,212,255,0.25)]",
    },
    {
      title: "50 Concurrent Users",
      desc: "Validated under concurrency stress tests mimicking high production traffic spikes.",
      icon: TrendingUp,
      border: "hover:border-phonk-purple/50",
      glow: "shadow-[0_0_15px_rgba(139,92,246,0.1)] hover:shadow-[0_0_25px_rgba(139,92,246,0.25)]",
    },
    {
      title: "Redis Queue",
      desc: "In-memory broker that isolates slow NLP inferences from client response cycles.",
      icon: Database,
      border: "hover:border-phonk-crimson/50",
      glow: "shadow-[0_0_15px_rgba(255,46,99,0.1)] hover:shadow-[0_0_25px_rgba(255,46,99,0.25)]",
    },
    {
      title: "DistilBERT Model",
      desc: "Hugging Face DistilBERT base model optimized for sentence sentiment classification.",
      icon: Flame,
      border: "hover:border-phonk-blue/50",
      glow: "shadow-[0_0_15px_rgba(0,212,255,0.1)] hover:shadow-[0_0_25px_rgba(0,212,255,0.25)]",
    },
    {
      title: "Dockerized Stack",
      desc: "Multi-container setup binding FastAPI, Redis, and workers in a unified orchestrator.",
      icon: Layers,
      border: "hover:border-phonk-purple/50",
      glow: "shadow-[0_0_15px_rgba(139,92,246,0.1)] hover:shadow-[0_0_25px_rgba(139,92,246,0.25)]",
    },
    {
      title: "Async Inference",
      desc: "Background model scoring utilizing robust worker processes preventing queue locks.",
      icon: Cpu,
      border: "hover:border-phonk-crimson/50",
      glow: "shadow-[0_0_15px_rgba(255,46,99,0.1)] hover:shadow-[0_0_25px_rgba(255,46,99,0.25)]",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-16 md:gap-24"
    >
      {/* Hero Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        {/* Left Side: Pitch */}
        <div className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left">
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-phonk-purple/30 bg-phonk-purple/10 text-phonk-purple text-xs font-semibold uppercase tracking-wider self-center lg:self-start">
            <Flame className="w-3.5 h-3.5 animate-pulse" />
            Next-Gen AI Serving Stack
          </motion.div>
          
          <motion.h1 
            variants={itemVariants} 
            className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-tight"
          >
            Deploy AI Models <br />
            <span className="text-gradient-purple-blue">at Scale</span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-muted-gray text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed font-light"
          >
            Redis-powered asynchronous inference infrastructure capable of serving transformer models with <span className="text-white font-medium">sub-300ms median latency</span>.
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 mt-4"
          >
            <Link 
              href="/playground" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-phonk-purple via-purple-600 to-phonk-crimson text-white font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all duration-200"
            >
              Launch Dashboard
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link 
              href="/architecture" 
              className="w-full sm:w-auto px-8 py-3.5 rounded-xl border border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold flex items-center justify-center gap-2 transition-all duration-200"
            >
              View Architecture
            </Link>
          </motion.div>
        </div>

        {/* Right Side: Animated Data Pipeline */}
        <div className="lg:col-span-5 flex justify-center items-center">
          <motion.div 
            variants={itemVariants}
            className="glass-panel w-full max-w-md p-6 rounded-3xl relative overflow-hidden shadow-2xl border-white/5"
          >
            {/* Ambient Back Glow */}
            <div className="absolute top-[-20%] left-[-20%] w-72 h-72 rounded-full bg-phonk-purple/10 blur-[100px] pointer-events-none" />
            <div className="absolute bottom-[-20%] right-[-20%] w-72 h-72 rounded-full bg-phonk-blue/10 blur-[100px] pointer-events-none" />
            
            <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
              <span className="font-mono text-xs text-muted-gray">PIPELINEFLOW_DAEMON</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-phonk-blue opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-phonk-blue"></span>
              </span>
            </div>

            {/* Pipeline flowchart */}
            <div className="flex flex-col gap-6 relative">
              {pipelineNodes.map((node, index) => {
                const NodeIcon = node.icon;
                return (
                  <div key={node.name} className="flex flex-col items-center relative z-10">
                    <div className={`w-full max-w-[280px] p-3 rounded-xl border glass-panel flex items-center gap-4 relative overflow-hidden transition-all duration-300 ${node.color}`}>
                      <div className="p-2 rounded-lg bg-white/5">
                        <NodeIcon className="w-5 h-5" />
                      </div>
                      <div className="flex flex-col text-left">
                        <span className="text-xs text-muted-gray uppercase font-mono tracking-wider">Node {index + 1}</span>
                        <span className="text-sm font-bold text-white">{node.name}</span>
                      </div>
                    </div>
                    
                    {/* Connecting line to next node */}
                    {index < pipelineNodes.length - 1 && (
                      <div className="relative h-6 w-[2px] bg-white/5">
                        <motion.div 
                          initial={{ y: -6 }}
                          animate={{ y: 24 }}
                          transition={{ 
                            repeat: Infinity, 
                            duration: 1.5, 
                            delay: index * 0.25,
                            ease: "linear" as const
                          }}
                          className="absolute left-1/2 -translate-x-1/2 w-[4px] h-[4px] rounded-full bg-phonk-blue shadow-[0_0_8px_#00D4FF]"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Grid: Feature stats cards */}
      <div className="flex flex-col gap-10">
        <motion.div variants={itemVariants} className="text-center">
          <h2 className="font-display font-extrabold text-3xl tracking-tight">
            Engineered for <span className="text-gradient-purple-crimson">Low Latency</span>
          </h2>
          <p className="text-muted-gray text-sm mt-2 max-w-xl mx-auto">
            InfernoServe leverages key asynchronous abstractions to ensure optimal performance.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => {
            const StatIcon = stat.icon;
            return (
              <motion.div
                key={stat.title}
                variants={itemVariants}
                className={`glass-panel p-6 rounded-2xl flex flex-col gap-4 border-white/5 glass-panel-hover ${stat.border} ${stat.glow} cursor-default`}
              >
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                  <StatIcon className="w-5 h-5 text-phonk-purple" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display font-bold text-lg text-white">{stat.title}</h3>
                  <p className="text-sm text-muted-gray leading-relaxed font-light">{stat.desc}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.div>
  );
}
