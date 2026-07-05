from sqlalchemy import Column, Integer, String, Float, DateTime
from database import Base
import datetime

class OptimizationLog(Base):
    __tablename__ = "optimization_logs"

    id = Column(Integer, primary_key=True, index=True)
    
    # Inputs
    model_name = Column(String, index=True)
    batch_size = Column(Integer)
    precision = Column(String)
    gpu_name = Column(String, index=True)
    
    # Predictions
    predicted_bottleneck = Column(String)
    confidence = Column(Float)
    generated_fix = Column(String)
    
    # Telemetry
    telemetry_vram_gb = Column(Float)
    telemetry_bandwidth = Column(Float)
    telemetry_peak_vram_gb = Column(Float)
    telemetry_step_time_ms = Column(Float)
    
    # Metadata & Feedback
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    user_feedback = Column(String, nullable=True) # e.g., "thumbs_up", "thumbs_down", or corrected string
