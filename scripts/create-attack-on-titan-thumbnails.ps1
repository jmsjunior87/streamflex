param(
  [Parameter(Mandatory = $true)]
  [string]$FfmpegPath
)

$ffmpegDirectory = Split-Path -Parent $FfmpegPath
$ffprobePath = Join-Path $ffmpegDirectory 'ffprobe.exe'
$outputDirectory = Join-Path $PSScriptRoot '..\public\thumbnails'
$videoUrls = @(
  'https://visiontv.shop/series/340569/452831/55630.mp4',
  'https://visiontv.shop/series/340569/452831/55631.mp4',
  'https://visiontv.shop/series/340569/452831/55632.mp4',
  'https://visiontv.shop/series/340569/452831/55633.mp4',
  'https://visiontv.shop/series/340569/452831/55634.mp4',
  'https://visiontv.shop/series/340569/452831/55635.mp4',
  'https://visiontv.shop/series/340569/452831/55636.mp4',
  'https://visiontv.shop/series/340569/452831/55637.mp4',
  'https://visiontv.shop/series/340569/452831/55638.mp4',
  'https://visiontv.shop/series/340569/452831/55639.mp4',
  'https://visiontv.shop/series/340569/452831/55640.mp4',
  'https://visiontv.shop/series/340569/452831/55641.mp4',
  'https://visiontv.shop/series/340569/452831/55642.mp4',
  'https://visiontv.shop/series/340569/452831/55643.mp4',
  'https://visiontv.shop/series/340569/452831/55644.mp4',
  'https://visiontv.shop/series/340569/452831/55645.mp4',
  'https://visiontv.shop/series/340569/452831/55646.mp4',
  'https://visiontv.shop/series/340569/452831/55647.mp4',
  'https://visiontv.shop/series/340569/452831/55648.mp4',
  'https://visiontv.shop/series/340569/452831/55649.mp4',
  'https://visiontv.shop/series/340569/452831/55650.mp4',
  'https://visiontv.shop/series/340569/452831/55651.mp4',
  'https://visiontv.shop/series/340569/452831/55652.mp4',
  'https://visiontv.shop/series/340569/452831/55653.mp4',
  'https://visiontv.shop/series/340569/452831/55654.mp4'
)

if (-not (Test-Path -LiteralPath $FfmpegPath)) {
  throw "FFmpeg was not found at the supplied path."
}
if (-not (Test-Path -LiteralPath $ffprobePath)) {
  throw "ffprobe.exe was not found beside FFmpeg."
}

for ($index = 0; $index -lt $videoUrls.Count; $index++) {
  $episode = $index + 1
  $videoUrl = $videoUrls[$index]
  $durationOutput = & $ffprobePath -v error -tls_verify 0 -user_agent 'Mozilla/5.0' -headers "Referer: https://visiontv.shop/`r`n" -show_entries format=duration -of default=nw=1:nk=1 $videoUrl 2>$null
  if ($LASTEXITCODE -ne 0) {
    Write-Output ('E{0:D2}: duration unavailable' -f $episode)
    continue
  }

  $duration = [double]::Parse(($durationOutput | Select-Object -Last 1), [System.Globalization.CultureInfo]::InvariantCulture)
  $minimumSecond = [int][Math]::Floor($duration * 0.2)
  $maximumSecond = [int][Math]::Floor($duration * 0.8)
  $randomSecond = Get-Random -Minimum $minimumSecond -Maximum $maximumSecond
  $filename = 'attack-on-titan-s01e{0:D2}-frame.jpg' -f $episode
  $outputPath = Join-Path $outputDirectory $filename

  & $FfmpegPath -hide_banner -loglevel error -tls_verify 0 -user_agent 'Mozilla/5.0' -headers "Referer: https://visiontv.shop/`r`n" -ss $randomSecond -i $videoUrl -frames:v 1 -vf 'scale=640:360:force_original_aspect_ratio=increase,crop=640:360' -q:v 2 -y $outputPath *> $null
  if ($LASTEXITCODE -eq 0 -and (Test-Path -LiteralPath $outputPath)) {
    Write-Output ('E{0:D2}: frame saved' -f $episode)
  }
  else {
    Write-Output ('E{0:D2}: frame extraction failed' -f $episode)
  }
}
