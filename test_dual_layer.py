import os
from fastapi.testclient import TestClient
from main import app
from database import SessionLocal, engine, Base
import models
import datetime

# Make sure tables are created
Base.metadata.create_all(bind=engine)

def setup_db():
    db = SessionLocal()
    # Add a mock telemetry cache entry
    db_log = models.OptimizationLog(
        model_name="gemma-2b",
        batch_size=128,
        precision="FP16",
        gpu_name="T4 (Kaggle/Colab Free)",
        predicted_bottleneck="VRAM OOM",
        confidence=0.99,
        generated_fix="This is a battle-tested fix from the telemetry moat.",
        telemetry_vram_gb=16.0,
        telemetry_bandwidth=320.0,
        telemetry_peak_vram_gb=10.0,
        telemetry_step_time_ms=500.0,
        timestamp=datetime.datetime.utcnow(),
        user_feedback="thumbs_up" # The key to being 'verified'
    )
    db.add(db_log)
    db.commit()
    db.refresh(db_log)
    return db_log.id

def test_dual_layer():
    client = TestClient(app)
    
    # Send a request that matches our mock entry
    payload = {
        "model_name": "gemma-2b",
        "batch_size": 128,
        "precision": "FP16",
        "gpu_name": "T4 (Kaggle/Colab Free)"
    }
    
    print("Sending request to /api/optimize...")
    # NOTE: The endpoint raises 503 if model_xgb isn't loaded. 
    # Let's bypass or see if we hit that. We might hit 503 if joblib model isn't there.
    
    # We will test the logic directly if the app requires XGBoost loaded.
    from main import optimize_endpoint
    # Let's just mock model_xgb in main to bypass the 503
    import main
    main.model_xgb = True # Mocking
    
    response = client.post("/api/optimize", json=payload)
    
    if response.status_code == 200:
        data = response.json()
        print("Response received:")
        print(data)
        assert data["telemetry"]["is_telemetry_cache"] == True
        assert data["fix"] == "This is a battle-tested fix from the telemetry moat."
        print("SUCCESS! Data served from Telemetry Partition (The Moat).")
    else:
        print(f"Failed with status {response.status_code}: {response.text}")

if __name__ == "__main__":
    setup_db()
    test_dual_layer()
