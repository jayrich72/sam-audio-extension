"""
Configuration settings for SAM Audio Server
"""
import os
from pathlib import Path

# Server settings
HOST = "127.0.0.1"
PORT = 8888

# Model settings
MODEL_NAME = "facebook/sam-audio-base"  # Using base model as decided
DEVICE = "mps"  # Metal Performance Shaders for M1 Macs
FALLBACK_DEVICE = "cpu"  # Fallback if MPS unavailable

# Audio processing settings
SAMPLE_RATE = 48000  # Standard for Premiere Pro
AUDIO_FORMAT = "wav"

# Temp directory for processing
TEMP_DIR = Path(os.path.expanduser("~")) / ".sam_audio_temp"
TEMP_DIR.mkdir(exist_ok=True)

# Request timeout (seconds)
REQUEST_TIMEOUT = 300  # 5 minutes for large files
