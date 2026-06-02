$git = "C:\Users\soumi\AppData\Local\GitHubDesktop\app-3.5.12\resources\app\git\cmd\git.exe"
$repoUrl = "https://github.com/soumik2007/Iphone-17pro-max.git"

try {
    Write-Host "1. Initializing Git..."
    & $git init
    
    # Check if remote already exists
    $remotes = & $git remote
    if ($remotes -contains "origin") {
        Write-Host "Remote 'origin' already exists, updating URL..."
        & $git remote set-url origin $repoUrl
    } else {
        Write-Host "Adding remote origin..."
        & $git remote add origin $repoUrl
    }
    
    Write-Host "2. Staging all files..."
    & $git add .
    
    # Check if there are changes to commit
    $status = & $git status --porcelain
    if ($status) {
        Write-Host "3. Committing changes..."
        & $git commit -m "feat: migrate scroll animations to high-performance WebP formats using WebCodecs"
    } else {
        Write-Host "No changes to commit (already committed)."
    }
    
    Write-Host "4. Renaming branch to main..."
    & $git branch -M main
    
    Write-Host "5. Pushing to GitHub..."
    & $git push -u origin main
    
    Write-Host "Repository pushed successfully!"
} catch {
    Write-Host "Error occurred: $_"
}
