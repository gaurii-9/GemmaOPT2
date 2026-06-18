import React, { useEffect, useState } from 'react';
import { Droplet } from 'lucide-react';

export default function WaterSpinner({ duration = 2000 }) {
  const [percent, setPercent] = useState(10);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Map to 10% - 90% filling
      const currentPercent = 10 + (progress * 80);
      setPercent(currentPercent);
      if (progress >= 1) {
        clearInterval(interval);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [duration]);

  return (
    <div className="flex flex-col items-center justify-center py-12 space-y-6">
      {/* Flask/Vessel */}
      <div className="relative w-28 h-28 rounded-full border-4 border-cyan-400 bg-cyan-950/40 overflow-hidden flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.4)]">
        {/* Floating Bubble Icons inside the spinner */}
        <div className="absolute inset-0 z-10 pointer-events-none">
          <div className="absolute w-2 h-2 bg-white/40 rounded-full left-1/4 bottom-1/4 animate-bounce" style={{ animationDelay: '0.2s', animationDuration: '1.5s' }} />
          <div className="absolute w-3 h-3 bg-white/30 rounded-full right-1/3 bottom-1/3 animate-bounce" style={{ animationDelay: '0.5s', animationDuration: '2s' }} />
          <div className="absolute w-1.5 h-1.5 bg-white/50 rounded-full left-1/2 bottom-1/5 animate-bounce" style={{ animationDelay: '0.8s', animationDuration: '1.2s' }} />
        </div>

        {/* Wave Layer 1 */}
        <div
          className="absolute left-1/2 w-[220%] h-[220%] bg-gradient-to-b from-cyan-400/80 to-cyan-600/90 rounded-[38%] -translate-x-1/2 transition-all duration-100 ease-out animate-wave z-2"
          style={{ bottom: `calc(${percent}% - 110%)` }}
        />
        
        {/* Wave Layer 2 */}
        <div
          className="absolute left-1/2 w-[220%] h-[220%] bg-gradient-to-b from-cyan-300/50 to-cyan-500/60 rounded-[42%] -translate-x-1/2 transition-all duration-100 ease-out animate-wave-slow z-1"
          style={{ bottom: `calc(${percent}% - 106%)` }}
        />

        {/* Droplet in Center */}
        <div className="z-20 text-white animate-pulse">
          <Droplet size={32} className="fill-cyan-200 text-cyan-100" />
        </div>
      </div>
      
      {/* Text Info */}
      <div className="text-center space-y-2">
        <h3 className="text-lg font-semibold text-cyan-200 tracking-wide">
          Optimizing GPU Compute...
        </h3>
        <p className="text-xs text-cyan-400/70 animate-pulse tracking-wider">
          Reducing thermal footprint • Saving cooling water ({Math.round(percent)}%)
        </p>
      </div>
    </div>
  );
}
