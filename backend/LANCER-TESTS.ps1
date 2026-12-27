$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root
$php = "C:\xampp\php\php.exe"

Write-Host "=== Tests unitaires SLA ==="
& $php "$root\tests\test_sla.php"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Write-Host ""
Write-Host "=== Tests API (l'API doit tourner sur http://localhost:8000) ==="
& $php "$root\tests\test_api.php"
exit $LASTEXITCODE
