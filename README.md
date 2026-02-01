# SAM Audio Premiere Pro Extension

Audio isolation plugin for Adobe Premiere Pro using Meta's SAM Audio model. Isolate speech, instruments, or any sound from your timeline audio with text prompts.

## System Requirements

- macOS with M1/M2/M3 chip (32GB+ RAM recommended)
- Adobe Premiere Pro 2020 or newer
- Python 3.11 or higher

## Project Structure

```
SAM MVP/
├── sam-audio-server/          # Python FastAPI server
│   ├── server.py
│   ├── sam_processor.py
│   ├── config.py
│   ├── requirements.txt
│   └── README.md
│
└── SAMAudioExtension/         # Premiere Pro CEP extension
    ├── CSXS/manifest.xml
    ├── client/               # UI layer
    └── host/                 # ExtendScript layer
```

## Installation

### Part 1: Python Server Setup

**Quick Install (Recommended):**
```bash
./install_server.sh
```
This script will prompt you for your HuggingFace token and set everything up.

**Manual Install:**

1. **Navigate to server directory:**
   ```bash
   cd sam-audio-server
   ```

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Install SAM Audio from GitHub:**
   ```bash
   pip install git+https://github.com/facebookresearch/sam-audio.git
   ```

4. **Set up HuggingFace token:**
   ```bash
   nano .env
   # Add: HF_TOKEN=hf_your_token_here
   ```
   Get your token from: https://huggingface.co/settings/tokens

5. **Verify installation:**
   ```bash
   python check_setup.py
   ```

### Part 2: CEP Extension Setup

1. **Download json2.js library:**
   ```bash
   cd ../SAMAudioExtension/host
   curl -o json2.js https://raw.githubusercontent.com/douglascrockford/JSON-js/master/json2.js
   ```

2. **Enable CEP debug mode:**

   Create/edit the debug configuration file:

   **macOS:**
   ```bash
   mkdir -p ~/Library/Preferences/com.adobe.CSXS.11
   echo "PlayerDebugMode=1" > ~/Library/Preferences/com.adobe.CSXS.11/PlayerDebugMode
   ```

3. **Install the extension:**

   Create a symlink to the extension folder:
   ```bash
   ln -s "$(pwd)/../SAMAudioExtension" ~/Library/Application\ Support/Adobe/CEP/extensions/SAMAudioExtension
   ```

   Or manually copy the folder to:
   ```
   ~/Library/Application Support/Adobe/CEP/extensions/
   ```

## Usage

### Step 1: Start the Python Server

```bash
cd sam-audio-server
./start_server.sh
```

This loads your HuggingFace token from `.env` and starts the server.

Wait for confirmation:
```
✓ HuggingFace token loaded from environment
Starting SAM Audio Server...
============================================================
SAM Audio Server Ready
  Model: facebook/sam-audio-base
  Device: mps
  URL: http://127.0.0.1:8888
============================================================
```

### Step 2: Open Premiere Pro

1. Launch Adobe Premiere Pro
2. Go to **Window → Extensions → SAM Audio Isolation**
3. The panel should appear with a green "Connected" status

### Step 3: Process Audio

1. Select an audio clip in your timeline
2. In the SAM Audio panel, enter a prompt (e.g., "speech", "guitar")
3. Click **Process Audio**
4. Wait for processing to complete
5. Preview the isolated and residual audio
6. Check which tracks to import
7. Click **Import to Timeline**

The processed audio tracks will appear below your original clip.

## Example Prompts

- `speech` or `voice` - Isolate human voice
- `guitar` - Isolate guitar
- `drums` - Isolate drums
- `piano` - Isolate piano
- `background music` - Isolate background music
- `applause` - Isolate clapping
- `footsteps` - Isolate footsteps

**Tip:** Use lowercase, simple descriptions for best results.

## Workflow

```
Timeline Clip → Export → Python Server → SAM Audio Processing →
Import Results → New Tracks (Isolated + Residual)
```

## Troubleshooting

### Server won't start
- Check Python version: `python --version` (must be 3.11+)
- Verify dependencies: `python check_setup.py`
- Check if port 8888 is available

### Extension not visible in Premiere
- Verify debug mode is enabled
- Check extension is in CEP extensions folder
- Restart Premiere Pro
- Check logs: `~/Library/Logs/CSXS/`

### "Server Disconnected" in panel
- Ensure Python server is running
- Check server URL in `client/main.js` (should be `localhost:8888`)
- Test server: `curl http://localhost:8888/health`

### Processing fails
- Ensure audio clip is selected
- Check file format is supported
- Review server console for error messages
- Check available RAM (processing requires ~8-10GB)

### Import fails
- Ensure sequence is active
- Verify output files exist in temp directory
- Check Premiere project has write permissions

## Development

### Testing the Server
```bash
cd sam-audio-server
python test_server.py
```

### Debugging the Extension
1. In Premiere, with extension open
2. Right-click in panel → **Inspect**
3. Chrome DevTools will open
4. Check Console for JavaScript errors

### Modifying the Extension
- UI: Edit `client/index.html` and `client/style.css`
- Logic: Edit `client/main.js`
- Premiere API: Edit `host/index.jsx`
- Reload: Close and reopen panel in Premiere

## Architecture

**Python Server:**
- FastAPI HTTP server on localhost:8888
- SAM Audio model loaded in memory
- MPS (Metal) acceleration for M1 Macs
- Endpoints: `/health`, `/isolate`

**CEP Extension:**
- Chromium-based panel in Premiere
- JavaScript communicates with Python server via HTTP
- ExtendScript accesses Premiere Pro API
- Round-trip workflow: Export → Process → Import

## File Formats

- **Input:** Any format Premiere supports
- **Processing:** 48kHz WAV (auto-converted)
- **Output:** 48kHz WAV files

## Performance

With M1 Mac and Base model:
- ~5-10 seconds for 30-second clip
- ~15-20 seconds for 2-minute clip
- Processing time scales linearly

## Credits

- SAM Audio: Meta Research (https://github.com/facebookresearch/sam-audio)
- CEP Framework: Adobe

## License

Personal/educational use. Respect SAM Audio and Adobe licensing terms.
