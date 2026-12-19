@echo off
setlocal enabledelayedexpansion

echo ========================================================
echo    Faceless Shorts - Automated Windows / DOS Setup
echo ========================================================
echo.

:: 1. Check Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in PATH!
    echo Please install Python 3.10+ from python.org and check "Add Python to PATH".
    pause
    exit /b 1
)
echo [OK] Python detected.

:: 2. Check Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js 20+ or 22+ from nodejs.org.
    pause
    exit /b 1
)
echo [OK] Node.js detected.

:: 3. Check FFmpeg
ffmpeg -version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] FFmpeg is not found in PATH!
    echo Headless rendering requires ffmpeg and ffprobe in system PATH.
    echo Please install FFmpeg (e.g., via 'winget install Gyan.FFmpeg' or extract build to PATH).
) else (
    echo [OK] FFmpeg detected.
)

:: 4. Install Required Python Packages
echo.
echo Installing core audio and AI packages (Kokoro TTS, Faster-Whisper, Numpy, Scipy, SoundFile)...
python -m pip install --upgrade pip --quiet
python -m pip install kokoro-onnx faster-whisper soundfile numpy scipy edge-tts --quiet
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install Python packages. Check your internet connection.
    pause
    exit /b 1
)
echo [OK] Python dependencies installed successfully.

:: 5. Ensure Kokoro Model Files Exist (~340 MB, downloaded once)
echo.
echo Checking Kokoro-82M TTS model files...
python -c "
import os, urllib.request
from pathlib import Path
kdir = Path.home() / '.faceless-shorts' / 'kokoro'
kdir.mkdir(parents=True, exist_ok=True)
files = {
    'kokoro-v1.0.onnx': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx',
    'voices-v1.0.bin': 'https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin'
}
for name, url in files.items():
    p = kdir / name
    if not p.exists() or p.stat().st_size < 1000000:
        print(f'Downloading {name}...')
        urllib.request.urlretrieve(url, p)
        print(f'Done {name}')
    else:
        print(f'[OK] {name} already cached.')
"

echo.
echo ========================================================
echo   [SUCCESS] ALL SYSTEMS READY FOR PRODUCTION!
echo ========================================================
echo.
echo You can now create videos in any style:
echo   python scripts\new_video.py --list
echo   python scripts\new_video.py deep-dive my-3d-short
echo   python scripts\new_video.py stick-story my-survival-short
echo.
pause
