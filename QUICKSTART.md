# Quick Start Guide

Get up and running with SAM Audio in 5 minutes.

## Prerequisites

- macOS with M1/M2/M3 chip (32GB+ RAM)
- Adobe Premiere Pro installed
- Python 3.11+ installed
- HuggingFace account & read-only token (https://huggingface.co/settings/tokens)

## Installation (One-Time Setup)

### 1. Install Python Server

```bash
./install_server.sh
```

**You'll be prompted for your HuggingFace token** - have it ready!

This will:
- Install Python dependencies
- Download SAM Audio from GitHub
- Set up HuggingFace authentication (.env file)
- Verify setup

### 2. Install Premiere Extension

```bash
./install_extension.sh
```

This will:
- Download required libraries
- Enable CEP debug mode
- Install extension to Premiere

### 3. Restart Premiere Pro

Close and reopen Premiere Pro if it was running.

## Daily Usage

### Every Session:

**1. Start the Python server** (in Terminal):
```bash
cd sam-audio-server
./start_server.sh
```

This loads your HuggingFace token from `.env` and starts the server.
Leave this running while using Premiere.

**2. Open extension in Premiere:**
- Window → Extensions → SAM Audio Isolation

### Processing Audio:

1. **Select** an audio clip in timeline
2. **Enter prompt** (e.g., "speech", "guitar")
3. **Click "Process Audio"**
4. **Preview** results
5. **Select** which tracks to import
6. **Click "Import to Timeline"**

Done! The isolated/residual audio appears on new tracks.

## Common Prompts

| Prompt | Result |
|--------|--------|
| `speech` | Isolates human voice |
| `guitar` | Isolates guitar sounds |
| `drums` | Isolates percussion |
| `background music` | Isolates music |
| `applause` | Isolates clapping |

## Troubleshooting

**Panel shows "Disconnected"?**
→ Start the Python server

**No clip selected error?**
→ Click on an audio clip in timeline first

**Processing fails?**
→ Check server terminal for errors

**Extension not in Window menu?**
→ Run `install_extension.sh` again and restart Premiere

## Tips

- Use simple, lowercase prompts
- Processing takes ~5-10 seconds for 30-second clips
- You can process multiple clips in sequence
- Keep the Python server running while working

## Need Help?

See the full README.md for detailed documentation.
