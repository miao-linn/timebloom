$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

Write-Host "Building Timebloom.exe (--onedir)..." -ForegroundColor Cyan
uv run --no-sync pyinstaller --noconfirm --clean "packaging\timebloom.spec"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$ExePath = Join-Path $Root "dist\Timebloom\Timebloom.exe"
Write-Host "Build complete: $ExePath" -ForegroundColor Green
