#!/usr/bin/env python3
"""
Setup verification script for SAM Audio Server
Run this before starting the server to check dependencies
"""
import sys
import importlib.util


def check_python_version():
    """Check Python version is 3.11+"""
    print("\nChecking Python version...")
    version = sys.version_info
    if version.major >= 3 and version.minor >= 11:
        print(f"  ✓ Python {version.major}.{version.minor}.{version.micro}")
        return True
    else:
        print(f"  ✗ Python {version.major}.{version.minor}.{version.micro}")
        print(f"  ✗ Python 3.11 or higher required")
        return False


def check_package(package_name, import_name=None):
    """Check if a package is installed"""
    if import_name is None:
        import_name = package_name

    spec = importlib.util.find_spec(import_name)
    if spec is not None:
        print(f"  ✓ {package_name}")
        return True
    else:
        print(f"  ✗ {package_name} (not installed)")
        return False


def check_dependencies():
    """Check all required dependencies"""
    print("\nChecking required packages...")

    packages = [
        ("fastapi", "fastapi"),
        ("uvicorn", "uvicorn"),
        ("pydantic", "pydantic"),
        ("torch", "torch"),
        ("torchaudio", "torchaudio"),
        ("transformers", "transformers"),
        ("numpy", "numpy"),
        ("scipy", "scipy"),
    ]

    results = [check_package(name, import_name) for name, import_name in packages]
    return all(results)


def check_torch_mps():
    """Check if PyTorch MPS is available"""
    print("\nChecking GPU availability...")
    try:
        import torch
        if torch.backends.mps.is_available():
            print("  ✓ MPS (Metal Performance Shaders) available")
            return True
        elif torch.cuda.is_available():
            print("  ✓ CUDA available")
            return True
        else:
            print("  ⚠ No GPU detected, will use CPU (slower)")
            return True  # Still pass, just slower
    except ImportError:
        print("  ✗ Cannot check (torch not installed)")
        return False


def check_sam_audio():
    """Check if SAM Audio is installed"""
    print("\nChecking SAM Audio installation...")
    try:
        import sam_audio
        print("  ✓ sam-audio package found")
        return True
    except ImportError:
        print("  ✗ sam-audio not installed")
        print("\n  Install with:")
        print("  pip install git+https://github.com/facebookresearch/sam-audio.git")
        return False


def main():
    """Run all checks"""
    print("="*60)
    print("SAM Audio Server - Setup Verification")
    print("="*60)

    checks = [
        check_python_version(),
        check_dependencies(),
        check_torch_mps(),
        check_sam_audio(),
    ]

    print("\n" + "="*60)
    if all(checks):
        print("✓ All checks passed! Ready to start server.")
        print("\nRun: python server.py")
        print("="*60)
        return 0
    else:
        print("✗ Some checks failed. Install missing dependencies.")
        print("\nInstall all dependencies:")
        print("  pip install -r requirements.txt")
        print("  pip install git+https://github.com/facebookresearch/sam-audio.git")
        print("="*60)
        return 1


if __name__ == "__main__":
    sys.exit(main())
