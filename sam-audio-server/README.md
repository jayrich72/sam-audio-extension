# SAM Audio Server

FastAPI server for audio isolation using Meta's SAM Audio model.

## Prerequisites

- macOS with M1/M2/M3 chip (or Intel Mac with compatible GPU)
- Python 3.11 or higher
- 32GB RAM recommended

## Installation

### 1. Install Python Dependencies

```bash
cd sam-audio-server
pip install -r requirements.txt
```

### 2. Install SAM Audio from GitHub

```bash
# Install directly from Meta's repository
pip install git+https://github.com/facebookresearch/sam-audio.git
```

**Note:** If you need Hugging Face authentication, run:
```bash
pip install huggingface_hub
huggingface-cli login
```

### 3. Install PyTorch with MPS Support (M1 Macs)

If not already installed:
```bash
pip install torch torchvision torchaudio
```

Verify MPS is available:
```bash
python -c "import torch; print('MPS available:', torch.backends.mps.is_available())"
```

## Usage

### Start the Server

```bash
python server.py
```

You should see:
```
============================================================
SAM Audio Server Ready
  Model: facebook/sam-audio-base
  Device: mps
  URL: http://127.0.0.1:8888
============================================================
```

### Test the Server

In another terminal:
```bash
# Health check
curl http://localhost:8888/health

# Expected response:
# {
#   "status": "ready",
#   "model_loaded": true,
#   "gpu_available": true,
#   "device": "mps"
# }
```

## API Endpoints

### GET /health

Check server status and model readiness.

**Response:**
```json
{
  "status": "ready",
  "model_loaded": true,
  "gpu_available": true,
  "device": "mps"
}
```

### POST /isolate

Isolate audio based on text prompt.

**Request:**
```json
{
  "audio_path": "/path/to/audio.wav",
  "prompt": "speech",
  "output_dir": "/path/to/output/"
}
```

**Response:**
```json
{
  "status": "success",
  "target_path": "/path/to/output/audio_SAM_Isolated.wav",
  "residual_path": "/path/to/output/audio_SAM_Residual.wav",
  "processing_time": 3.45
}
```

## Example Prompts

- `speech` - Isolate human voice
- `guitar` - Isolate guitar sounds
- `drums` - Isolate drum sounds
- `background music` - Isolate background music
- `applause` - Isolate clapping sounds
- `footsteps` - Isolate footstep sounds

**Tip:** Use lowercase, simple noun/verb phrases for best results.

## Troubleshooting

### Model Loading Fails

If you see "Failed to load SAM Audio model":

1. Ensure sam-audio is installed:
   ```bash
   pip install git+https://github.com/facebookresearch/sam-audio.git
   ```

2. Check Hugging Face authentication:
   ```bash
   huggingface-cli login
   ```

### MPS Not Available

If MPS is not detected on M1 Mac:
```bash
# Reinstall PyTorch with MPS support
pip uninstall torch torchvision torchaudio
pip install --pre torch torchvision torchaudio --extra-index-url https://download.pytorch.org/whl/nightly/cpu
```

### Memory Issues

If you encounter out-of-memory errors:
- Close other applications
- Ensure you have at least 32GB RAM
- Consider using the small model instead of base (edit `config.py`)

## Configuration

Edit `config.py` to customize:
- `PORT`: Server port (default: 8888)
- `MODEL_NAME`: Model variant (default: facebook/sam-audio-base)
- `DEVICE`: Processing device (default: mps)

## Stopping the Server

Press `Ctrl+C` in the terminal running the server.
