import React, { useState } from 'react';
import Header from './components/Header';
import ManualConfigTab from './components/ManualConfigTab';
import VisionAgentTab from './components/VisionAgentTab';
import Bubbles from './components/Bubbles';
import Fishes from './components/Fishes';
import SeaCreatures from './components/SeaCreatures';
import WaterTheft from './components/WaterTheft';
import { optimizePrompt, analyzeVision } from './api';
import './index.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('manual');
  
  // App state
  const [modelArch, setModelArch] = useState('bert_base');
  const [hardwareTarget, setHardwareTarget] = useState('T4 (Kaggle/Colab Free)');
  const [batchSize, setBatchSize] = useState(512);
  const [precisionMode, setPrecisionMode] = useState('FP32');
  
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleSubmit = async () => {
    setIsLoading(true);
    setResult(null);
    try {
      const data = await optimizePrompt({
        modelArch,
        hardwareTarget,
        batchSize,
        precisionMode
      });
      setResult(data);
      // Ensure we switch to manual tab to show results if called from vision
      setActiveTab('manual'); 
    } catch (error) {
      console.error("Optimization failed:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-ocean-navy text-ice-white flex flex-col font-inter overflow-x-hidden relative">
      {/* Background animated bubbles and swimming fishes */}
      <Bubbles />
      <Fishes />
      <SeaCreatures />

      {/* Foreground Animations */}
      <WaterTheft />

      <div className="relative z-10 flex flex-col h-full">
        <Header />

        {/* Tab Navigation */}
        <div className="w-full border-b border-cyan-500/20 bg-ocean-navy/50 backdrop-blur-sm px-6">
          <div className="flex gap-1 pt-4">
            <button 
              onClick={() => setActiveTab('manual')}
              className={`px-6 py-3 text-xs font-bold tracking-widest font-mono rounded-t-lg transition-colors ${
                activeTab === 'manual' 
                  ? 'bg-cyan-900/40 text-aqua-glow border-t border-l border-r border-cyan-500/30' 
                  : 'text-cyan-600/60 hover:text-cyan-400 hover:bg-cyan-900/20'
              }`}
            >
              [ 01 ] MANUAL CONFIG
            </button>
            <button 
              onClick={() => setActiveTab('vision')}
              className={`px-6 py-3 text-xs font-bold tracking-widest font-mono rounded-t-lg transition-colors ${
                activeTab === 'vision' 
                  ? 'bg-cyan-900/40 text-aqua-glow border-t border-l border-r border-cyan-500/30' 
                  : 'text-cyan-600/60 hover:text-cyan-400 hover:bg-cyan-900/20'
              }`}
            >
              [ 02 ] VISION AGENT
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <main className="flex-grow max-w-[1400px] mx-auto w-full">
          {activeTab === 'manual' && (
            <ManualConfigTab 
              modelArch={modelArch} setModelArch={setModelArch}
              hardwareTarget={hardwareTarget} setHardwareTarget={setHardwareTarget}
              batchSize={batchSize} setBatchSize={setBatchSize}
              precisionMode={precisionMode} setPrecisionMode={setPrecisionMode}
              onSubmit={handleSubmit}
              isLoading={isLoading}
              result={result}
            />
          )}

          {activeTab === 'vision' && (
            <VisionAgentTab 
              setModelArch={setModelArch}
              setHardwareTarget={setHardwareTarget}
              setBatchSize={setBatchSize}
              setPrecisionMode={setPrecisionMode}
              onRunAnalysis={handleSubmit}
              analyzeVision={analyzeVision}
              isLoading={isLoading}
            />
          )}
        </main>
      </div>
    </div>
  );
}
