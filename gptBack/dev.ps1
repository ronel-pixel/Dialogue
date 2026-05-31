# Start gptBack in development mode (reload on file changes)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

if (-not (Test-Path .venv\Scripts\python.exe)) {
    Write-Host "venv not found. Run: .\scripts\setup.ps1" -ForegroundColor Yellow
    exit 1
}

Write-Host "Starting Dialogue API (Ctrl+C to stop)..." -ForegroundColor Cyan
Write-Host "Listen: http://127.0.0.1:8000  |  Health: http://127.0.0.1:8000/api/v1/health" -ForegroundColor Cyan
Write-Host ""

.\.venv\Scripts\python.exe run.py
