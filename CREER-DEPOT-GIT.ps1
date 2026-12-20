# Une seule commande, sans installer GitHub CLI.
# 1) Cree le depot vide dans le navigateur
# 2) Lance :
#    powershell -ExecutionPolicy Bypass -File "C:\Users\poste\Desktop\Epitome-Academy\Projet7-GestionIncidents\CREER-DEPOT-GIT.ps1"

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

Write-Host ""
Write-Host "=== Depot GitHub Projet 7, sans installation ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Dans le navigateur :"
Write-Host "1. Ouvre https://github.com/new"
Write-Host "2. Repository name : projet7-gestion-incidents"
Write-Host "3. Laisse le depot VIDE : pas de README, pas de .gitignore"
Write-Host "4. Clique sur Create repository"
Write-Host "5. Copie l'adresse du depot, exemple :"
Write-Host "   https://github.com/TON-COMPTE/projet7-gestion-incidents"
Write-Host ""

Start-Process "https://github.com/new"

$url = Read-Host "Colle ici l'adresse du depot GitHub"
$url = $url.Trim().TrimEnd("/")
if ($url -notmatch "^https://github.com/.+/.+") {
  throw "Adresse invalide. Exemple : https://github.com/TON-COMPTE/projet7-gestion-incidents"
}
if ($url -notmatch "\.git$") {
  $url = "$url.git"
}

if (-not (Get-Command git -ErrorAction SilentlyContinue)) {
  throw "Git n'est pas installe sur cet ordinateur."
}

if (-not (Test-Path ".git")) {
  git init -b main | Out-Null
}

git add -A
$pending = git status --porcelain
if ($pending) {
  git commit -m "Frontend HelpDesk IT : ecrans, maquettes et preuves Jira"
}

$remotes = git remote
if ($remotes -contains "origin") {
  git remote set-url origin $url
} else {
  git remote add origin $url
}

Write-Host ""
Write-Host "Envoi des fichiers vers GitHub..." -ForegroundColor Yellow
Write-Host "Si une fenetre GitHub s'ouvre, connecte-toi dans le navigateur."
git push -u origin main

Write-Host ""
Write-Host "Depot pret : $($url -replace '\.git$','')" -ForegroundColor Green
Write-Host "N'utilise pas le depot SmartCampus_V1 : c'est un autre projet."
Write-Host ""
