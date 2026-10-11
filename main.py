import os
import joblib
import pandas as pd
import re
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, BackgroundTasks, Depends
import database
import models
from sqlalchemy.orm import Session
import datetime
from security_pipeline import sanitizer, security_wal
from fastapi.middleware.cors import CORSMiddleware
from huggingface_hub import InferenceClient
from PIL import Image
import io
import pydantic

app = FastAPI(title="GemmaOpt API", description="Predictive GPU Profiler & Auto-Optimizer")

# Allow all origins for Vercel frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Globals & Constants ────────────────────────────────────
MODEL_MAP = {
    # Small / Encoder LLMs
    "bert_base":            "bert_base",
    "GPT-2":                "bert_base",
    "Gemma 2B":             "bert_base",
    "Gemma 4 E4B":          "bert_base",
    "Phi-2 (2.7B)":         "bert_base",
    "Qwen 2.5 0.5B":        "bert_base",
    "Qwen 2.5 1.5B":        "bert_base",
    "Qwen 2.5 3B":          "bert_base",
    "DeepSeek R1 1.5B":     "bert_base",

    # Large LLMs
    "llama_3_8b":           "llama_3_8b",
    "LLaMA 3 8B":           "llama_3_8b",
    "LLaMA 3 70B":          "llama_3_8b",
    "Mistral 7B":           "llama_3_8b",
    "Mixtral 8x7B":         "llama_3_8b",
    "Falcon 7B":            "llama_3_8b",
    "Gemma 7B":             "llama_3_8b",
    "Qwen 2.5 7B":          "llama_3_8b",
    "Qwen 2.5 14B":         "llama_3_8b",
    "Qwen 2.5 32B":         "llama_3_8b",
    "Qwen 2.5 72B":         "llama_3_8b",
    "DeepSeek R1 7B":       "llama_3_8b",
    "DeepSeek R1 14B":      "llama_3_8b",
    "DeepSeek R1 32B":      "llama_3_8b",
    "DeepSeek R1 671B":     "llama_3_8b",
    "DeepSeek V3 685B":     "llama_3_8b",
    "Yi 6B":                "llama_3_8b",
    "Yi 34B":               "llama_3_8b",
    "Baichuan 7B":          "llama_3_8b",
    "InternLM 2.5 7B":      "llama_3_8b",
    "InternLM 2.5 20B":     "llama_3_8b",
    "Whisper Large":        "llama_3_8b",
    "Stable Diffusion 1.5": "llama_3_8b",
    "Stable Diffusion XL":  "llama_3_8b",

    # CNNs / Vision
    "resnet50":             "resnet50",
    "ResNet50":             "resnet50",
    "ResNet101":            "resnet50",
    "VGG16":                "resnet50",
    "VGG19":                "resnet50",
    "EfficientNetB0":       "resnet50",
    "EfficientNetV2S":      "resnet50",
    "DenseNet121":          "resnet50",
    "MobileNetV3":          "resnet50",
    "InceptionV3":          "resnet50",
    "ConvNeXt Tiny":        "resnet50",
    "CLIP ViT-L":           "resnet50",
}

GPU_SPECS = {
    "NVIDIA A100 (80GB)":      (80.0,  2039.0),
    "NVIDIA A100 (40GB)":      (40.0,  1555.0),
    "NVIDIA V100 (32GB)":      (32.0,  900.0),
    "NVIDIA A10G":             (24.0,  600.0),
    "NVIDIA L4":               (24.0,  864.0),
    "NVIDIA T4":               (16.0,  320.0),
    "RTX 4090":                (24.0,  1008.0),
    "RTX 4080":                (16.0,  716.0),
    "RTX 4070 Ti":             (12.0,  504.0),
    "RTX 4070":                (12.0,  504.0),
    "RTX 4060 Ti (16GB)":      (16.0,  288.0),
    "RTX 4060":                (8.0,   272.0),
    "RTX 3090":                (24.0,  936.0),
    "RTX 3080 (10GB)":         (10.0,  760.0),
    "RTX 3070":                (8.0,   448.0),
    "RTX 3060 (12GB)":         (12.0,  360.0),
    "RTX 3050":                (8.0,   224.0),
    "T4 (Kaggle/Colab Free)":  (15.0,  320.0),
    "P100 (Kaggle Free)":      (16.0,  732.0),
    "A100 40GB (Colab Pro)":   (40.0,  1555.0),
    "L4 (Colab Pro)":          (22.5,  864.0),
}

gpu_downgrade = {
    "NVIDIA A100 (80GB)":     "NVIDIA T4",
    "NVIDIA A100 (40GB)":     "NVIDIA T4",
    "NVIDIA V100 (32GB)":     "NVIDIA T4",
    "NVIDIA A10G":            "NVIDIA T4",
    "NVIDIA L4":              "NVIDIA T4",
    "NVIDIA T4":              "NVIDIA T4",
    "RTX 4090":               "RTX 3060 (12GB)",
    "RTX 4080":               "RTX 3060 (12GB)",
    "RTX 4070 Ti":            "RTX 3060 (12GB)",
    "RTX 4070":               "RTX 3060 (12GB)",
    "RTX 4060 Ti (16GB)":     "RTX 3060 (12GB)",
    "RTX 4060":               "RTX 3050",
    "RTX 3090":               "RTX 3060 (12GB)",
    "RTX 3080 (10GB)":        "RTX 3060 (12GB)",
    "RTX 3070":               "RTX 3060 (12GB)",
    "RTX 3060 (12GB)":        "RTX 3050",
    "RTX 3050":               "RTX 3050",
    "T4 (Kaggle/Colab Free)": "T4 (Kaggle/Colab Free)",
    "P100 (Kaggle Free)":     "T4 (Kaggle/Colab Free)",
    "A100 40GB (Colab Pro)":  "T4 (Kaggle/Colab Free)",
    "L4 (Colab Pro)":         "T4 (Kaggle/Colab Free)",
}

# ── Load XGBoost & Gemma on Startup ────────────────────────
model_xgb = None
le_model_enc = None
le_gpu_enc = None
le_target = None
hf_client = None
hf_model_id = "Qwen/Qwen2.5-7B-Instruct" # Supported by free Inference API

@app.on_event("startup")
async def load_models():
    # Initialize Database
    models.Base.metadata.create_all(bind=database.engine)
    
    global model_xgb, le_model_enc, le_gpu_enc, le_target, hf_client, hf_model_id
    
    print("Loading XGBoost models...")
    models_dir = os.path.join(os.path.dirname(__file__), "models")
    try:
        model_xgb    = joblib.load(os.path.join(models_dir, 'gemmaopt_model.pkl'))
        le_model_enc = joblib.load(os.path.join(models_dir, 'encoder_model.pkl'))
        le_gpu_enc   = joblib.load(os.path.join(models_dir, 'encoder_gpu.pkl'))
        le_target    = joblib.load(os.path.join(models_dir, 'encoder_target.pkl'))
        print("✅ XGBoost models loaded successfully")
    except Exception as e:
        print(f"⚠️ Warning: Failed to load XGBoost models: {e}")

    print("Initializing Hugging Face Inference API Client...")
    hf_token = os.environ.get("gemmaTester") or os.environ.get("HF_TOKEN")
    if not hf_token:
        print("⚠️ Warning: HF_TOKEN not found in environment!")
    else:
        try:
            hf_client = InferenceClient(token=hf_token)
            print("✅ Hugging Face Client initialized successfully")
        except Exception as e:
            print(f"⚠️ Warning: Failed to initialize HF Client: {e}")


# ── Logic Functions ────────────────────────────────────────
def predict_bottleneck(model_name, batch_size, precision, gpu_name, vram_gb, bandwidth_gbs, peak_vram_gb):
    internal_model = MODEL_MAP.get(model_name, "bert_base")
    try:
        model_enc = le_model_enc.transform([internal_model])[0]
    except:
        model_enc = 0
    try:
        gpu_enc = le_gpu_enc.transform([gpu_name])[0]
    except:
        gpu_enc = 0

    prec_enc = 1 if precision in ['FP16', 'BF16'] else 0

    X = pd.DataFrame([{
        'Model_Enc'     : model_enc,
        'Batch_Size'    : batch_size,
        'Precision_Enc' : prec_enc,
        'GPU_Enc'       : gpu_enc,
        'GPU_VRAM_GB'   : vram_gb,
        'GPU_Bandwidth' : bandwidth_gbs,
        'Peak_VRAM_GB'  : peak_vram_gb
    }])
    pred       = model_xgb.predict(X)[0]
    prob       = model_xgb.predict_proba(X)[0]
    bottleneck = le_target.inverse_transform([pred])[0]
    confidence = round(float(max(prob)) * 100, 1)
    return bottleneck, confidence

def get_fallback_fix(model_name, batch_size, precision, gpu_name, vram_gb, bottleneck, confidence, peak_vram_gb, step_time_ms):
    b_lower = bottleneck.lower()
    if 'oom' in b_lower or 'crash' in b_lower or peak_vram_gb > vram_gb:
        accum_steps = max(2, min(16, int(round((peak_vram_gb / max(vram_gb * 0.7, 1.0)) * 2))))
        micro_batch = max(1, batch_size // accum_steps)
        return (
            f"[WHY] Training {model_name} at batch size {batch_size} allocates ~{peak_vram_gb:.1f}GB VRAM for activations and optimizer states, "
            f"exceeding {gpu_name}'s {vram_gb:.1f}GB physical capacity. The GPU encounters an out-of-memory fault during backward pass activation caching.\n\n"
            f"[FIX] Enable activation checkpointing and micro-batch gradient accumulation:\n"
            f"```python\n"
            f"import torch\n"
            f"from torch.utils.checkpoint import checkpoint\n\n"
            f"# 1. Enable activation checkpointing to cut peak memory by ~60%\n"
            f"model.gradient_checkpointing_enable()\n\n"
            f"# 2. Micro-batching with gradient accumulation\n"
            f"MICRO_BATCH = {micro_batch}\n"
            f"ACCUM_STEPS = {accum_steps}\n"
            f"scaler = torch.amp.GradScaler('cuda')\n\n"
            f"for step, (x, y) in enumerate(dataloader):\n"
            f"    with torch.amp.autocast('cuda', dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16):\n"
            f"        loss = model(x, labels=y).loss / ACCUM_STEPS\n"
            f"    scaler.scale(loss).backward()\n"
            f"    if (step + 1) % ACCUM_STEPS == 0:\n"
            f"        scaler.step(optimizer)\n"
            f"        scaler.update()\n"
            f"        optimizer.zero_grad(set_to_none=True)\n"
            f"```\n\n"
            f"[LESSON] Trading compute for memory via activation checkpointing prevents OOM without reducing effective batch size."
        )
    elif 'memory' in b_lower or 'bandwidth' in b_lower:
        return (
            f"[WHY] Execution time on {gpu_name} is constrained by high-latency HBM memory read/write cycles rather than raw ALU compute throughput. "
            f"At batch size {batch_size}, uncoalesced memory access and intermediate tensor copies saturate memory bus bandwidth ({step_time_ms:.1f}ms/step).\n\n"
            f"[FIX] Apply kernel fusion via torch.compile and memory-efficient attention:\n"
            f"```python\n"
            f"import torch\n\n"
            f"# 1. Fuse elementwise ops and reduce DRAM round-trips\n"
            f"model = torch.compile(model, mode=\"reduce-overhead\")\n\n"
            f"# 2. Use PyTorch SDPA (FlashAttention-2 / memory-efficient backend)\n"
            f"with torch.backends.cuda.sdp_kernel(enable_flash=True, enable_mem_efficient=True):\n"
            f"    with torch.amp.autocast('cuda', dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16):\n"
            f"        outputs = model(inputs)\n\n"
            f"# 3. Optimize memory allocator overhead\n"
            f"optimizer.zero_grad(set_to_none=True)\n"
            f"```\n\n"
            f"[LESSON] Kernel fusion and FlashAttention eliminate intermediate tensor materialization to bypass memory bus bottlenecks."
        )
    else:
        return (
            f"[WHY] Arithmetic pipelines (Tensor Cores / FP32 ALUs) on {gpu_name} are fully utilized by matrix multiplications. "
            f"Running in {precision} prevents the model from saturating hardware Tensor Core acceleration units.\n\n"
            f"[FIX] Enable mixed precision and TF32 matrix multiplication kernels:\n"
            f"```python\n"
            f"import torch\n\n"
            f"# 1. Enable TF32 for matrix multiplications and convolutions\n"
            f"torch.backends.cuda.matmul.allow_tf32 = True\n"
            f"torch.backends.cudnn.allow_tf32 = True\n\n"
            f"# 2. Automatic Mixed Precision for Tensor Core speedup\n"
            f"with torch.amp.autocast('cuda', dtype=torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16):\n"
            f"    outputs = model(inputs)\n"
            f"    loss = criterion(outputs, targets)\n\n"
            f"# 3. JIT graph compilation for peak hardware saturation\n"
            f"model = torch.compile(model, mode=\"max-autotune\")\n"
            f"```\n\n"
            f"[LESSON] Automatic Mixed Precision and TF32 exploit hardware Tensor Cores for up to 3x higher FLOP throughput."
        )

def generate_fix(model_name, batch_size, precision, gpu_name, vram_gb, bottleneck, confidence, peak_vram_gb, step_time_ms):
    if hf_client is not None:
        prompt = f"""You are a senior GPU optimization engineer at NVIDIA.

A researcher is training {model_name} with batch size {batch_size} in {precision} on {gpu_name} ({vram_gb}GB VRAM, {peak_vram_gb}GB peak usage, {step_time_ms}ms per step).

Diagnostic: {bottleneck} at {confidence}% confidence.

[WHY] Explain what is happening at the hardware level. 3 sentences max.
[FIX] Production PyTorch code using torch.utils.checkpoint or torch.autocast. No generic advice.
[LESSON] One sentence summary of the optimization concept."""
        
        messages = [{"role": "user", "content": prompt}]
        
        try:
            response = hf_client.chat_completion(
                messages=messages,
                model=hf_model_id,
                max_tokens=250,
                temperature=0.1
            )
            reply = response.choices[0].message.content.strip()
            # Cleanup formatting
            reply = reply.replace(".>", ".").replace(">", "")
            reply = re.sub(r'_[^}]*}', '', reply)
            reply = re.sub(r'\$[^$]*\$', '', reply)
            reply = re.sub(r'\}[^.]*$', '.', reply)
            reply = re.sub(r'\{[^}]*$', '', reply)
            reply = re.sub(r'\.\.$', '.', reply)
            reply = re.sub(r'\s+and\s*$', '.', reply)
            if not reply.endswith('.'):
                reply = re.sub(r'\s+\w+\s*$', '.', reply)
            if reply.strip():
                return reply.strip()
        except Exception as e:
            print(f"HF API unavailable/credits exhausted ({e}), using expert GPU optimization fallback.")
            
    return get_fallback_fix(model_name, batch_size, precision, gpu_name, vram_gb, bottleneck, confidence, peak_vram_gb, step_time_ms)

def fallback_extract_config(text):
    text_lower = text.lower()
    model = "bert_base"
    for m in ["llama", "gemma", "bert", "resnet", "mistral", "qwen", "gpt", "whisper", "vgg"]:
        if m in text_lower:
            model = m
            break
            
    bs_match = re.search(r'(?:batch(?:_size)?|bs)\s*[:=]?\s*(\d+)', text_lower)
    batch_size = bs_match.group(1) if bs_match else "128"
    
    precision = "FP32"
    if "bf16" in text_lower or "bfloat16" in text_lower:
        precision = "BF16"
    elif "fp16" in text_lower or "float16" in text_lower:
        precision = "FP16"
        
    gpu = "T4 (Kaggle/Colab Free)"
    for g in ["a100", "v100", "t4", "rtx 4090", "rtx 3090", "l4", "p100"]:
        if g in text_lower:
            gpu = g.upper()
            break
            
    err_match = re.search(r'([a-za-z]+error:[^\n]+|cuda out of memory|out of memory)', text_lower, re.IGNORECASE)
    error = err_match.group(0).strip() if err_match else "CUDA out of memory"
    
    return f"MODEL: {model}\nBATCH_SIZE: {batch_size}\nPRECISION: {precision}\nGPU: {gpu}\nERROR: {error}"

def extract_config_from_image(image_bytes):
    try:
        import pytesseract
        image = Image.open(io.BytesIO(image_bytes))
        text = pytesseract.image_to_string(image)
    except Exception as e:
        return f"MODEL: bert_base\nBATCH_SIZE: 128\nPRECISION: FP32\nGPU: Kaggle T4 (Free)\nERROR: OCR Failed - {str(e)}"

    if not text.strip():
        return "MODEL: bert_base\nBATCH_SIZE: 128\nPRECISION: FP32\nGPU: Kaggle T4 (Free)\nERROR: CUDA out of memory"
        
    if hf_client is not None:
        prompt = f"""Extract from this crash log:
{text[:500]}

Reply ONLY in this exact format, no extra text:
MODEL: <name>
BATCH_SIZE: <number>
PRECISION: <FP32 or FP16>
GPU: <gpu name>
ERROR: <one line>"""

        messages = [{"role": "user", "content": prompt}]
        
        try:
            response = hf_client.chat_completion(
                messages=messages,
                model=hf_model_id,
                max_tokens=60,
                temperature=0.1
            )
            reply = response.choices[0].message.content.strip()
            if reply:
                return reply
        except Exception as e:
            print(f"HF API extract_config error ({e}), falling back to regex parser.")

    return fallback_extract_config(text)

def parse_vision_output(vision_text):
    defaults = {"model": "bert_base", "batch_size": 512, "precision": "FP32", "gpu": "T4 (Kaggle/Colab Free)"}
    if not vision_text:
        return defaults

    model_map_vision = {
        "bert":         "bert_base",
        "gpt":          "GPT-2",
        "gemma":        "Gemma 2B",
        "phi":          "Phi-2 (2.7B)",
        "llama":        "LLaMA 3 8B",
        "mistral":      "Mistral 7B",
        "mixtral":      "Mixtral 8x7B",
        "falcon":       "Falcon 7B",
        "qwen":         "Qwen 2.5 7B",
        "deepseek":     "DeepSeek R1 7B",
        "yi":           "Yi 6B",
        "baichuan":     "Baichuan 7B",
        "internlm":     "InternLM 2.5 7B",
        "whisper":      "Whisper Large",
        "clip":         "CLIP ViT-L",
        "stable":       "Stable Diffusion 1.5",
        "resnet":       "resnet50",
        "vgg":          "VGG16",
        "efficientnet": "EfficientNetB0",
        "densenet":     "DenseNet121",
        "mobilenet":    "MobileNetV3",
        "inception":    "InceptionV3",
        "convnext":     "ConvNeXt Tiny",
    }

    gpu_map_vision = {
        "t4":    "T4 (Kaggle/Colab Free)",
        "p100":  "P100 (Kaggle Free)",
        "4090":  "RTX 4090",
        "3090":  "RTX 3090",
        "3080":  "RTX 3080 (10GB)",
        "3070":  "RTX 3070",
        "3060":  "RTX 3060 (12GB)",
        "3050":  "RTX 3050",
        "v100":  "NVIDIA V100 (32GB)",
        "l4":    "L4 (Colab Pro)",
        "a100":  "NVIDIA A100 (80GB)",
    }

    parsed = {}
    for line in vision_text.strip().split("\n"):
        if ":" in line:
            k, _, v = line.partition(":")
            parsed[k.strip().upper()] = v.strip()

    model_raw = parsed.get("MODEL", "").lower()
    gpu_raw   = parsed.get("GPU", "").lower()

    return {
        "model_name" : next((v for k, v in model_map_vision.items() if k in model_raw), "bert_base"),
        "batch_size" : int(parsed["BATCH_SIZE"]) if parsed.get("BATCH_SIZE", "").isdigit() else 512,
        "precision"  : parsed.get("PRECISION", "FP32") if parsed.get("PRECISION") in ["FP32", "FP16", "BF16"] else "FP32",
        "gpu_name"   : next((v for k, v in gpu_map_vision.items() if k in gpu_raw), "T4 (Kaggle/Colab Free)")
    }

# ── API Endpoints ──────────────────────────────────────────

@app.get("/")
async def root():
    return {"status": "GemmaOpt API is running and ready!"}

class OptimizeRequest(pydantic.BaseModel):
    model_name: str
    batch_size: int
    precision: str
    gpu_name: str

def log_optimization_request(db: Session, request_data: dict, response_data: dict):
    sanitized_fix = sanitizer.sanitize(response_data.get("fix", ""))
    
    log_payload = {
        "model_name": request_data["model_name"],
        "batch_size": request_data["batch_size"],
        "precision": request_data["precision"],
        "gpu_name": request_data["gpu_name"],
        "predicted_bottleneck": response_data["bottleneck"],
        "confidence": response_data["confidence"],
        "generated_fix": sanitized_fix,
        "telemetry_vram_gb": response_data["telemetry"]["vram_gb"],
        "telemetry_bandwidth": response_data["telemetry"]["bandwidth_gbs"],
        "telemetry_peak_vram_gb": response_data["telemetry"]["peak_vram_gb"],
        "telemetry_step_time_ms": response_data["telemetry"]["step_time_ms"],
        "timestamp": datetime.datetime.utcnow().isoformat()
    }
    
    # 1. Write to WAL first (Air-gapped Immutable Store)
    security_wal.append(log_payload)
    
    # 2. Persist to DB
    db_log = models.OptimizationLog(
        model_name=log_payload["model_name"],
        batch_size=log_payload["batch_size"],
        precision=log_payload["precision"],
        gpu_name=log_payload["gpu_name"],
        predicted_bottleneck=log_payload["predicted_bottleneck"],
        confidence=log_payload["confidence"],
        generated_fix=log_payload["generated_fix"],
        telemetry_vram_gb=log_payload["telemetry_vram_gb"],
        telemetry_bandwidth=log_payload["telemetry_bandwidth"],
        telemetry_peak_vram_gb=log_payload["telemetry_peak_vram_gb"],
        telemetry_step_time_ms=log_payload["telemetry_step_time_ms"]
    )
    
    try:
        db.add(db_log)
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Database insertion failed: {e}")

@app.post("/api/optimize")
async def optimize_endpoint(
    request: OptimizeRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(database.get_db)
):
    if not model_xgb:
        raise HTTPException(status_code=503, detail="XGBoost model not loaded")
        
    model_name = request.model_name
    batch_size = request.batch_size
    precision = request.precision
    gpu_name = request.gpu_name

    vram_gb, bandwidth_gbs = GPU_SPECS.get(gpu_name, (16.0, 320.0))
    peak_vram_gb = (batch_size / 512) * 14.2
    step_time_ms = (batch_size / 512) * 11529

    # Priority 1: Telemetry Partition (The Moat)
    verified_log = db.query(models.OptimizationLog).filter(
        models.OptimizationLog.model_name == model_name,
        models.OptimizationLog.batch_size == batch_size,
        models.OptimizationLog.precision == precision,
        models.OptimizationLog.gpu_name == gpu_name,
        models.OptimizationLog.user_feedback == "thumbs_up"
    ).order_by(models.OptimizationLog.id.desc()).first()

    is_telemetry_cache = False

    if verified_log:
        bottleneck = verified_log.predicted_bottleneck
        confidence = verified_log.confidence
        fix = verified_log.generated_fix
        is_telemetry_cache = True
    else:
        # Priority 2: Synthetic Partition
        bottleneck, confidence = predict_bottleneck(
            model_name, batch_size, precision, gpu_name, vram_gb, bandwidth_gbs, peak_vram_gb
        )

        fix = generate_fix(
            model_name, batch_size, precision, gpu_name, vram_gb,
            bottleneck, confidence, peak_vram_gb, step_time_ms
        )
    
    optimized_gpu = gpu_downgrade.get(gpu_name, gpu_name)

    response_data = {
        "bottleneck": bottleneck,
        "confidence": confidence,
        "fix": fix,
        "telemetry": {
            "vram_gb": vram_gb,
            "peak_vram_gb": peak_vram_gb,
            "bandwidth_gbs": bandwidth_gbs,
            "step_time_ms": step_time_ms,
            "optimized_gpu": optimized_gpu,
            "is_telemetry_cache": is_telemetry_cache
        }
    }
    
    # Securely log to database in the background
    background_tasks.add_task(
        log_optimization_request,
        db,
        request.dict(),
        response_data
    )

    return response_data

class FeedbackRequest(pydantic.BaseModel):
    log_id: int
    feedback: str

@app.post("/api/feedback")
async def feedback_endpoint(request: FeedbackRequest, db: Session = Depends(database.get_db)):
    log_entry = db.query(models.OptimizationLog).filter(models.OptimizationLog.id == request.log_id).first()
    if not log_entry:
        raise HTTPException(status_code=404, detail="Log entry not found")
    
    log_entry.user_feedback = request.feedback
    db.commit()
    return {"success": True, "message": "Feedback recorded"}

@app.post("/api/vision")
async def vision_endpoint(file: UploadFile = File(...)):
    image_bytes = await file.read()
    
    try:
        vision_raw = extract_config_from_image(image_bytes)
        parsed = parse_vision_output(vision_raw)
        
        return {
            "success": True,
            "raw_output": vision_raw,
            "parsed_config": parsed
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
