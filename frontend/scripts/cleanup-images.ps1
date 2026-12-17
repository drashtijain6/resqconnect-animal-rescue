# Cleanup images in public/images keeping only the approved list
# Run from repository root (PowerShell) on Windows:
# cd frontend && .\scripts\cleanup-images.ps1

param([switch]$Delete)

$keep = @(
  'birds-rescue.jpg',
  'marine-rescue.jpg',
  'puppy-adopt.jpg',
  'small-species.jpg',
  'vet-volunteer.jpg',
  'bird-release.jpg',
  'dog-cat-love.jpg',
  'adopt-slide.jpg'
)
$path = "public/images"
if (-not (Test-Path $path)) { Write-Host "No $path folder exists, nothing to clean."; exit }

Get-ChildItem -Path $path -File | ForEach-Object {
  if ($keep -notcontains $_.Name) {
    Write-Host "Would remove: $($_.FullName)"
  }
}

Write-Host "If you're happy to remove the above files, re-run with the -Delete flag:`n    .\scripts\cleanup-images.ps1 -Delete"

param([switch]$Delete)
if ($Delete) {
  Get-ChildItem -Path $path -File | ForEach-Object {
    if ($keep -notcontains $_.Name) {
      Write-Host "Deleting: $($_.FullName)"
      Remove-Item $_.FullName -Force
    }
  }
  Write-Host "Cleanup complete. Remaining files:`n"; Get-ChildItem -Path $path -File | ForEach-Object { Write-Host $_.Name }
}