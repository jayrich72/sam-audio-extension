#!/bin/bash
# Hugging Face Authentication Setup
# Run this once to authenticate with Hugging Face

echo "=========================================="
echo "Hugging Face Authentication Setup"
echo "=========================================="

# Check if huggingface_hub is installed
if ! python3 -c "import huggingface_hub" 2>/dev/null; then
    echo ""
    echo "Installing huggingface_hub..."
    pip3 install huggingface_hub
fi

echo ""
echo "To authenticate with Hugging Face:"
echo "1. Go to https://huggingface.co/settings/tokens"
echo "2. Create a new token (read access is sufficient)"
echo "3. Copy the token"
echo ""
read -p "Press Enter to continue..."

echo ""
echo "Running Hugging Face login..."
huggingface-cli login

echo ""
echo "=========================================="
echo "✓ Authentication complete!"
echo ""
echo "Your token is saved to: ~/.cache/huggingface/token"
echo "All SAM Audio model downloads will use this token automatically."
echo "=========================================="
