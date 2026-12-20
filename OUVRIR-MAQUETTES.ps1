# Ouvre les captures du frontend (livrable maquettes)
$dir = Join-Path $PSScriptRoot "maquettes"
$index = Join-Path $dir "index.html"
if (-not (Test-Path $index)) {
    Write-Host "Manquant: $index"
    exit 1
}
Write-Host "Ouverture des maquettes HelpDesk IT..." -ForegroundColor Green
Start-Process $index
Write-Host ""
Write-Host "Dossier:" $dir
Write-Host "Les images sont dans maquettes\screens"
Write-Host "Pour Jira: ajoute une capture en commentaire sur SC7-18 a SC7-23."
