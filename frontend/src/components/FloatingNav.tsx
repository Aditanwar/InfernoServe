"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Network, 
  Terminal, 
  LineChart, 
  Cpu, 
  Zap, 
  Box, 
  Play 
} from "lucide-react";
import { motion } from "framer-motion";

export default function FloatingNav() {
  const pathname = usePathname();

  const links = [
    { name: "Home", href: "/", icon: Terminal },
    { name: "Architecture", href: "/architecture", icon: Network },
    { name: "Playground", href: "/playground", icon: Play },
    { name: "Dashboard", href: "/dashboard", icon: LineChart },
    { name: "Workers", href: "/workers", icon: Cpu },
    { name: "Load Testing", href: "/load-testing", icon: Zap },
    { name: "Deployment", href: "/deployment", icon: Box },
  ];

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-6xl">
      <nav className="glass-panel px-6 py-3.5 rounded-2xl flex items-center justify-between shadow-2xl relative overflow-hidden">
        {/* Glow border overlay */}
        <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-phonk-purple/40 to-transparent" />
        
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="relative">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-phonk-purple to-phonk-crimson flex items-center justify-center font-display font-extrabold text-sm text-white shadow-[0_0_15px_rgba(139,92,246,0.5)] group-hover:scale-105 transition-transform duration-300">
              IS
            </div>
            <div className="absolute -inset-1 rounded-lg bg-gradient-to-tr from-phonk-purple to-phonk-crimson blur opacity-30 group-hover:opacity-60 transition duration-300 -z-10" />
          </div>
          <span className="font-display font-bold text-lg tracking-wider text-white hidden sm:block">
            INFERNO<span className="text-phonk-blue glow-blue">SERVE</span> <span className="text-phonk-purple text-xs border border-phonk-purple/40 px-1.5 py-0.5 rounded font-mono ml-1 bg-phonk-purple/10">AI</span>
          </span>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-1 md:gap-2 overflow-x-auto max-w-[70%] sm:max-w-none no-scrollbar">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                className="relative px-3 py-1.5 rounded-lg flex items-center gap-1.5 text-xs md:text-sm font-medium transition-colors duration-200"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-0 bg-white/5 border border-white/10 rounded-lg -z-10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  >
                    <div className="absolute bottom-0 inset-x-2 h-[2px] bg-gradient-to-r from-phonk-purple via-phonk-blue to-phonk-crimson" />
                  </motion.div>
                )}
                
                <Icon className={`w-3.5 h-3.5 ${isActive ? "text-phonk-blue glow-blue" : "text-muted-gray group-hover:text-white"}`} />
                <span className={`${isActive ? "text-white" : "text-muted-gray hover:text-white"}`}>
                  {link.name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
