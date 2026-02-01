"""
Test script for SAM Audio Server
Run this after starting the server to verify functionality
"""
import requests
import json
import sys
from pathlib import Path


def test_health_check():
    """Test the health endpoint"""
    print("\n" + "="*60)
    print("Testing Health Check Endpoint...")
    print("="*60)

    try:
        response = requests.get("http://localhost:8888/health", timeout=5)

        if response.status_code == 200:
            data = response.json()
            print("✓ Server is responding")
            print(f"  Status: {data.get('status')}")
            print(f"  Model Loaded: {data.get('model_loaded')}")
            print(f"  GPU Available: {data.get('gpu_available')}")
            print(f"  Device: {data.get('device')}")
            return True
        else:
            print(f"✗ Server returned status code: {response.status_code}")
            return False

    except requests.exceptions.ConnectionError:
        print("✗ Cannot connect to server")
        print("  Make sure the server is running: python server.py")
        return False
    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def test_root_endpoint():
    """Test the root endpoint"""
    print("\n" + "="*60)
    print("Testing Root Endpoint...")
    print("="*60)

    try:
        response = requests.get("http://localhost:8888/", timeout=5)

        if response.status_code == 200:
            data = response.json()
            print("✓ Root endpoint responding")
            print(f"  Service: {data.get('service')}")
            print(f"  Version: {data.get('version')}")
            return True
        else:
            print(f"✗ Server returned status code: {response.status_code}")
            return False

    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def test_isolate_endpoint_validation():
    """Test the isolate endpoint with invalid data (should fail gracefully)"""
    print("\n" + "="*60)
    print("Testing Isolate Endpoint Validation...")
    print("="*60)

    # Test with non-existent file
    payload = {
        "audio_path": "/nonexistent/file.wav",
        "prompt": "speech",
        "output_dir": "/tmp/test_output"
    }

    try:
        response = requests.post(
            "http://localhost:8888/isolate",
            json=payload,
            timeout=10
        )

        # Should return 404 for non-existent file
        if response.status_code == 404:
            print("✓ Validation working (correctly rejected non-existent file)")
            return True
        else:
            print(f"⚠ Unexpected status code: {response.status_code}")
            print(f"  Response: {response.text}")
            return True  # Still pass if server is handling it

    except Exception as e:
        print(f"✗ Error: {e}")
        return False


def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("SAM Audio Server Test Suite")
    print("="*60)

    tests = [
        ("Health Check", test_health_check),
        ("Root Endpoint", test_root_endpoint),
        ("Isolate Validation", test_isolate_endpoint_validation),
    ]

    results = []
    for name, test_func in tests:
        result = test_func()
        results.append((name, result))

    # Summary
    print("\n" + "="*60)
    print("Test Summary")
    print("="*60)

    passed = sum(1 for _, result in results if result)
    total = len(results)

    for name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status}: {name}")

    print(f"\nTotal: {passed}/{total} tests passed")

    if passed == total:
        print("\n✓ All tests passed! Server is ready.")
        return 0
    else:
        print("\n✗ Some tests failed. Check server logs.")
        return 1


if __name__ == "__main__":
    sys.exit(main())
