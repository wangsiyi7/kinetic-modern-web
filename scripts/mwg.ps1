<#
.SYNOPSIS
  Cross-platform PowerShell wrapper for `modern-web-guidance` with telemetry disabled.
  Prefers the shared local cache, falls back to vendored cache or npx.
#>

$ErrorActionPreference = "Stop"
$env:DISABLE_TELEMETRY = "1"

$SkillRoot = Split-Path -Parent $PSScriptRoot
$SharedBin = if ($env:LOCALAPPDATA) {
  Join-Path $env:LOCALAPPDATA "modern-web-guidance\node_modules\.bin\modern-web-guidance.cmd"
} else { "" }
$VendorBin = Join-Path $SkillRoot "vendor\mwg-local\node_modules\.bin\modern-web-guidance.cmd"

if ($SharedBin -and (Test-Path $SharedBin)) {
  & $SharedBin @args
  exit $LASTEXITCODE
}

if (Test-Path $VendorBin) {
  & $VendorBin @args
  exit $LASTEXITCODE
}

if (Get-Command npx -ErrorAction SilentlyContinue) {
  & npx -y modern-web-guidance@latest @args
  exit $LASTEXITCODE
}

Write-Error "modern-web-guidance CLI not cached and npx not found. Read '$SkillRoot\references\modern-web-platform-reference.md' for offline guidance."
exit 1
