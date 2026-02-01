"""
SAM Audio Processor - Handles audio isolation using Meta's SAM Audio model
"""
import torch
import torchaudio
from pathlib import Path
from typing import Tuple, Optional
import time
import logging
import os

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class SAMAudioProcessor:
    """Wrapper for SAM Audio model with simplified interface"""

    def __init__(self, model_name: str, device: str = "mps"):
        """
        Initialize SAM Audio processor

        Args:
            model_name: HuggingFace model identifier
            device: Device to run on ('mps', 'cuda', or 'cpu')
        """
        self.model_name = model_name
        self.device = device
        self.model = None
        self.processor = None

        logger.info(f"Initializing SAM Audio Processor with model: {model_name}")
        logger.info(f"Target device: {device}")

    def load_model(self):
        """Load SAM Audio model and processor"""
        try:
            # Check for HuggingFace token in environment
            hf_token = os.getenv('HF_TOKEN') or os.getenv('HUGGING_FACE_HUB_TOKEN')

            if hf_token:
                logger.info("Using HuggingFace token from environment variable")
                # Login programmatically
                from huggingface_hub import login
                login(token=hf_token)
            else:
                logger.info("No HF_TOKEN found, using cached credentials if available")

            # Import SAM Audio components
            # Note: This will work once sam-audio is installed from GitHub
            from sam_audio import SAMAudio, SAMAudioProcessor as SAMProcessor

            logger.info("Loading SAM Audio model...")
            start_time = time.time()

            # Load model (will use HF token if authenticated)
            self.model = SAMAudio.from_pretrained(self.model_name)
            self.processor = SAMProcessor.from_pretrained(self.model_name)

            # Move to device
            if self.device == "mps" and torch.backends.mps.is_available():
                self.model = self.model.to("mps")
                logger.info("Model loaded on MPS (Metal) device")
            elif self.device == "cuda" and torch.cuda.is_available():
                self.model = self.model.to("cuda")
                logger.info("Model loaded on CUDA device")
            else:
                self.model = self.model.to("cpu")
                logger.info("Model loaded on CPU device")

            load_time = time.time() - start_time
            logger.info(f"Model loaded successfully in {load_time:.2f} seconds")

            return True

        except ImportError as e:
            logger.error(f"SAM Audio not found. Please install from GitHub: {e}")
            logger.error("Run: pip install git+https://github.com/facebookresearch/sam-audio.git")
            return False
        except Exception as e:
            logger.error(f"Error loading model: {e}")
            return False

    def process_audio(
        self,
        audio_path: str,
        prompt: str,
        output_dir: str
    ) -> Tuple[Optional[str], Optional[str], float]:
        """
        Process audio file to isolate sound based on text prompt

        Args:
            audio_path: Path to input audio file
            prompt: Text description of sound to isolate (e.g., "speech", "guitar")
            output_dir: Directory to save output files

        Returns:
            Tuple of (target_path, residual_path, processing_time)
        """
        if self.model is None:
            logger.error("Model not loaded. Call load_model() first.")
            return None, None, 0.0

        try:
            start_time = time.time()
            logger.info(f"Processing: {audio_path}")
            logger.info(f"Prompt: '{prompt}'")

            # Load audio
            waveform, sample_rate = torchaudio.load(audio_path)
            logger.info(f"Loaded audio: {waveform.shape}, SR: {sample_rate}")

            # Resample if necessary
            if sample_rate != 48000:
                resampler = torchaudio.transforms.Resample(sample_rate, 48000)
                waveform = resampler(waveform)
                sample_rate = 48000
                logger.info("Resampled to 48kHz")

            # Convert to mono if stereo
            if waveform.shape[0] > 1:
                waveform = torch.mean(waveform, dim=0, keepdim=True)
                logger.info("Converted to mono")

            # Move to device
            if self.device == "mps" and torch.backends.mps.is_available():
                waveform = waveform.to("mps")
            elif self.device == "cuda" and torch.cuda.is_available():
                waveform = waveform.to("cuda")

            # Process with SAM Audio
            logger.info("Running SAM Audio separation...")

            # Prepare inputs
            inputs = self.processor(
                audios=waveform,
                text=[prompt.lower()],  # SAM Audio prefers lowercase
                return_tensors="pt",
                sampling_rate=sample_rate
            )

            # Move inputs to device
            if self.device == "mps" and torch.backends.mps.is_available():
                inputs = {k: v.to("mps") if isinstance(v, torch.Tensor) else v
                         for k, v in inputs.items()}
            elif self.device == "cuda" and torch.cuda.is_available():
                inputs = {k: v.to("cuda") if isinstance(v, torch.Tensor) else v
                         for k, v in inputs.items()}

            # Run separation
            with torch.no_grad():
                outputs = self.model.separate(**inputs)

            # Extract target and residual
            target_audio = outputs.target_audio[0].cpu()  # Isolated sound
            residual_audio = outputs.residual_audio[0].cpu()  # Everything else

            logger.info("Separation complete, saving outputs...")

            # Create output directory
            output_path = Path(output_dir)
            output_path.mkdir(parents=True, exist_ok=True)

            # Generate output filenames
            input_name = Path(audio_path).stem
            target_path = output_path / f"{input_name}_SAM_Isolated.wav"
            residual_path = output_path / f"{input_name}_SAM_Residual.wav"

            # Save outputs
            torchaudio.save(
                str(target_path),
                target_audio,
                sample_rate,
                format="wav"
            )

            torchaudio.save(
                str(residual_path),
                residual_audio,
                sample_rate,
                format="wav"
            )

            processing_time = time.time() - start_time
            logger.info(f"Processing complete in {processing_time:.2f} seconds")
            logger.info(f"Target saved: {target_path}")
            logger.info(f"Residual saved: {residual_path}")

            return str(target_path), str(residual_path), processing_time

        except Exception as e:
            logger.error(f"Error processing audio: {e}", exc_info=True)
            return None, None, 0.0

    def is_ready(self) -> bool:
        """Check if model is loaded and ready"""
        return self.model is not None
