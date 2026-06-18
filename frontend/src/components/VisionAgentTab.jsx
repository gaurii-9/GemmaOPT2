import React, { useState, useRef } from 'react';

export default function VisionAgentTab({
  setModelArch,
  setHardwareTarget,
  setBatchSize,
  setPrecisionMode,
  onRunAnalysis,
  analyzeVision,
  isLoading
}) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [rawOutput, setRawOutput] = useState('');
  const [parsedConfig, setParsedConfig] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    setSelectedFile(file);
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    setRawOutput('');
    setParsedConfig(null);
  };

  const handleExtract = async () => {
    if (!selectedFile) return;
    setIsExtracting(true);
    try {
      const data = await analyzeVision(selectedFile);
      setRawOutput(data.raw_output || 'No text extracted.');
      
      let parsed = data.parsed_config;
      if (typeof parsed === 'string') {
        try { parsed = JSON.parse(parsed); } catch (e) { parsed = null; }
      }
      
      // Fallback parser: run if parsed is missing, empty, or doesn't have model_name
      if (!parsed || Object.keys(parsed).length === 0 || !parsed.model_name) {
        parsed = parsed || {};
        const out = data.raw_output || '';
        
        const modelMatch = out.match(/\*\*MODEL:\*\*\s*([^\n]+)/i);
        if (modelMatch) parsed.model_name = modelMatch[1].trim();
        
        const batchMatch = out.match(/\*\*BATCH_SIZE:\*\*\s*(\d+)/i);
        if (batchMatch) parsed.batch_size = parseInt(batchMatch[1].trim(), 10);
        
        const precisionMatch = out.match(/\*\*PRECISION:\*\*\s*([^\n]+)/i);
        if (precisionMatch) parsed.precision = precisionMatch[1].trim();
        
        const gpuMatch = out.match(/\*\*GPU:\*\*\s*([^\n]+)/i);
        if (gpuMatch) parsed.gpu_name = gpuMatch[1].trim();
      }

      if (parsed && Object.keys(parsed).length > 0) {
        setParsedConfig(parsed);
        
        // Auto-populate the main app state
        if (parsed.model_name) setModelArch(parsed.model_name);
        if (parsed.gpu_name) setHardwareTarget(parsed.gpu_name);
        if (parsed.batch_size) setBatchSize(parsed.batch_size);
        if (parsed.precision) setPrecisionMode(parsed.precision);
      }
    } catch (error) {
      setRawOutput(`Error: ${error.message}`);
    } finally {
      setIsExtracting(false);
    }
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 font-inter text-ice-white">
      {/* Left Column (CRASH SCREENSHOT INPUT) */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6">
        <div className="glass-card p-6 rounded-xl flex flex-col min-h-[400px]">
          <h2 className="text-sm font-bold tracking-widest text-deep-sky font-mono mb-4 border-b border-cyan-500/20 pb-2">
            ▶ CRASH SCREENSHOT INPUT
          </h2>
          
          <div 
            className={`border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors ${dragActive ? 'border-aqua-glow bg-cyan-900/20' : 'border-cyan-500/30 hover:border-cyan-400/60 bg-ocean-navy/40'} min-h-[200px] relative overflow-hidden`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={onButtonClick}
          >
            <input 
              ref={fileInputRef}
              type="file" 
              className="hidden" 
              accept="image/*"
              onChange={handleChange}
            />
            
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="absolute inset-0 w-full h-full object-cover opacity-50" />
            ) : (
              <div className="flex flex-col items-center space-y-2 text-cyan-200">
                <span className="text-4xl mb-2">📸</span>
                <span className="font-mono text-sm">DROP CUDA CRASH SCREENSHOT</span>
                <span className="text-xs opacity-60">or click to browse</span>
              </div>
            )}
          </div>

          <button 
            onClick={handleExtract}
            disabled={!selectedFile || isExtracting}
            className="w-full mt-4 bg-ocean-navy border border-cyan-500/50 text-aqua-glow font-bold py-2.5 rounded hover:bg-cyan-900/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isExtracting ? (
              <span className="animate-pulse">EXTRACTING...</span>
            ) : (
              <>🔍 EXTRACT CONFIG FROM SCREENSHOT</>
            )}
          </button>

          <div className="mt-4 flex-grow flex flex-col">
            <label className="text-xs font-mono text-cyan-200 mb-2">VISION AGENT OUTPUT</label>
            <textarea 
              readOnly 
              value={rawOutput}
              placeholder="Raw parsed text will appear here..."
              className="w-full flex-grow bg-ocean-navy/80 border border-cyan-500/30 rounded p-3 text-sm text-cyan-50 font-mono focus:outline-none resize-none min-h-[100px]"
            />
          </div>
        </div>
      </div>

      {/* Right Column (AUTO-POPULATED CONFIGURATION) */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6">
        <div className="glass-card p-6 rounded-xl flex-grow flex flex-col min-h-[400px]">
          <h2 className="text-sm font-bold tracking-widest text-deep-sky font-mono mb-4 border-b border-cyan-500/20 pb-2">
            ▶ AUTO-POPULATED CONFIGURATION
          </h2>
          
          <div className="space-y-4 flex-grow">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-cyan-200">MODEL ARCHITECTURE</label>
              <input 
                type="text" 
                readOnly 
                value={parsedConfig?.model_name || '...'}
                className="w-full bg-ocean-navy/50 border border-cyan-500/20 rounded p-2 text-sm text-ice-white focus:outline-none opacity-80"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-cyan-200">HARDWARE TARGET</label>
              <input 
                type="text" 
                readOnly 
                value={parsedConfig?.gpu_name || '...'}
                className="w-full bg-ocean-navy/50 border border-cyan-500/20 rounded p-2 text-sm text-ice-white focus:outline-none opacity-80"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-cyan-200">BATCH SIZE</label>
              <input 
                type="text" 
                readOnly 
                value={parsedConfig?.batch_size || '...'}
                className="w-full bg-ocean-navy/50 border border-cyan-500/20 rounded p-2 text-sm text-ice-white focus:outline-none opacity-80"
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-cyan-200">PRECISION MODE</label>
              <input 
                type="text" 
                readOnly 
                value={parsedConfig?.precision || '...'}
                className="w-full bg-ocean-navy/50 border border-cyan-500/20 rounded p-2 text-sm text-ice-white focus:outline-none opacity-80"
              />
            </div>
          </div>

          <button 
            onClick={onRunAnalysis}
            disabled={!parsedConfig || isLoading}
            className="w-full mt-6 bg-aqua-glow text-ocean-navy font-bold py-3 rounded-lg hover:bg-cyan-300 transition-colors glow-cyan disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <span className="animate-pulse">ANALYZING...</span>
            ) : (
              <>🚀 RUN FULL ANALYSIS</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
