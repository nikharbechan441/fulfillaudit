param(
    [switch]$CheckOnly,
    [switch]$SkipSkillSync
)

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

Write-Host "[FulfillCheck] Starting Windows PowerShell & Google Antigravity bootstrap..." -ForegroundColor Cyan

# 1. Enforce UTF-8 without BOM across Markdown rules, skills, JSON, JS, and TOML
# PowerShell 5.1 Set-Content -Encoding UTF8 injects a 3-byte BOM (EF BB BF) which breaks YAML frontmatter in Antigravity rules.
$Utf8NoBom = [System.Text.UTF8Encoding]::new($false)
$TargetExtensions = @("*.md", "*.toml", "*.json", "*.js", "*.mjs", "*.css", "*.html", "*.py")
$BomFixedCount = 0

Get-ChildItem -Path $RepoRoot -Recurse -Include $TargetExtensions -File | Where-Object {
    $_.FullName -notmatch "\\node_modules\\" -and $_.FullName -notmatch "\\\.wrangler\\"
} | ForEach-Object {
    $RawBytes = [System.IO.File]::ReadAllBytes($_.FullName)
    if ($RawBytes.Length -ge 3 -and $RawBytes[0] -eq 0xEF -and $RawBytes[1] -eq 0xBB -and $RawBytes[2] -eq 0xBF) {
        if ($CheckOnly) {
            throw "UTF-8 BOM detected in $($_.FullName). Run Setup-Dev.ps1 without -CheckOnly to strip BOM."
        }
        $CleanText = [System.Text.Encoding]::UTF8.GetString($RawBytes, 3, $RawBytes.Length - 3)
        [System.IO.File]::WriteAllText($_.FullName, $CleanText, $Utf8NoBom)
        $BomFixedCount++
    }
}
Write-Host "[FulfillCheck] UTF-8 no-BOM check passed ($BomFixedCount files stripped of BOM)." -ForegroundColor Green

# 2. Seed .dev.vars for local `npx wrangler dev` if missing
$DevVarsPath = Join-Path $RepoRoot ".dev.vars"
if (-not (Test-Path $DevVarsPath) -and -not $CheckOnly) {
    $RngBytes = New-Object byte[] 32
    [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($RngBytes)
    $HexSecret = ($RngBytes | ForEach-Object { $_.ToString("x2") }) -join ""
    $StdKeyB64 = [Convert]::ToBase64String($RngBytes)
    $DevVarsContent = @(
        "TOKEN_HMAC_SECRET=$HexSecret",
        "WHOP_API_KEY=whop_replace_with_api_key",
        "WHOP_WEBHOOK_SECRET=ws_replace_with_whop_webhook_secret"
    ) -join "`n"
    [System.IO.File]::WriteAllText($DevVarsPath, $DevVarsContent + "`n", $Utf8NoBom)
    Write-Host "[FulfillAudit] Created local .dev.vars with fresh Whop dev secrets." -ForegroundColor Green
}

# 3. Sync workspace skills to global Google Antigravity skills folder (~/.gemini/antigravity/skills)
if (-not $SkipSkillSync -and -not $CheckOnly) {
    $GlobalSkillsDir = Join-Path $HOME ".gemini\antigravity\skills"
    $LocalSkillsDir = Join-Path $RepoRoot ".agents\skills"
    if (Test-Path $LocalSkillsDir) {
        New-Item -ItemType Directory -Force -Path $GlobalSkillsDir | Out-Null
        Get-ChildItem -Path $LocalSkillsDir -Directory | ForEach-Object {
            $DestSkill = Join-Path $GlobalSkillsDir ("fulfillcheck-" + $_.Name)
            New-Item -ItemType Directory -Force -Path $DestSkill | Out-Null
            Copy-Item -Path (Join-Path $_.FullName "*") -Destination $DestSkill -Recurse -Force
        }
        Write-Host "[FulfillCheck] Synced slash-skills to $GlobalSkillsDir" -ForegroundColor Green
    }
}

# 4. Generate Q4 2026 CSV fixtures and run full zero-dependency Node verification suite
$PythonCmd = if (Get-Command python -ErrorAction SilentlyContinue) { "python" } else { "python3" }
Write-Host "[FulfillCheck] Generating Q4 2026 ShipBob + Shopify sample fixtures..." -ForegroundColor Cyan
& $PythonCmd (Join-Path $RepoRoot "tools\generate_q4_sample_csvs.py")
if ($LASTEXITCODE -ne 0) { throw "Fixture generation failed." }

Write-Host "[FulfillCheck] Rebuilding self-hosted client bundle & standalone HTML..." -ForegroundColor Cyan
& node (Join-Path $RepoRoot "tools\build_client_bundle.mjs")
if ($LASTEXITCODE -ne 0) { throw "Client bundle build failed." }

Write-Host "[FulfillCheck] Executing Split-Plane Audit Engine, Payment Crypto & ERP Journal test suite..." -ForegroundColor Cyan
& node (Join-Path $RepoRoot "tests\test_worker_and_rules.mjs")
if ($LASTEXITCODE -ne 0) { throw "Verification test suite failed." }

Write-Host "[FulfillCheck] Ready! Open this folder in Google Antigravity or run: npx wrangler dev --port 8787" -ForegroundColor Green
