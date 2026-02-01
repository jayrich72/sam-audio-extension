#!/bin/bash
# SAM Audio Server Installation Script
# Run this to set up the Python server

set -e  # Exit on error

echo "=========================================="
echo "SAM Audio Server - Installation"
echo "=========================================="

# Check Python version
echo ""
echo "Checking Python version..."
python_version=$(python3 --version 2>&1 | awk '{print $2}')
echo "Found Python $python_version"

# Navigate to server directory
cd sam-audio-server

# Install requirements
echo ""
echo "Installing Python dependencies..."
pip3 install -r requirements.txt

# Install SAM Audio
echo ""
echo "Installing SAM Audio from GitHub..."
pip3 install git+https://github.com/facebookresearch/sam-audio.git

# Setup HuggingFace authentication
echo ""
echo "=========================================="
echo "Hugging Face Authentication Setup"
echo "=========================================="
echo ""
echo "SAM Audio downloads model weights from Hugging Face."
echo "You need a read-only access token from:"
echo "https://huggingface.co/settings/tokens"
echo ""
read -p "Do you have your HuggingFace token ready? (y/n): " -n 1 -r
echo

if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo ""
    read -p "Paste your HuggingFace token: " hf_token

    # Create .env file
    cat > .env << EOF
# SAM Audio Server - Hugging Face Authentication
# Your read-only personal access token from https://huggingface.co/settings/tokens

HF_TOKEN=$hf_token
EOF

    echo ""
    echo "✓ Token saved to .env file"
else
    echo ""
    echo "⚠ Skipping token setup."
    echo "  You can add it later by editing sam-audio-server/.env"
    echo "  Copy from .env.example and add your token"
fi

# Run setup check
echo ""
echo "Verifying installation..."
python3 check_setup.py

echo ""
echo "=========================================="
echo "✓ Installation complete!"
echo ""
echo "Start the server with:"
echo "  cd sam-audio-server"
echo "  ./start_server.sh"
echo "=========================================="
