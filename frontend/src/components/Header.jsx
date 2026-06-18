import React from 'react';

export default function Header() {
  return (
    <header className="w-full flex flex-col md:flex-row justify-between items-start md:items-center p-6 border-b border-cyan-500/20 bg-ocean-navy/80 backdrop-blur-md">
      <div className="space-y-2">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-black text-ice-white tracking-wider flex items-center gap-2">
            GemmaOpt <span className="text-2xl">🌊</span>
          </h1>
          <span className="px-2 py-0.5 text-xs font-bold bg-cyan-900/50 border border-cyan-500/30 text-cyan-400 rounded-full">v2.0</span>
          <span className="px-2 py-0.5 text-xs font-bold bg-indigo-900/50 border border-indigo-500/30 text-indigo-400 rounded-full">GEMMA 4</span>
        </div>
        <p className="text-sm text-cyan-100/70 max-w-2xl font-inter leading-relaxed">
          Every CUDA crash drains hours of developer time and millions of gallons in data center cooling water. GemmaOpt keeps workloads on local hardware ($0/mo) and slashes thermal output. <span className="text-aqua-glow font-semibold">Optimize Compute. Save Water.</span>
        </p>
      </div>
      <div className="mt-4 md:mt-0 flex items-center gap-2 px-4 py-2 glass-card rounded-lg border-cyan-500/30">
        <div className="w-2.5 h-2.5 rounded-full bg-aqua-glow animate-pulse shadow-[0_0_8px_rgba(0,255,255,0.8)]"></div>
        <span className="text-xs font-mono font-bold text-aqua-glow tracking-widest">SYSTEM ONLINE</span>
      </div>
    </header>
  );
}
