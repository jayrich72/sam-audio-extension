#!/bin/bash
# SAM Audio Extension Installation Script
# Run this to install the Premiere Pro extension

set -e

echo "=========================================="
echo "SAM Audio Extension - Installation"
echo "=========================================="

# Download json2.js
echo ""
echo "Downloading json2.js library..."
cd SAMAudioExtension/host
curl -o json2.js https://raw.githubusercontent.com/douglascrockford/JSON-js/master/json2.js
echo "✓ json2.js downloaded"

cd ../..

# Enable CEP debug mode
echo ""
echo "Enabling CEP debug mode..."
mkdir -p ~/Library/Preferences/com.adobe.CSXS.11
echo "PlayerDebugMode=1" > ~/Library/Preferences/com.adobe.CSXS.11/PlayerDebugMode
echo "✓ Debug mode enabled"

# Create CEP extensions directory if it doesn't exist
echo ""
echo "Setting up CEP extensions directory..."
mkdir -p ~/Library/Application\ Support/Adobe/CEP/extensions

# Get absolute path
EXTENSION_PATH="$(pwd)/SAMAudioExtension"
INSTALL_PATH=~/Library/Application\ Support/Adobe/CEP/extensions/SAMAudioExtension

# Remove existing symlink/folder if present
if [ -L "$INSTALL_PATH" ] || [ -d "$INSTALL_PATH" ]; then
    echo "Removing existing installation..."
    rm -rf "$INSTALL_PATH"
fi

# Create symlink
echo "Creating symlink..."
ln -s "$EXTENSION_PATH" "$INSTALL_PATH"

echo ""
echo "=========================================="
echo "✓ Extension installed!"
echo ""
echo "Next steps:"
echo "1. Restart Premiere Pro if it's running"
echo "2. Go to Window → Extensions → SAM Audio Isolation"
echo "=========================================="
