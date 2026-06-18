import React from 'react';

export default function SeaCreatures() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
      
      {/* Group of Jellyfish and Octopus clustered in a "cloud" shape */}
      <div 
        className="absolute w-64 h-64 fish-swim-ltr" 
        style={{ top: '30%', animationDuration: '45s' }}
      >
        <div className="relative w-full h-full animate-pulse opacity-60">
          
          {/* Cloud-like background glow to emphasize the shape */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-32 bg-cyan-500/5 blur-3xl rounded-[100px]"></div>

          {/* Octopus (Center) */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-cyan-300 w-20 h-20 drop-shadow-[0_0_8px_rgba(6,182,212,0.5)]">
            <svg viewBox="0 0 100 100" fill="currentColor">
              {/* Octopus Head */}
              <path d="M 30 50 C 30 20, 70 20, 70 50" stroke="currentColor" strokeWidth="2" />
              {/* Tentacles */}
              <path d="M 35 50 Q 30 70 25 80" stroke="currentColor" strokeWidth="4" fill="none" className="animate-wave" />
              <path d="M 45 50 Q 40 75 45 85" stroke="currentColor" strokeWidth="4" fill="none" className="animate-wave-slow" />
              <path d="M 55 50 Q 60 75 55 85" stroke="currentColor" strokeWidth="4" fill="none" className="animate-wave" />
              <path d="M 65 50 Q 70 70 75 80" stroke="currentColor" strokeWidth="4" fill="none" className="animate-wave-slow" />
              {/* Eyes */}
              <circle cx="42" cy="40" r="3" fill="#0B192C" />
              <circle cx="58" cy="40" r="3" fill="#0B192C" />
            </svg>
          </div>

          {/* Jellyfish 1 (Top Left) */}
          <div className="absolute top-4 left-4 text-emerald-300 w-12 h-16 drop-shadow-[0_0_5px_rgba(16,185,129,0.4)] transform -rotate-12">
            <svg viewBox="0 0 50 80" fill="currentColor">
              <path d="M 10 30 C 10 10, 40 10, 40 30 Z" opacity="0.8" />
              <path d="M 15 30 Q 10 60 20 70 M 25 30 Q 25 60 25 75 M 35 30 Q 40 60 30 70" stroke="currentColor" strokeWidth="2" fill="none" className="animate-wave" />
            </svg>
          </div>

          {/* Jellyfish 2 (Top Right) */}
          <div className="absolute top-8 right-6 text-aqua-glow w-10 h-14 drop-shadow-[0_0_5px_rgba(0,255,255,0.4)] transform rotate-12">
            <svg viewBox="0 0 50 80" fill="currentColor">
              <path d="M 10 30 C 10 10, 40 10, 40 30 Z" opacity="0.6" />
              <path d="M 15 30 Q 10 60 20 70 M 25 30 Q 25 60 25 75 M 35 30 Q 40 60 30 70" stroke="currentColor" strokeWidth="2" fill="none" className="animate-wave-slow" />
            </svg>
          </div>

          {/* Jellyfish 3 (Bottom Left) */}
          <div className="absolute bottom-6 left-10 text-cyan-200 w-14 h-20 drop-shadow-[0_0_5px_rgba(6,182,212,0.4)] transform -rotate-6">
            <svg viewBox="0 0 50 80" fill="currentColor">
              <path d="M 10 30 C 10 10, 40 10, 40 30 Z" opacity="0.7" />
              <path d="M 15 30 Q 10 60 20 70 M 25 30 Q 25 60 25 75 M 35 30 Q 40 60 30 70" stroke="currentColor" strokeWidth="2" fill="none" className="animate-wave" />
            </svg>
          </div>

          {/* Jellyfish 4 (Bottom Right) */}
          <div className="absolute bottom-10 right-10 text-emerald-200 w-10 h-12 drop-shadow-[0_0_5px_rgba(16,185,129,0.3)] transform rotate-6">
            <svg viewBox="0 0 50 80" fill="currentColor">
              <path d="M 10 30 C 10 10, 40 10, 40 30 Z" opacity="0.5" />
              <path d="M 15 30 Q 10 60 20 70 M 25 30 Q 25 60 25 75 M 35 30 Q 40 60 30 70" stroke="currentColor" strokeWidth="2" fill="none" className="animate-wave-slow" />
            </svg>
          </div>

        </div>
      </div>

    </div>
  );
}
