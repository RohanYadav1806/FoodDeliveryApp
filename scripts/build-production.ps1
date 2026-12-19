$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

Write-Host "Installing project dependencies..." -ForegroundColor Cyan
npm install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) {
    throw "npm install failed. Check your internet connection and npm registry access, then run this script again."
}

Write-Host "Building the React production frontend..." -ForegroundColor Cyan
npm run build
if ($LASTEXITCODE -ne 0) {
    throw "React production build failed. Review the Vite error output above."
}

$builtIndex = Join-Path $projectRoot "client\dist\index.html"
if (-not (Test-Path $builtIndex -PathType Leaf)) {
    throw "Build command completed but client\dist\index.html was not created."
}

$assetsDirectory = Join-Path $projectRoot "client\dist\assets"
if (-not (Test-Path $assetsDirectory -PathType Container)) {
    throw "The production assets directory was not created."
}

Write-Host "Production build completed successfully." -ForegroundColor Green
Write-Host "Output: $builtIndex"
Write-Host "To run the production app, execute: npm start"
