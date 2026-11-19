$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$dataDirectory = Join-Path $projectRoot '.data'
New-Item -ItemType Directory -Path $dataDirectory -Force | Out-Null

Push-Location $projectRoot
try {
    docker compose up -d --wait --wait-timeout 120 postgres etcd minio milvus
    if ($LASTEXITCODE -ne 0) { throw 'Docker services failed to start.' }
} finally { Pop-Location }

if (-not (Get-NetTCPConnection -State Listen -LocalPort 8001 -ErrorAction SilentlyContinue)) {
    Start-Process -FilePath (Join-Path $projectRoot 'backend\.venv\Scripts\python.exe') `
        -ArgumentList @(('"' + (Join-Path $PSScriptRoot 'run_backend.py') + '"')) `
        -WorkingDirectory (Join-Path $projectRoot 'backend') -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $dataDirectory 'devflow-backend.out.log') `
        -RedirectStandardError (Join-Path $dataDirectory 'devflow-backend.err.log')
}
if (-not (Get-NetTCPConnection -State Listen -LocalPort 3000 -ErrorAction SilentlyContinue)) {
    $env:NEXT_PUBLIC_API_BASE_URL = 'http://127.0.0.1:8001'
    Start-Process -FilePath 'npm.cmd' -ArgumentList @('run', 'dev', '--', '--hostname', '127.0.0.1', '-p', '3000') `
        -WorkingDirectory (Join-Path $projectRoot 'frontend') -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $dataDirectory 'devflow-frontend.out.log') `
        -RedirectStandardError (Join-Path $dataDirectory 'devflow-frontend.err.log')
}

foreach ($url in @('http://127.0.0.1:8001/health', 'http://127.0.0.1:3000')) {
    $ready = $false
    for ($attempt = 0; $attempt -lt 60; $attempt++) {
        try {
            Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 2 | Out-Null
            $ready = $true
            break
        } catch { Start-Sleep -Milliseconds 500 }
    }
    if (-not $ready) { throw "Service did not become ready: $url. Check .data logs." }
}
Write-Host 'DevFlow AI: http://127.0.0.1:3000'
Write-Host 'API docs: http://127.0.0.1:8001/docs'
