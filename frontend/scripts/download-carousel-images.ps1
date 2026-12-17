# Download provided carousel images into public/images
# Run from repository root (PowerShell) on Windows:
# cd frontend && .\scripts\download-carousel-images.ps1

$dest = "public/images"
if (-not (Test-Path $dest)) { New-Item -ItemType Directory -Path $dest -Force | Out-Null }

$images = @(
    # Use Unsplash source routes for stable query-based images where needed
    @{ url = 'https://source.unsplash.com/1600x900/?bird,close-up'; file = 'birds-rescue.jpg' },
    @{ url = 'https://images.unsplash.com/photo-1508672019048-805c876b67e2?w=1600&q=80&auto=format&fit=crop'; file = 'marine-rescue.jpg' },
    @{ url = 'https://images.unsplash.com/photo-1517423440428-a5a00ad493e8?w=1600&q=80&auto=format&fit=crop'; file = 'puppy-adopt.jpg' },
    @{ url = 'https://source.unsplash.com/1600x900/?small-animal,close-up,rabbit'; file = 'small-species.jpg' },
    @{ url = 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=1600&q=80&auto=format&fit=crop'; file = 'vet-volunteer.jpg' },
    @{ url = 'https://source.unsplash.com/1600x900/?bird,flight,release'; file = 'bird-release.jpg' }
)

$headers = @{ 'User-Agent' = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
foreach ($img in $images) {
    $out = Join-Path $dest $img.file
    Write-Host "Downloading $($img.url) -> $out"
    try {
        Invoke-WebRequest -Uri $img.url -OutFile $out -UseBasicParsing -Headers $headers -MaximumRedirection 10 -ErrorAction Stop
    } catch {
        Write-Warning "Failed to download $($img.url): $_"
    }
}

Write-Host "Download done. Place your uploaded images (e.g. dog-cat-love.jpg, adopt-slide.jpg) into public/images if not already present."