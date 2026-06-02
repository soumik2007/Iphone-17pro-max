try {
    $searchDir = "C:\Users\soumi\AppData\Local\GitHubDesktop"
    if (Test-Path $searchDir) {
        Write-Host "Searching inside $searchDir..."
        $gitFile = Get-ChildItem -Path $searchDir -Filter "git.exe" -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($gitFile) {
            Write-Host "Found Git Desktop path: $($gitFile.FullName)"
            exit
        }
    }
    
    # Try searching AppData\Local\Programs
    $programsDir = "C:\Users\soumi\AppData\Local\Programs"
    if (Test-Path $programsDir) {
        Write-Host "Searching inside $programsDir..."
        $gitFile = Get-ChildItem -Path $programsDir -Filter "git.exe" -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($gitFile) {
            Write-Host "Found Programs Git path: $($gitFile.FullName)"
            exit
        }
    }
    
    Write-Host "git.exe was not found in AppData."
} catch {
    Write-Host "Error: $_"
}
