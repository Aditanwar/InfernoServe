"use client";

import React, { useState, useEffect } from "react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  Legend
} from "recharts";
import { 
  Zap, 
  Cpu, 
  Layers, 
  Clock, 
  Activity, 
  Play, 
  Square,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from "lucide-react";
import { useSimulation } from "../../context/SimulationContext";

export default function DashboardPage() {
  const { 
    metrics, 
    chartData, 
    queueDepth, 
    isLoadTesting, 
    startLoadTest, 
    stopLoadTest 
  } = useSimulation();

  const [mounted, setMounted] = useState(false);

  // Guard against hydration mismatch (Recharts relies on window sizes)
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-t-phonk-purple animate-spin" />
      </div>
    );
  }

  const cards = [
    {
      label: "Throughput (RPS)",
      value: `${metrics.rps.toFixed(1)} req/s`,
      desc: "Queries processed per second by FastAPI API Gateway",
      icon: Zap,
      color: "text-phonk-blue bg-phonk-blue/10 border-phonk-blue/30",
    },
    {
      label: "Active Workers",
      value: `${metrics.activeWorkersCount} / 4`,
      desc: "CPU-loaded background model serving threads",
      icon: Cpu,
      color: "text-phonk-purple bg-phonk-purple/10 border-phonk-purple/30",
    },
    {
      label: "Queue Backlog",
      value: `${queueDepth} jobs`,
      desc: "Pending jobs waiting in Redis 'infernoserve_queue'",
      icon: Layers,
      color: "text-phonk-crimson bg-phonk-crimson/10 border-phonk-crimson/30",
    },
    {
      label: "Cache Hit Rate",
      value: `${metrics.cacheHitRate}%`,
      desc: "FastAPI gateway queries bypassing DistilBERT evaluation",
      icon: Sparkles,
      color: "text-phonk-blue bg-phonk-blue/10 border-phonk-blue/30",
    },
  ];

  const subMetrics = [
    { label: "P50 Latency", value: `${metrics.p50}ms`, icon: Clock, color: "text-phonk-blue" },
    { label: "P95 Latency", value: `${metrics.p95}ms`, icon: Clock, color: "text-phonk-purple" },
    { label: "Avg Latency", value: `${metrics.avgLatency}ms`, icon: Clock, color: "text-phonk-blue" },
    { label: "Success Rate", value: `${metrics.successRate}%`, icon: CheckCircle2, color: "text-green-400" },
    { label: "Error Rate", value: `${metrics.errorRate}%`, icon: AlertTriangle, color: metrics.errorRate > 0 ? "text-phonk-crimson" : "text-muted-gray" },
  ];

  return (
    <div className="flex flex-col gap-10">
      {/* Page Header and Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
            Queue Monitoring <span className="text-gradient-purple-blue">Dashboard</span>
          </h1>
          <p className="text-muted-gray text-sm mt-2 max-w-xl">
            Real-time infrastructure operations feed. Toggle client load-testing to simulate performance metrics.
          </p>
        </div>

        {/* Load Test Control Button */}
        <button
          onClick={isLoadTesting ? stopLoadTest : startLoadTest}
          className={`px-5 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 border transition-all duration-300 ${
            isLoadTesting
              ? "bg-phonk-crimson/10 border-phonk-crimson/40 text-phonk-crimson hover:bg-phonk-crimson/20"
              : "bg-phonk-purple/10 border-phonk-purple/40 text-phonk-purple hover:bg-phonk-purple/20 shadow-[0_0_15px_rgba(139,92,246,0.15)]"
          }`}
        >
          {isLoadTesting ? (
            <>
              <Square className="w-4 h-4 fill-phonk-crimson" />
              Stop Load Test (50 Users)
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-phonk-purple" />
              Simulate Load (50 Users)
            </>
          )}
        </button>
      </div>

      {/* Main Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, idx) => {
          const CardIcon = card.icon;
          return (
            <div
              key={idx}
              className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4 relative overflow-hidden"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-gray uppercase tracking-wider font-mono">
                  {card.label}
                </span>
                <div className={`p-2 rounded-lg border ${card.color}`}>
                  <CardIcon className="w-4 h-4" />
                </div>
              </div>
              <div className="flex flex-col">
                <span className="text-3xl font-extrabold font-display text-white">{card.value}</span>
                <span className="text-[11px] text-muted-gray mt-1 leading-normal font-light">
                  {card.desc}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Sub-Metrics Panel and Latency Summary */}
      <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
          Model Inference Performance SLA
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {subMetrics.map((sm, idx) => {
            const SmIcon = sm.icon;
            return (
              <div key={idx} className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-white/5 border border-white/5 ${sm.color}`}>
                  <SmIcon className="w-4 h-4" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] text-muted-gray uppercase font-mono">{sm.label}</span>
                  <span className="text-sm font-bold text-white font-mono">{sm.value}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recharts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Throughput (RPS) AreaChart */}
        <div className="lg:col-span-8 glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-phonk-blue" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
              Cluster Throughput History (RPS)
            </h2>
          </div>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorThroughput" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00D4FF" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00D4FF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="#52525B" />
                <YAxis stroke="#52525B" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0F0F12", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  labelStyle={{ color: "#A1A1AA", fontFamily: "monospace" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="throughput" 
                  stroke="#00D4FF" 
                  fillOpacity={1} 
                  fill="url(#colorThroughput)" 
                  strokeWidth={2}
                  name="Ingress requests/sec"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Latency LineChart */}
        <div className="lg:col-span-4 glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-phonk-purple" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
              Inference Latency Profile (ms)
            </h2>
          </div>
          <div className="h-64 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="#52525B" />
                <YAxis stroke="#52525B" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0F0F12", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  labelStyle={{ color: "#A1A1AA", fontFamily: "monospace" }}
                />
                <Legend iconType="circle" />
                <Line 
                  type="monotone" 
                  dataKey="latency" 
                  stroke="#8B5CF6" 
                  strokeWidth={2}
                  dot={false}
                  name="Mean Latency"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bottom Wide: Queue Depth AreaChart */}
        <div className="lg:col-span-12 glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-phonk-crimson" />
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
              Redis Task Backlog Growth (Queue Depth)
            </h2>
          </div>
          <div className="h-60 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorQueue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF2E63" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#FF2E63" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="#52525B" />
                <YAxis stroke="#52525B" />
                <Tooltip 
                  contentStyle={{ backgroundColor: "#0F0F12", borderColor: "rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  labelStyle={{ color: "#A1A1AA", fontFamily: "monospace" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="queueDepth" 
                  stroke="#FF2E63" 
                  fillOpacity={1} 
                  fill="url(#colorQueue)" 
                  strokeWidth={2}
                  name="Pending Queue Tasks"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
