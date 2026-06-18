---
title: GemmaOpt Backend
emoji: ⚡
colorFrom: green
colorTo: blue
sdk: docker
app_port: 8000
pinned: false
---

# ⚡ GemmaOpt Backend

This repository contains the backend FastAPI server for the **GemmaOpt** project. It combines an XGBoost classifier with a Google Gemma LLM to predict GPU memory bottlenecks and automatically suggest PyTorch code optimizations.

This backend is designed to be fully serverless and is hosted on **Hugging Face Spaces**.

---

## 🚀 Setup & Local Development

### 1. Environment Variables
To run this locally, you must provide your Hugging Face API token so the backend can download the Gemma weights.
1. Copy the `.env.example` file to `.env`.
2. Fill in your Hugging Face token.
   ```bash
   cp .env.example .env
   ```

### 2. Install Dependencies
Make sure you have Git LFS installed to pull the `.pkl` XGBoost models, then install Python requirements:
```bash
pip install -r requirements.txt
```

### 3. Run the Server
```bash
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

---

## 📡 API Contract (For Frontend Developers)

The API is fully open (CORS is configured for `*`). You can make standard HTTP requests to the endpoints without any API keys or tokens.

### 1. Health Check
* **Endpoint:** `/`
* **Method:** `GET`
* **Purpose:** A lightweight ping to verify the server is running.

### 2. Manual Optimization
* **Endpoint:** `/api/optimize`
* **Method:** `POST`
* **Headers:** `Content-Type: application/json`
* **Request Body (JSON):**
  ```json
  {
    "model_name": "bert_base",
    "batch_size": 512,
    "precision": "FP32",
    "gpu_name": "T4 (Kaggle/Colab Free)"
  }
  ```
* **Success Response (JSON):**
  ```json
  {
    "bottleneck": "CUDA out of memory",
    "confidence": 98.5,
    "fix": "Use torch.utils.checkpoint to trade compute for memory.",
    "telemetry": {
      "vram_gb": 15.0,
      "peak_vram_gb": 14.2,
      "bandwidth_gbs": 320.0,
      "step_time_ms": 11529,
      "optimized_gpu": "T4 (Kaggle/Colab Free)"
    }
  }
  ```

### 3. Vision / OCR Parsing
* **Endpoint:** `/api/vision`
* **Method:** `POST`
* **Headers:** `Content-Type: multipart/form-data`
* **Request Body:** Standard file upload (Key: `file`)
* **Success Response (JSON):**
  ```json
  {
    "success": true,
    "raw_output": "MODEL: bert_base\nBATCH_SIZE: 128\n...",
    "parsed_config": {
      "model": "bert_base",
      "batch_size": 128,
      "precision": "FP32",
      "gpu": "T4 (Kaggle/Colab Free)"
    }
  }
  ```
  *(Frontend Note: Use this parsed configuration to autofill the user interface and immediately trigger the `/api/optimize` endpoint.)*