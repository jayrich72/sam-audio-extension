#!/bin/bash
# Validation script to check installation status

echo "=========================================="
echo "SAM Audio Installation Validator"
echo "=========================================="

errors=0

# Check Python server files
echo ""
echo "Checking Python server..."
if [ -f "sam-audio-server/server.py" ]; then
    echo "  ✓ server.py found"
else
    echo "  ✗ server.py missing"
    ((errors++))
fi

if [ -f "sam-audio-server/requirements.txt" ]; then
    echo "  ✓ requirements.txt found"
else
    echo "  ✗ requirements.txt missing"
    ((errors++))
fi

# Check extension files
echo ""
echo "Checking CEP extension..."
if [ -f "SAMAudioExtension/CSXS/manifest.xml" ]; then
    echo "  ✓ manifest.xml found"
else
    echo "  ✗ manifest.xml missing"
    ((errors++))
fi

if [ -f "SAMAudioExtension/client/index.html" ]; then
    echo "  ✓ index.html found"
else
    echo "  ✗ index.html missing"
    ((errors++))
fi

if [ -f "SAMAudioExtension/host/index.jsx" ]; then
    echo "  ✓ index.jsx found"
else
    echo "  ✗ index.jsx missing"
    ((errors++))
fi

if [ -f "SAMAudioExtension/host/json2.js" ]; then
    # Check if it's just the placeholder
    if grep -q "Download from:" "SAMAudioExtension/host/json2.js"; then
        echo "  ⚠ json2.js is placeholder - run install_extension.sh"
    else
        echo "  ✓ json2.js downloaded"
    fi
else
    echo "  ✗ json2.js missing - run install_extension.sh"
fi

# Check CEP installation
echo ""
echo "Checking CEP installation..."
if [ -L ~/Library/Application\ Support/Adobe/CEP/extensions/SAMAudioExtension ] || \
   [ -d ~/Library/Application\ Support/Adobe/CEP/extensions/SAMAudioExtension ]; then
    echo "  ✓ Extension installed in CEP folder"
else
    echo "  ⚠ Extension not installed - run install_extension.sh"
fi

# Check debug mode
echo ""
echo "Checking CEP debug mode..."
if [ -f ~/Library/Preferences/com.adobe.CSXS.11/PlayerDebugMode ]; then
    echo "  ✓ Debug mode enabled"
else
    echo "  ⚠ Debug mode not enabled - run install_extension.sh"
fi

# Check Python
echo ""
echo "Checking Python environment..."
if command -v python3 &> /dev/null; then
    py_version=$(python3 --version | awk '{print $2}')
    echo "  ✓ Python $py_version found"
else
    echo "  ✗ Python 3 not found"
    ((errors++))
fi

# Summary
echo ""
echo "=========================================="
if [ $errors -eq 0 ]; then
    echo "✓ Validation passed!"
    echo ""
    echo "Next steps:"
    echo "1. Start server: cd sam-audio-server && python server.py"
    echo "2. Open Premiere Pro"
    echo "3. Window → Extensions → SAM Audio Isolation"
else
    echo "✗ Found $errors errors"
    echo ""
    echo "Run installation scripts:"
    echo "  ./install_server.sh"
    echo "  ./install_extension.sh"
fi
echo "=========================================="
