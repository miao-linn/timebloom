$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

$Iscc = @(
    (Get-Command iscc -ErrorAction SilentlyContinue | Select-Object -ExpandProperty Source),
    "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe",
    "${env:ProgramFiles(x86)}\Inno Setup 6\ISCC.exe",
    "$env:ProgramFiles\Inno Setup 6\ISCC.exe"
) | Where-Object { $_ -and (Test-Path $_) } | Select-Object -First 1

if (-not $Iscc) {
    Write-Error "Inno Setup 6 (ISCC.exe) not found. Install via: winget install JRSoftware.InnoSetup"
    exit 1
}

if (-not (Test-Path "dist\Timebloom\Timebloom.exe")) {
    Write-Host "dist\Timebloom\Timebloom.exe not found; running PyInstaller build first..." -ForegroundColor Yellow
    & "$PSScriptRoot\build_exe.ps1"
    if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

Write-Host "Compiling Timebloom Setup installer..." -ForegroundColor Cyan
& $Iscc "packaging\timebloom.iss"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

$SetupExe = Get-ChildItem "dist\Timebloom-v*-Setup.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
$SizeMB = [math]::Round($SetupExe.Length / 1MB, 1)
Write-Host "Installer ready: $($SetupExe.FullName) ($SizeMB MB)" -ForegroundColor Green
