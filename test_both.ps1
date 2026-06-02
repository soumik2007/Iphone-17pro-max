try {
    Add-Type -AssemblyName PresentationCore
    $files = @("Animation 1.webp", "Animation 2.webp")
    foreach ($file in $files) {
        $path = Join-Path "e:\Documents\GitHub\Iphone 17pro max" $file
        if (Test-Path $path) {
            $uri = New-Object System.Uri($path, [System.UriKind]::Absolute)
            $decoder = [System.Windows.Media.Imaging.BitmapDecoder]::Create($uri, [System.Windows.Media.Imaging.BitmapCreateOptions]::None, [System.Windows.Media.Imaging.BitmapCacheOption]::Default)
            $frame = $decoder.Frames[0]
            Write-Host "$file : Width=$($frame.PixelWidth), Height=$($frame.PixelHeight), Frames=$($decoder.Frames.Count)"
        } else {
            Write-Host "$file not found."
        }
    }
} catch {
    Write-Host "Error: $_"
}
