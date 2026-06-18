import React from 'react';

export default function WaterTheft() {
  return (
    <div className="fixed bottom-4 right-4 w-64 h-32 bg-ocean-navy/80 border border-cyan-500/30 rounded-xl p-4 shadow-[0_0_20px_rgba(0,0,0,0.5)] z-50 overflow-hidden glass-card select-none pointer-events-none">
      <div className="text-[9px] text-cyan-500/70 font-mono absolute top-2 left-2">REAL-TIME SIMULATION</div>
      
      <div className="relative w-full h-full mt-4 flex items-end justify-between px-2">
        
        {/* Man */}
        <div className="relative w-10 h-16 flex flex-col items-center">
          {/* Head */}
          <div className="w-4 h-4 border-2 border-cyan-200 rounded-full animate-shock-head"></div>
          {/* Body */}
          <div className="w-0.5 h-6 bg-cyan-200"></div>
          {/* Arms */}
          <div className="absolute top-5 w-8 h-4 border-t-2 border-cyan-200 rounded-t-full animate-shock-arms"></div>
          {/* Legs */}
          <div className="flex w-6 justify-between">
            <div className="w-0.5 h-6 bg-cyan-200 transform -rotate-12"></div>
            <div className="w-0.5 h-6 bg-cyan-200 transform rotate-12"></div>
          </div>
          
          {/* Glass (starts near man, but water leaves) */}
          <div className="absolute top-4 right-[-10px] w-4 h-5 border-2 border-cyan-400 border-t-0 rounded-b-sm flex items-end">
            {/* The water that gets stolen */}
            <div className="w-full bg-aqua-glow animate-water-steal"></div>
          </div>
        </div>

        {/* Flying Water Droplets */}
        <div className="absolute left-10 bottom-6 w-24 h-10 overflow-visible">
          <div className="w-2 h-2 bg-aqua-glow rounded-full absolute animate-droplet-1 shadow-[0_0_5px_#00FFFF]"></div>
          <div className="w-1.5 h-1.5 bg-aqua-glow rounded-full absolute animate-droplet-2 shadow-[0_0_5px_#00FFFF]"></div>
          <div className="w-2.5 h-2.5 bg-aqua-glow rounded-full absolute animate-droplet-3 shadow-[0_0_5px_#00FFFF]"></div>
        </div>

        {/* GPU */}
        <div className="relative w-16 h-12 border-2 rounded flex items-center justify-center animate-gpu-cool">
          {/* Fan */}
          <div className="w-6 h-6 border-2 border-current rounded-full flex items-center justify-center animate-spin">
            <div className="w-1 h-full bg-current transform rotate-45"></div>
            <div className="w-full h-1 bg-current absolute"></div>
          </div>
          <div className="absolute -top-3 text-[8px] font-mono tracking-widest font-bold">GPU</div>
        </div>

      </div>
    </div>
  );
}
