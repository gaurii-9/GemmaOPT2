import React from 'react';

export default function ManualConfigTab({ 
  modelArch, setModelArch, 
  hardwareTarget, setHardwareTarget, 
  batchSize, setBatchSize, 
  precisionMode, setPrecisionMode, 
  onSubmit, isLoading, result 
}) {
  
  const getBadgeColor = (bottleneck) => {
    if (!bottleneck) return 'bg-cyan-900/50 text-cyan-400 border-cyan-500/30';
    const b = bottleneck.toLowerCase();
    if (b.includes('oom') || b.includes('memory capacity')) return 'bg-red-900/50 text-red-400 border-red-500/30 shadow-[0_0_15px_rgba(255,0,0,0.2)]';
    if (b.includes('bandwidth') || b.includes('memory bound')) return 'bg-yellow-900/50 text-yellow-400 border-yellow-500/30 shadow-[0_0_15px_rgba(255,255,0,0.2)]';
    return 'bg-cyan-900/50 text-cyan-400 border-cyan-500/30 shadow-[0_0_15px_rgba(0,255,255,0.2)]';
  };

  const getStatusText = (bottleneck) => {
    if (!bottleneck) return 'STABLE';
    const b = bottleneck.toLowerCase();
    if (b.includes('oom') || b.includes('memory capacity')) return 'OOM WARNING';
    if (b.includes('bandwidth') || b.includes('memory bound')) return 'MEMORY BOUND';
    return 'STABLE';
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-6 font-inter text-ice-white">
      {/* Left Column (1/3) */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6">
        <div className="glass-card p-6 rounded-xl space-y-5">
          <h2 className="text-sm font-bold tracking-widest text-deep-sky font-mono mb-4 border-b border-cyan-500/20 pb-2">
            ▶ TRAINING CONFIGURATION
          </h2>
          
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-cyan-200">MODEL ARCHITECTURE</label>
            <select 
              value={modelArch}
              onChange={(e) => setModelArch(e.target.value)}
              className="w-full bg-ocean-navy/80 border border-cyan-500/30 rounded p-2 text-sm text-ice-white focus:outline-none focus:border-aqua-glow focus:ring-1 focus:ring-aqua-glow transition-all"
            >
              <optgroup label="Small / Encoder LLMs">
                <option value="bert_base">bert_base</option>
                <option value="GPT-2">GPT-2</option>
                <option value="Gemma 2B">Gemma 2B</option>
                <option value="Gemma 4 E4B">Gemma 4 E4B</option>
                <option value="Phi-2 (2.7B)">Phi-2 (2.7B)</option>
                <option value="Qwen 2.5 0.5B">Qwen 2.5 0.5B</option>
                <option value="Qwen 2.5 1.5B">Qwen 2.5 1.5B</option>
                <option value="Qwen 2.5 3B">Qwen 2.5 3B</option>
                <option value="DeepSeek R1 1.5B">DeepSeek R1 1.5B</option>
              </optgroup>
              <optgroup label="Large LLMs">
                <option value="llama_3_8b">llama_3_8b</option>
                <option value="LLaMA 3 8B">LLaMA 3 8B</option>
                <option value="LLaMA 3 70B">LLaMA 3 70B</option>
                <option value="Mistral 7B">Mistral 7B</option>
                <option value="Mixtral 8x7B">Mixtral 8x7B</option>
                <option value="Falcon 7B">Falcon 7B</option>
                <option value="Gemma 7B">Gemma 7B</option>
                <option value="Qwen 2.5 7B">Qwen 2.5 7B</option>
                <option value="Qwen 2.5 14B">Qwen 2.5 14B</option>
                <option value="Qwen 2.5 32B">Qwen 2.5 32B</option>
                <option value="Qwen 2.5 72B">Qwen 2.5 72B</option>
                <option value="DeepSeek R1 7B">DeepSeek R1 7B</option>
                <option value="DeepSeek R1 14B">DeepSeek R1 14B</option>
                <option value="DeepSeek R1 32B">DeepSeek R1 32B</option>
                <option value="DeepSeek R1 671B">DeepSeek R1 671B</option>
                <option value="DeepSeek V3 685B">DeepSeek V3 685B</option>
                <option value="Yi 6B">Yi 6B</option>
                <option value="Yi 34B">Yi 34B</option>
                <option value="Baichuan 7B">Baichuan 7B</option>
                <option value="InternLM 2.5 7B">InternLM 2.5 7B</option>
                <option value="InternLM 2.5 20B">InternLM 2.5 20B</option>
                <option value="Whisper Large">Whisper Large</option>
                <option value="Stable Diffusion 1.5">Stable Diffusion 1.5</option>
                <option value="Stable Diffusion XL">Stable Diffusion XL</option>
              </optgroup>
              <optgroup label="CNNs / Vision">
                <option value="resnet50">resnet50</option>
                <option value="ResNet50">ResNet50</option>
                <option value="ResNet101">ResNet101</option>
                <option value="VGG16">VGG16</option>
                <option value="VGG19">VGG19</option>
                <option value="EfficientNetB0">EfficientNetB0</option>
                <option value="EfficientNetV2S">EfficientNetV2S</option>
                <option value="DenseNet121">DenseNet121</option>
                <option value="MobileNetV3">MobileNetV3</option>
                <option value="InceptionV3">InceptionV3</option>
                <option value="ConvNeXt Tiny">ConvNeXt Tiny</option>
                <option value="CLIP ViT-L">CLIP ViT-L</option>
              </optgroup>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-cyan-200">HARDWARE TARGET</label>
            <select 
              value={hardwareTarget}
              onChange={(e) => setHardwareTarget(e.target.value)}
              className="w-full bg-ocean-navy/80 border border-cyan-500/30 rounded p-2 text-sm text-ice-white focus:outline-none focus:border-aqua-glow focus:ring-1 focus:ring-aqua-glow transition-all"
            >
              <option value="NVIDIA A100 (80GB)">NVIDIA A100 (80GB)</option>
              <option value="NVIDIA A100 (40GB)">NVIDIA A100 (40GB)</option>
              <option value="NVIDIA V100 (32GB)">NVIDIA V100 (32GB)</option>
              <option value="NVIDIA A10G">NVIDIA A10G</option>
              <option value="NVIDIA L4">NVIDIA L4</option>
              <option value="NVIDIA T4">NVIDIA T4</option>
              <option value="RTX 4090">RTX 4090</option>
              <option value="RTX 4080">RTX 4080</option>
              <option value="RTX 4070 Ti">RTX 4070 Ti</option>
              <option value="RTX 4070">RTX 4070</option>
              <option value="RTX 4060 Ti (16GB)">RTX 4060 Ti (16GB)</option>
              <option value="RTX 4060">RTX 4060</option>
              <option value="RTX 3090">RTX 3090</option>
              <option value="RTX 3080 (10GB)">RTX 3080 (10GB)</option>
              <option value="RTX 3070">RTX 3070</option>
              <option value="RTX 3060 (12GB)">RTX 3060 (12GB)</option>
              <option value="RTX 3050">RTX 3050</option>
              <option value="T4 (Kaggle/Colab Free)">T4 (Kaggle/Colab Free)</option>
              <option value="P100 (Kaggle Free)">P100 (Kaggle Free)</option>
              <option value="A100 40GB (Colab Pro)">A100 40GB (Colab Pro)</option>
              <option value="L4 (Colab Pro)">L4 (Colab Pro)</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="flex justify-between text-xs font-mono text-cyan-200">
              <span>BATCH SIZE</span>
              <span className="text-aqua-glow">{batchSize}</span>
            </label>
            <input 
              type="range" 
              min="1" 
              max="1024" 
              value={batchSize}
              onChange={(e) => setBatchSize(parseInt(e.target.value))}
              className="w-full accent-aqua-glow cursor-pointer"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-mono text-cyan-200">PRECISION MODE</label>
            <div className="flex gap-4">
              {['FP32', 'FP16', 'BF16'].map(mode => (
                <label key={mode} className="flex items-center gap-2 cursor-pointer text-sm">
                  <input 
                    type="radio" 
                    name="precision" 
                    value={mode} 
                    checked={precisionMode === mode}
                    onChange={() => setPrecisionMode(mode)}
                    className="accent-aqua-glow"
                  />
                  {mode}
                </label>
              ))}
            </div>
          </div>

          <button 
            onClick={onSubmit}
            disabled={isLoading}
            className="w-full mt-6 bg-aqua-glow text-ocean-navy font-bold py-3 rounded-lg hover:bg-cyan-300 transition-colors glow-cyan disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
          >
            {isLoading ? (
              <span className="animate-pulse">ANALYZING...</span>
            ) : (
              <>🚀 RUN PRE-FLIGHT CHECK</>
            )}
          </button>
          
          <p className="text-[10px] text-cyan-500 mt-2 text-center leading-tight">
            Optimizing precision reduces peak power grids and conserves fresh water.
          </p>
        </div>
      </div>

      {/* Right Column (2/3) */}
      <div className="w-full lg:w-2/3 flex flex-col gap-6">
        <div className="glass-card p-6 rounded-xl flex-grow flex flex-col min-h-[400px]">
          <div className="flex justify-between items-center mb-4 border-b border-cyan-500/20 pb-2">
            <h2 className="text-sm font-bold tracking-widest text-deep-sky font-mono">
              ▶ DIAGNOSTIC OUTPUT
            </h2>
            {result && (
              <div className={`px-3 py-1 rounded-full border text-xs font-bold font-mono flex items-center gap-2 ${getBadgeColor(result.bottleneck)}`}>
                <div className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></div>
                {getStatusText(result.bottleneck)} {result.confidence && `(${result.confidence > 1 ? Math.round(result.confidence) : Math.round(result.confidence * 100)}%)`}
              </div>
            )}
          </div>
          
          {result ? (
            <div className="flex flex-col gap-6 flex-grow">
              <div className="space-y-2">
                <h3 className="text-xs text-cyan-200 font-mono">▶ RECOMMENDED IMPLEMENTATION</h3>
                <div className="bg-[#05101E] border border-cyan-500/20 rounded-md p-4 overflow-x-auto relative group">
                  <div className="absolute top-2 right-2 text-[10px] text-cyan-500 font-mono select-none">Python</div>
                  <pre className="text-sm text-cyan-50 font-mono whitespace-pre-wrap">
                    <code>{result.fix}</code>
                  </pre>
                </div>
              </div>

              {result.telemetry && (
                <div className="mt-auto pt-4 border-t border-cyan-500/20">
                  <h3 className="text-xs text-cyan-200 font-mono mb-4">▶ TCS DASHBOARD</h3>
                  
                  <div className="space-y-4 mb-6">
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono text-cyan-300">
                        <span>UNOPTIMIZED VRAM PEAK</span>
                        <span>{result.telemetry.peak_vram_gb?.toFixed(1) || 0} GB</span>
                      </div>
                      <div className="w-full bg-ocean-navy rounded-full h-2 overflow-hidden border border-red-500/30">
                        <div className="bg-red-500/80 h-2" style={{width: `${Math.min(((result.telemetry.peak_vram_gb || 0) / 80) * 100, 100)}%`}}></div>
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs font-mono text-cyan-300">
                        <span>OPTIMIZED VRAM TARGET</span>
                        <span className="text-aqua-glow">{result.telemetry.vram_gb?.toFixed(1) || 0} GB</span>
                      </div>
                      <div className="w-full bg-ocean-navy rounded-full h-2 overflow-hidden border border-cyan-500/30">
                        <div className="bg-aqua-glow h-2 glow-cyan" style={{width: `${Math.min(((result.telemetry.vram_gb || 0) / 80) * 100, 100)}%`}}></div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-ocean-navy/50 p-3 rounded border border-cyan-500/20">
                      <div className="text-[10px] text-cyan-400 font-mono mb-1">TIME SAVED</div>
                      <div className="text-lg font-bold font-mono text-ice-white">~2 Hours</div>
                    </div>
                    <div className="bg-ocean-navy/50 p-3 rounded border border-cyan-500/20">
                      <div className="text-[10px] text-cyan-400 font-mono mb-1">COST ARBITRAGE</div>
                      <div className="text-lg font-bold font-mono text-ice-white">$0/mo</div>
                      <div className="text-[10px] text-cyan-500">Local Free Hardware</div>
                    </div>
                    <div className="bg-ocean-navy/50 p-3 rounded border border-cyan-500/20">
                      <div className="text-[10px] text-cyan-400 font-mono mb-1">WATER SAVED</div>
                      <div className="text-lg font-bold font-mono text-ice-white">
                        {((result.telemetry.peak_vram_gb || 0) - (result.telemetry.vram_gb || 0)) > 0 
                          ? (((result.telemetry.peak_vram_gb || 0) - (result.telemetry.vram_gb || 0)) * 1.5).toFixed(1) 
                          : "0.0"} L
                      </div>
                      <div className="text-[10px] text-cyan-500">Fresh Water</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-cyan-500/50 font-mono text-sm">
              Awaiting configuration input...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
