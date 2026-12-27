$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $root

$php = "C:\xampp\php\php.exe"
$mysql = "C:\xampp\mysql\bin\mysql.exe"
$mysqld = "C:\xampp\mysql\bin\mysqld.exe"
$myIni = "C:\xampp\mysql\bin\my.ini"

if (-not (Test-Path $php)) {
  Write-Host "PHP XAMPP introuvable : $php"
  exit 1
}

$listening = Get-NetTCPConnection -LocalPort 3306 -ErrorAction SilentlyContinue
if (-not $listening -and (Test-Path $mysqld)) {
  Start-Process -FilePath $mysqld -ArgumentList "--defaults-file=$myIni", "--standalone" -WindowStyle Hidden
  Start-Sleep -Seconds 4
}

if (Test-Path $mysql) {
  Get-Content "$root\sql\p7_incidents.sql" -Raw | & $mysql -u root -P 3306 --protocol=TCP
}

Write-Host "API : http://localhost:8000/api/health"
& $php -S localhost:8000 index.php
