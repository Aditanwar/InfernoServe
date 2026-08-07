"use client";

import React, { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { 
  Flame, 
  Zap, 
  Users, 
  Clock, 
  AlertCircle, 
  Play, 
  Square,
  Trophy,
  Loader2,
  TrendingUp
} from "lucide-react";
import { useSimulation } from "../../context/SimulationContext";

export default function LoadTestingPage() {
  const { 
    metrics, 
    isLoadTesting, 
    startLoadTest, 
    stopLoadTest, 
    loadTestDuration,
    tasks 
  } = useSimulation();

  const [mounted, setMounted] = useState(false);
  const [loadData, setLoadData] = useState<{ users: number; rps: number; time: number }[]>([]);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Update chart data points for the stress test progress
  useEffect(() => {
    if (!isLoadTesting) {
      setLoadData([]);
      return;
    }

    const interval = setInterval(() => {
      setLoadData((prev) => {
        const nextTime = prev.length;
        const currentUsers = nextTime < 5 ? (nextTime + 1) * 10 : 50; // Ramp up users from 10 to 50
        const currentRps = Math.round(currentUsers * 0.44 + (Math.random() - 0.5) * 3);

        const newPoint = {
          users: currentUsers,
          rps: currentRps,
          time: nextTime,
        };
        return [...prev, newPoint].slice(-20); // Keep last 20 seconds
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isLoadTesting]);

  if (!mounted) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-[400px]">
        <div className="w-8 h-8 rounded-full border-2 border-t-phonk-purple animate-spin" />
      </div>
    );
  }

  const formatDuration = (sec: number) => {
    const minutes = Math.floor(sec / 60);
    const seconds = sec % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  };

  return (
    <div className="flex flex-col gap-10">
      {/* Page Header */}
      <div>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight">
          Locust <span className="text-gradient-purple-blue">Load Testing</span>
        </h1>
        <p className="text-muted-gray text-sm mt-2 max-w-2xl leading-relaxed">
          Simulate massive parallel client ingress loops. Run benchmark scripts against the API gateway to test sub-300ms SLA guarantees under load.
        </p>
      </div>

      {/* Main Grid: Control Panel & Status Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Side: Controller Card */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Locust Benchmark Controller
            </h2>

            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <div className="flex flex-col gap-1">
                <span className="text-xs text-muted-gray">Simulate Clients</span>
                <span className="text-xl font-bold font-display text-white">50 Concurrent Users</span>
              </div>
              <div className="p-3 bg-secondary/40 border border-white/5 rounded-xl text-phonk-blue">
                <Users className="w-6 h-6" />
              </div>
            </div>

            <div className="flex flex-col gap-2 font-mono text-xs text-muted-gray leading-normal">
              <div className="flex justify-between">
                <span>Ramp-up Rate:</span>
                <span className="text-white">10 users/sec</span>
              </div>
              <div className="flex justify-between">
                <span>Host Endpoint:</span>
                <span className="text-white">http://localhost:8000/</span>
              </div>
              <div className="flex justify-between">
                <span>Test Profile:</span>
                <span className="text-white font-semibold">DistilBERT Sentiment Pipeline</span>
              </div>
            </div>

            {/* Test Toggle Button */}
            <button
              onClick={isLoadTesting ? stopLoadTest : startLoadTest}
              className={`w-full py-4 rounded-xl font-bold flex items-center justify-center gap-2 border transition-all duration-300 ${
                isLoadTesting
                  ? "bg-phonk-crimson/10 border-phonk-crimson/40 text-phonk-crimson hover:bg-phonk-crimson/20"
                  : "bg-phonk-purple to-purple-600 text-white hover:scale-[1.01] shadow-[0_0_20px_rgba(139,92,246,0.3)]"
              }`}
            >
              {isLoadTesting ? (
                <>
                  <Square className="w-4 h-4 fill-phonk-crimson" />
                  Terminate Stress Test
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-white" />
                  Launch Stress Test
                </>
              )}
            </button>
          </div>

          {/* Test Status Info Box */}
          {isLoadTesting && (
            <div className="glass-panel p-6 rounded-2xl border-phonk-purple/30 bg-secondary/30 flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-[-30px] right-[-30px] w-24 h-24 rounded-full bg-phonk-purple/10 blur-xl pointer-events-none" />
              
              <div className="flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 text-phonk-purple animate-spin" />
                <span className="font-mono text-xs font-semibold text-white uppercase tracking-wider">
                  Test Execution Live
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 font-mono text-xs mt-1">
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-gray">Elapsed Time</span>
                  <span className="text-sm font-bold text-white">{formatDuration(loadTestDuration)}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-muted-gray">Active Task Pool</span>
                  <span className="text-sm font-bold text-white">{tasks.length} Jobs</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Benchmark Stats */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-gray font-mono">
              Inference Benchmark SLA Metrics
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-[10px] text-muted-gray uppercase font-mono">Median Latency</span>
                <span className="text-base font-extrabold text-phonk-blue font-mono">
                  {isLoadTesting ? `${metrics.p50}ms` : "0ms"}
                </span>
              </div>

              <div className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-[10px] text-muted-gray uppercase font-mono">P95 Latency</span>
                <span className="text-base font-extrabold text-phonk-purple font-mono">
                  {isLoadTesting ? `${metrics.p95}ms` : "0ms"}
                </span>
              </div>

              <div className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-[10px] text-muted-gray uppercase font-mono">Requests / Sec</span>
                <span className="text-base font-extrabold text-phonk-blue font-mono">
                  {isLoadTesting ? `${metrics.rps.toFixed(1)}` : "0.0"}
                </span>
              </div>

              <div className="bg-secondary/40 border border-white/5 p-4 rounded-xl flex flex-col gap-1">
                <span className="text-[10px] text-muted-gray uppercase font-mono">Failures</span>
                <span className="text-base font-extrabold text-phonk-crimson font-mono">
                  {isLoadTesting ? "0.0%" : "0.0%"}
                </span>
              </div>
            </div>
          </div>

          {/* User Growth Chart */}
          {isLoadTesting && loadData.length > 0 && (
            <div className="glass-panel p-6 rounded-2xl border-white/5 flex flex-col gap-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-phonk-blue" />
                <h2 className="text-sm font-semibold uppercase tracking-wider text-white font-mono">
                  Concurrency Ramp-up Visualizer
                </h2>
              </div>
              <div className="h-48 w-full text-[10px] font-mono">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={loadData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                    <XAxis dataKey="time" stroke="#52525B" />
                    <YAxis stroke="#52525B" />
                    <Tooltip contentStyle={{ backgroundColor: "#0F0F12", borderColor: "rgba(255,255,255,0.1)" }} />
                    <Area type="monotone" dataKey="users" stroke="#8B5CF6" strokeWidth={2} fill="rgba(139, 92, 246, 0.1)" name="Active Clients" />
                    <Area type="monotone" dataKey="rps" stroke="#00D4FF" strokeWidth={2} fill="rgba(0, 212, 255, 0.1)" name="RPS" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* Achievement Banner */}
          {isLoadTesting && metrics.p50 < 300 && (
            <div className="glass-panel p-6 rounded-2xl border-phonk-blue/40 bg-gradient-to-r from-phonk-blue/5 via-phonk-purple/5 to-transparent relative overflow-hidden flex items-center gap-5 shadow-[0_0_25px_rgba(0,212,255,0.1)]">
              {/* Decorative side accent */}
              <div className="absolute left-0 top-0 bottom-0 w-[4px] bg-phonk-blue shadow-[0_0_8px_#00D4FF]" />

              <div className="p-3 bg-phonk-blue/10 border border-phonk-blue/30 rounded-2xl text-phonk-blue glow-blue">
                <Trophy className="w-6 h-6" />
              </div>

              <div className="flex flex-col gap-1">
                <h3 className="font-display font-extrabold text-lg tracking-wider text-white uppercase">
                  SLA Status: Validated
                </h3>
                <p className="text-xs text-muted-gray font-mono">
                  Validated Under 50 Concurrent Users:{" "}
                  <span className="text-phonk-blue font-bold glow-blue">&lt;300ms Median Latency</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
