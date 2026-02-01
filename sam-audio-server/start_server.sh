#!/bin/bash
# SAM Audio Server Startup Script
# Handles environment variables and starts the server

# Load .env file if it exists
if [ -f .env ]; then
    echo "Loading environment variables from .env..."
    export $(grep -v '^#' .env | xargs)
fi

# Check if HF_TOKEN is set
if [ -n "$HF_TOKEN" ]; then
    echo "✓ HuggingFace token loaded from environment"
elif [ -f ~/.cache/huggingface/token ]; then
    echo "✓ Using cached HuggingFace credentials"
else
    echo "⚠ No HuggingFace authentication found"
    echo "  If model download fails, run: ./setup_huggingface.sh"
fi

echo ""
echo "Starting SAM Audio Server..."
python3 server.py
