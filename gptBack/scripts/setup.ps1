# One-time setup for gptBack (Windows PowerShell)
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot\..

if (-not (Test-Path .env)) {
    Copy-Item .env.example .env
    Write-Host "Created .env — edit MYSQL_PASSWORD and OPENAI_API_KEY before starting."
}

if (-not (Test-Path .venv\Scripts\python.exe)) {
    python -m venv .venv
}

.\.venv\Scripts\python.exe -m pip install --upgrade pip
.\.venv\Scripts\pip install -r requirements.txt

Write-Host "Setup complete. Start the server with:"
Write-Host "  .\dev.ps1"
