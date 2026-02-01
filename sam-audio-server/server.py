"""
SAM Audio FastAPI Server
Provides HTTP endpoints for audio isolation using Meta's SAM Audio model
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import Optional
import uvicorn
import torch
import logging
from pathlib import Path

from sam_processor import SAMAudioProcessor
import config

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Initialize FastAPI app
app = FastAPI(
    title="SAM Audio Server",
    description="Audio isolation service using Meta's SAM Audio model",
    version="1.0.0"
)

# Add CORS middleware to allow requests from Premiere extension
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict to specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global processor instance
processor: Optional[SAMAudioProcessor] = None


# Request/Response models
class IsolateRequest(BaseModel):
    """Request model for audio isolation"""
    audio_path: str = Field(..., description="Absolute path to input audio file")
    prompt: str = Field(..., description="Text description of sound to isolate")
    output_dir: str = Field(..., description="Directory to save output files")

    class Config:
        json_schema_extra = {
            "example": {
                "audio_path": "/path/to/audio.wav",
                "prompt": "speech",
                "output_dir": "/path/to/output"
            }
        }


class IsolateResponse(BaseModel):
    """Response model for audio isolation"""
    status: str
    target_path: Optional[str] = None
    residual_path: Optional[str] = None
    processing_time: Optional[float] = None
    error: Optional[str] = None


class HealthResponse(BaseModel):
    """Response model for health check"""
    status: str
    model_loaded: bool
    gpu_available: bool
    device: str


@app.on_event("startup")
async def startup_event():
    """Initialize SAM Audio model on server startup"""
    global processor

    logger.info("=" * 60)
    logger.info("SAM Audio Server Starting...")
    logger.info("=" * 60)

    # Check device availability
    if torch.backends.mps.is_available():
        device = "mps"
        logger.info("✓ MPS (Metal) device available")
    elif torch.cuda.is_available():
        device = "cuda"
        logger.info("✓ CUDA device available")
    else:
        device = "cpu"
        logger.info("⚠ No GPU available, using CPU")

    # Initialize processor
    processor = SAMAudioProcessor(
        model_name=config.MODEL_NAME,
        device=device
    )

    # Load model
    success = processor.load_model()

    if success:
        logger.info("=" * 60)
        logger.info("✓ SAM Audio Server Ready")
        logger.info(f"  Model: {config.MODEL_NAME}")
        logger.info(f"  Device: {device}")
        logger.info(f"  URL: http://{config.HOST}:{config.PORT}")
        logger.info("=" * 60)
    else:
        logger.error("=" * 60)
        logger.error("✗ Failed to load SAM Audio model")
        logger.error("  Please ensure sam-audio is installed:")
        logger.error("  pip install git+https://github.com/facebookresearch/sam-audio.git")
        logger.error("=" * 60)


@app.get("/", response_model=dict)
async def root():
    """Root endpoint - basic info"""
    return {
        "service": "SAM Audio Server",
        "version": "1.0.0",
        "status": "running",
        "endpoints": {
            "health": "/health",
            "isolate": "/isolate (POST)"
        }
    }


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """
    Health check endpoint
    Returns server status and GPU availability
    """
    global processor

    # Determine device info
    gpu_available = torch.backends.mps.is_available() or torch.cuda.is_available()

    if torch.backends.mps.is_available():
        device = "mps"
    elif torch.cuda.is_available():
        device = "cuda"
    else:
        device = "cpu"

    model_loaded = processor is not None and processor.is_ready()

    return HealthResponse(
        status="ready" if model_loaded else "not_ready",
        model_loaded=model_loaded,
        gpu_available=gpu_available,
        device=device
    )


@app.post("/isolate", response_model=IsolateResponse)
async def isolate_audio(request: IsolateRequest):
    """
    Isolate audio based on text prompt

    Returns both target (isolated) and residual (everything else) audio files
    """
    global processor

    # Validate processor is loaded
    if processor is None or not processor.is_ready():
        raise HTTPException(
            status_code=503,
            detail="Model not loaded. Server may still be initializing."
        )

    # Validate input file exists
    audio_path = Path(request.audio_path)
    if not audio_path.exists():
        raise HTTPException(
            status_code=404,
            detail=f"Audio file not found: {request.audio_path}"
        )

    # Validate output directory
    output_dir = Path(request.output_dir)
    try:
        output_dir.mkdir(parents=True, exist_ok=True)
    except Exception as e:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot create output directory: {e}"
        )

    # Process audio
    logger.info(f"Received isolation request: {request.prompt} from {audio_path.name}")

    try:
        target_path, residual_path, processing_time = processor.process_audio(
            audio_path=str(audio_path),
            prompt=request.prompt,
            output_dir=str(output_dir)
        )

        if target_path is None or residual_path is None:
            return IsolateResponse(
                status="error",
                error="Audio processing failed. Check server logs for details."
            )

        return IsolateResponse(
            status="success",
            target_path=target_path,
            residual_path=residual_path,
            processing_time=round(processing_time, 2)
        )

    except Exception as e:
        logger.error(f"Error processing audio: {e}", exc_info=True)
        raise HTTPException(
            status_code=500,
            detail=f"Audio processing error: {str(e)}"
        )


def main():
    """Start the server"""
    uvicorn.run(
        app,
        host=config.HOST,
        port=config.PORT,
        log_level="info"
    )


if __name__ == "__main__":
    main()
