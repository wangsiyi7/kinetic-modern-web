<#
.SYNOPSIS
  Cache GoogleChrome/modern-web-guidance (1.0) in a shared local cache (no skill folder bloat),
  install/sync `kinetic-modern-web` to Antigravity and other AI coding agents,
  and deploy the bundled Antigravity global rule (`~/.gemini/config/rules/`).

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1
  powershell -ExecutionPolicy Bypass -File .\scripts\localize-and-install.ps1 -SyncAllAgents -ProjectRoot "D:\code\your-web-project"
#>

param(
  [switch]$SkipUpstreamDownload = $false,
  [switch]$SyncAllAgents = $false,
  [switch]$SkipGlobalRule = $false,
  [string]$ProjectRoot = ""
)

$ErrorActionPreference = "Stop"
$env:DISABLE_TELEMETRY = "1"

$SkillRoot = Split-Path -Parent $PSScriptRoot
$SkillRootCanonical = [System.IO.Path]::GetFullPath($SkillRoot).TrimEnd('\', '/')
$CacheBase = if ($env:LOCALAPPDATA) { $env:LOCALAPPDATA } else { Join-Path $HOME ".cache" }
$MwgCacheDir = Join-Path $CacheBase "modern-web-guidance"

function Copy-SkillClean {
  param([string]$Source, [string]$Destination)
  New-Item -ItemType Directory -Force -Path $Destination | Out-Null
  Get-ChildItem -Path $Source -Force | Where-Object {
    $_.Name -notin @('.git', 'node_modules', 'vendor')
  } | ForEach-Object {
    Copy-Item -Recurse -Force $_.FullName (Join-Path $Destination $_.Name)
  }
}

Write-Host "[01/04] Preparing Kinetic Modern Web bundle from: $SkillRootCanonical" -ForegroundColor Cyan

if (-not $SkipUpstreamDownload) {
  if (Get-Command npm -ErrorAction SilentlyContinue) {
    New-Item -ItemType Directory -Force -Path $MwgCacheDir | Out-Null
    Write-Host "  -> Caching modern-web-guidance@latest in shared cache: $MwgCacheDir" -ForegroundColor Yellow
    Push-Location $MwgCacheDir
    try {
      $pkgPath = Join-Path $MwgCacheDir "package.json"
      if (-not (Test-Path $pkgPath)) {
        '{"name":"mwg-local-cache","private":true}' | Set-Content -Encoding UTF8 $pkgPath
      }
      npm install modern-web-guidance@latest --no-fund --no-audit
    } finally {
      Pop-Location
    }
  } else {
    Write-Warning "npm not found (Node.js >= 22 recommended for live CLI search). Offline distilled references remain active."
  }
}

Write-Host "[02/04] Syncing kinetic-modern-web into AI Coding Agent skill directories..." -ForegroundColor Cyan

$AntigravityTarget = Join-Path $HOME ".gemini\config\skills\kinetic-modern-web"
$AgentSkillRoots = @(
  (Join-Path $HOME ".gemini\config\skills"),
  (Join-Path $HOME ".claude\skills"),
  (Join-Path $HOME ".codex\skills"),
  (Join-Path $HOME ".agents\skills"),
  (Join-Path $HOME ".gemini\skills"),
  (Join-Path $HOME ".cursor\skills")
)

$Targets = @()
foreach ($Root in $AgentSkillRoots) {
  $Target = Join-Path $Root "kinetic-modern-web"
  if ($SyncAllAgents -or (Test-Path $Root) -or ($Target -ieq $AntigravityTarget)) {
    $Targets += $Target
  }
}

foreach ($Target in ($Targets | Select-Object -Unique)) {
  $TargetCanonical = [System.IO.Path]::GetFullPath($Target).TrimEnd('\', '/')
  if ($TargetCanonical -ieq $SkillRootCanonical) {
    Write-Host "  [SKIP] Already running from target -> $TargetCanonical" -ForegroundColor DarkGray
    continue
  }
  $Parent = Split-Path -Parent $TargetCanonical
  New-Item -ItemType Directory -Force -Path $Parent | Out-Null
  if (Test-Path $TargetCanonical) { Remove-Item -Recurse -Force $TargetCanonical }
  Copy-SkillClean -Source $SkillRootCanonical -Destination $TargetCanonical
  Write-Host "  [OK] Installed -> $TargetCanonical" -ForegroundColor Green
}

Write-Host "[03/04] Deploying Antigravity global rule (~/.gemini/config/rules/)..." -ForegroundColor Cyan
$BundledRule = Join-Path $SkillRootCanonical "rules\kinetic-modern-web-design.md"
if (-not $SkipGlobalRule -and (Test-Path $BundledRule)) {
  $GlobalRulesDir = Join-Path $HOME ".gemini\config\rules"
  New-Item -ItemType Directory -Force -Path $GlobalRulesDir | Out-Null
  $RuleDest = Join-Path $GlobalRulesDir "kinetic-modern-web-design.md"
  Copy-Item -Force $BundledRule $RuleDest
  Write-Host "  [OK] Global rule active -> $RuleDest" -ForegroundColor Green
} else {
  Write-Host "  [SKIP] Global rule deployment skipped." -ForegroundColor DarkGray
}

if ($ProjectRoot -ne "" -and (Test-Path $ProjectRoot)) {
  Write-Host "[04/04] Wiring project-level Cursor rule & .agents skill into: $ProjectRoot" -ForegroundColor Cyan
  $CursorRulesDir = Join-Path $ProjectRoot ".cursor\rules"
  New-Item -ItemType Directory -Force -Path $CursorRulesDir | Out-Null
  Copy-Item -Force (Join-Path $SkillRootCanonical "adapters\cursor-kinetic-modern-web.mdc") (Join-Path $CursorRulesDir "kinetic-modern-web.mdc")

  $ProjAgentSkill = [System.IO.Path]::GetFullPath((Join-Path $ProjectRoot ".agents\skills\kinetic-modern-web")).TrimEnd('\', '/')
  if ($ProjAgentSkill -ine $SkillRootCanonical) {
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $ProjAgentSkill) | Out-Null
    if (Test-Path $ProjAgentSkill) { Remove-Item -Recurse -Force $ProjAgentSkill }
    Copy-SkillClean -Source $SkillRootCanonical -Destination $ProjAgentSkill
  }
  Write-Host "  [OK] Project wired -> $ProjectRoot" -ForegroundColor Green
} else {
  Write-Host "[04/04] Tip: Pass -ProjectRoot 'D:\your-project' to inject .cursor/rules/kinetic-modern-web.mdc, or -SyncAllAgents to create missing tool folders." -ForegroundColor DarkGray
}

Write-Host "`nDone! kinetic-modern-web v1.2 is active (DISABLE_TELEMETRY=1)." -ForegroundColor Cyan
