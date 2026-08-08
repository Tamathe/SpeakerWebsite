[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$SourceRoot,
  [ValidateSet("review", "publish")]
  [string]$Mode = "review",
  [string]$Manifest = "docs/media/media-derivatives.json",
  [switch]$DryRun
)

$ErrorActionPreference = "Stop"
$projectRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$resolvedSourceRoot = (Resolve-Path -LiteralPath $SourceRoot).Path
$manifestPath = (Resolve-Path -LiteralPath (Join-Path $projectRoot $Manifest)).Path
$clearancePath = (Resolve-Path -LiteralPath (Join-Path $projectRoot "docs\media\media-clearances.json")).Path
$curatedPath = (Resolve-Path -LiteralPath (Join-Path $projectRoot "docs\media\curated-index.json")).Path
$transcriptRoot = (Resolve-Path -LiteralPath (Join-Path $projectRoot "docs\media\transcripts")).Path
$receiptFinal = Join-Path $projectRoot "docs\media\render-receipt.json"
$manifestData = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
$clearanceData = Get-Content -LiteralPath $clearancePath -Raw | ConvertFrom-Json
$curatedData = Get-Content -LiteralPath $curatedPath -Raw | ConvertFrom-Json
$ffmpeg = (Get-Command ffmpeg -ErrorAction Stop).Source
$ffprobe = (Get-Command ffprobe -ErrorAction Stop).Source
$stageParent = Join-Path $projectRoot ".media-staging"
$stageRoot = Join-Path $stageParent ([guid]::NewGuid().ToString("N"))
$stageReceipt = Join-Path $stageRoot "render-receipt.json"
$receiptTransfer = Join-Path $stageParent ("receipt-" + [guid]::NewGuid().ToString("N") + ".json")
$finalRoot = if ($Mode -eq "publish") {
  Join-Path $projectRoot "public\media"
} else {
  Join-Path $projectRoot ".media-review\current"
}

function Assert-SafeChildPath {
  param([string]$Candidate, [string]$Parent)
  $candidatePath = [System.IO.Path]::GetFullPath($Candidate)
  $parentPath = [System.IO.Path]::GetFullPath($Parent).TrimEnd([System.IO.Path]::DirectorySeparatorChar)
  if (-not $candidatePath.StartsWith("$parentPath$([System.IO.Path]::DirectorySeparatorChar)", [System.StringComparison]::OrdinalIgnoreCase)) {
    throw "Unsafe path outside project: $candidatePath"
  }
}

function Invoke-CheckedProcess {
  param([string]$FilePath, [string[]]$Arguments)
  if ($DryRun) {
    Write-Host "$FilePath $($Arguments -join ' ')"
    return
  }
  & $FilePath @Arguments
  if ($LASTEXITCODE -ne 0) { throw "$FilePath exited with code $LASTEXITCODE" }
}

function Resolve-SafeOutputPath {
  param(
    [string]$RelativePath,
    [string]$ExpectedExtension
  )
  if ([string]::IsNullOrWhiteSpace($RelativePath) -or
      $RelativePath -in @(".", "..") -or
      $RelativePath.Contains("\") -or
      $RelativePath.Contains(":") -or
      [System.IO.Path]::IsPathRooted($RelativePath)) {
    throw "Unsafe media output path: $RelativePath"
  }
  $segments = $RelativePath.Split("/")
  if ($segments -contains ".." -or $segments -contains ".") {
    throw "Unsafe media output path: $RelativePath"
  }
  $candidate = [System.IO.Path]::GetFullPath((Join-Path $stageRoot $RelativePath))
  Assert-SafeChildPath -Candidate $candidate -Parent $stageRoot
  if ([System.IO.Path]::GetExtension($candidate).ToLowerInvariant() -ne $ExpectedExtension) {
    throw "Unexpected media output extension: $RelativePath"
  }
  return $candidate
}

function Resolve-TranscriptSource {
  param(
    [string]$RelativePath,
    [string]$ExpectedExtension
  )
  if ([string]::IsNullOrWhiteSpace($RelativePath) -or
      [System.IO.Path]::IsPathRooted($RelativePath)) {
    throw "Transcript source must be repository-relative: $RelativePath"
  }
  $candidate = [System.IO.Path]::GetFullPath((Join-Path $projectRoot $RelativePath))
  Assert-SafeChildPath -Candidate $candidate -Parent $transcriptRoot
  if ([System.IO.Path]::GetExtension($candidate).ToLowerInvariant() -ne $ExpectedExtension) {
    throw "Unexpected transcript source extension: $RelativePath"
  }
  $item = Get-Item -LiteralPath $candidate -ErrorAction Stop
  if (($item.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0) {
    throw "Linked transcript sources are forbidden: $RelativePath"
  }
  Assert-SafeChildPath -Candidate $item.FullName -Parent $transcriptRoot
  return $item.FullName
}

function Resolve-SourceClip {
  param([string]$Clip)
  $matches = @(Get-ChildItem -LiteralPath $resolvedSourceRoot -Filter "$Clip.MP4" -File -Recurse)
  if ($matches.Count -ne 1) {
    throw "Expected exactly one source for $Clip under the selected source root; found $($matches.Count)."
  }
  return $matches[0].FullName
}

function ConvertTo-Seconds {
  param([string]$Value)
  return [TimeSpan]::Parse($Value, [Globalization.CultureInfo]::InvariantCulture).TotalSeconds
}

function Get-SourceRecord {
  param([string]$Clip)
  $sourcePath = Resolve-SourceClip -Clip $Clip
  $probeJson = & $ffprobe -v error -show_entries format=duration,size -of json $sourcePath
  if ($LASTEXITCODE -ne 0) { throw "ffprobe failed for $Clip" }
  $probe = $probeJson | ConvertFrom-Json
  $curated = $curatedData.clips | Where-Object { $_.id -eq $Clip } | Select-Object -First 1
  if (-not $curated -or -not $curated.duration) { throw "Curated duration is missing for $Clip" }
  $expectedDuration = ConvertTo-Seconds -Value $curated.duration
  $actualDuration = [double]$probe.format.duration
  if ([Math]::Abs($actualDuration - $expectedDuration) -gt 1.0) {
    throw "$Clip duration does not match the curated inventory."
  }

  $sha256 = $null
  if ($Mode -eq "publish") {
    $clearance = $clearanceData.clips | Where-Object { $_.clip -eq $Clip } | Select-Object -First 1
    if (-not $clearance.sourceSha256) { throw "$Clip has no approved source fingerprint." }
    $sha256 = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash.ToLowerInvariant()
    if ($sha256 -ne $clearance.sourceSha256) { throw "$Clip source fingerprint does not match clearance." }
  }

  return [ordered]@{
    clip = $Clip
    path = $sourcePath
    durationSeconds = $actualDuration
    bytes = [long]$probe.format.size
    sha256 = $sha256
  }
}

Assert-SafeChildPath -Candidate $stageRoot -Parent $projectRoot
Assert-SafeChildPath -Candidate $finalRoot -Parent $projectRoot

if ($Mode -eq "publish") {
  & node (Join-Path $projectRoot "scripts\check-site-media.mjs") --publish --clearance-only
  if ($LASTEXITCODE -ne 0) {
    throw "Publication clearance gate failed. Render review copies until the records are complete."
  }
} else {
  & node (Join-Path $projectRoot "scripts\check-site-media.mjs") --local
  if ($LASTEXITCODE -ne 0) { throw "Local media recipe validation failed." }
}

New-Item -ItemType Directory -Force -Path $stageRoot | Out-Null

try {
  $sourceRecords = @{}
  foreach ($clip in @($manifestData.derivatives.sourceClips.clip | Sort-Object -Unique)) {
    $sourceRecords[$clip] = Get-SourceRecord -Clip $clip
  }

  foreach ($derivative in $manifestData.derivatives) {
    $videoPath = Resolve-SafeOutputPath -RelativePath $derivative.output.video -ExpectedExtension ".mp4"
    $posterPath = Resolve-SafeOutputPath -RelativePath $derivative.output.poster -ExpectedExtension ".jpg"
    New-Item -ItemType Directory -Force -Path (Split-Path $videoPath) | Out-Null
    New-Item -ItemType Directory -Force -Path (Split-Path $posterPath) | Out-Null

    if ($derivative.role -eq "hero") {
      $arguments = @("-hide_banner", "-loglevel", "warning", "-y")
      foreach ($sourcePart in $derivative.sourceClips) {
        $sourcePath = $sourceRecords[$sourcePart.clip].path
        $duration = (ConvertTo-Seconds $sourcePart.out) - (ConvertTo-Seconds $sourcePart.in)
        $arguments += @("-ss", $sourcePart.in, "-t", $duration.ToString("0.###", [Globalization.CultureInfo]::InvariantCulture), "-i", $sourcePath)
      }
      $filter = @(
        "[0:v]scale=1280:720,fps=30,format=yuv420p[v0]",
        "[1:v]scale=1280:720,fps=30,format=yuv420p[v1]",
        "[2:v]scale=1280:720,fps=30,format=yuv420p[v2]",
        "[3:v]scale=1280:720,fps=30,format=yuv420p[v3]",
        "[v0][v1]xfade=transition=fade:duration=0.5:offset=7.5[x1]",
        "[x1][v2]xfade=transition=fade:duration=0.5:offset=15[x2]",
        "[x2][v3]xfade=transition=fade:duration=0.5:offset=22.5[outv]"
      ) -join ";"
      $arguments += @(
        "-filter_complex", $filter, "-map", "[outv]", "-an", "-c:v", "libx264",
        "-preset", "medium", "-crf", "27", "-movflags", "+faststart", $videoPath
      )
      Invoke-CheckedProcess -FilePath $ffmpeg -Arguments $arguments
    } else {
      $sourcePart = $derivative.sourceClips[0]
      $sourcePath = $sourceRecords[$sourcePart.clip].path
      $duration = (ConvertTo-Seconds $sourcePart.out) - (ConvertTo-Seconds $sourcePart.in)
      Invoke-CheckedProcess -FilePath $ffmpeg -Arguments @(
        "-hide_banner", "-loglevel", "warning", "-y", "-ss", $sourcePart.in,
        "-t", $duration.ToString("0.###", [Globalization.CultureInfo]::InvariantCulture),
        "-i", $sourcePath, "-map", "0:v:0", "-map", "0:a:0",
        "-vf", "scale=1280:720:flags=lanczos,format=yuv420p,fps=30",
        "-af", "loudnorm=I=-16:TP=-1.5:LRA=11", "-c:v", "libx264", "-preset", "medium",
        "-crf", "24", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "128k", $videoPath
      )
    }

    Invoke-CheckedProcess -FilePath $ffmpeg -Arguments @(
      "-hide_banner", "-loglevel", "warning", "-y", "-ss", $derivative.posterOffsetSeconds,
      "-i", $videoPath, "-frames:v", "1", "-q:v", "3", $posterPath
    )

    foreach ($sourceField in @("captionSource", "transcriptSource")) {
      if ($derivative.$sourceField) {
        $outputKey = if ($sourceField -eq "captionSource") { "captions" } else { "transcript" }
        $expectedExtension = if ($sourceField -eq "captionSource") { ".vtt" } else { ".txt" }
        $sourceTextPath = Resolve-TranscriptSource -RelativePath $derivative.$sourceField -ExpectedExtension $expectedExtension
        $destination = Resolve-SafeOutputPath -RelativePath $derivative.output.$outputKey -ExpectedExtension $expectedExtension
        New-Item -ItemType Directory -Force -Path (Split-Path $destination) | Out-Null
        if (-not $DryRun) {
          Copy-Item -LiteralPath $sourceTextPath -Destination $destination -Force
        }
      }
    }
  }

  if ($DryRun) {
    Write-Host "Dry run complete; no outputs were promoted."
    return
  }

  $receiptSources = @($sourceRecords.Values | ForEach-Object {
    [ordered]@{
      clip = $_.clip
      durationSeconds = $_.durationSeconds
      bytes = $_.bytes
      sha256 = $_.sha256
    }
  })
  $receiptOutputs = @(Get-ChildItem -LiteralPath $stageRoot -File -Recurse | ForEach-Object {
    [ordered]@{
      path = $_.FullName.Substring($stageRoot.Length + 1).Replace("\", "/")
      bytes = $_.Length
      sha256 = (Get-FileHash -LiteralPath $_.FullName -Algorithm SHA256).Hash.ToLowerInvariant()
    }
  })
  $receipt = [ordered]@{
    schemaVersion = 1
    renderedAt = (Get-Date).ToUniversalTime().ToString("o")
    mode = $Mode
    manifestSha256 = (Get-FileHash -LiteralPath $manifestPath -Algorithm SHA256).Hash.ToLowerInvariant()
    ffmpeg = (& $ffmpeg -version | Select-Object -First 1)
    ffprobe = (& $ffprobe -version | Select-Object -First 1)
    sources = $receiptSources
    outputs = $receiptOutputs
  }
  $receipt | ConvertTo-Json -Depth 8 | Set-Content -LiteralPath $stageReceipt -Encoding utf8

  $checkArguments = @((Join-Path $projectRoot "scripts\check-site-media.mjs"), "--validate-outputs", "--media-root", $stageRoot)
  if ($Mode -eq "publish") { $checkArguments += @("--publish", "--receipt", $stageReceipt) }
  & node @checkArguments
  if ($LASTEXITCODE -ne 0) { throw "Staged derivatives failed validation." }

  $backupRoot = Join-Path $stageParent ("previous-" + [guid]::NewGuid().ToString("N"))
  $receiptBackup = Join-Path $stageParent ("previous-receipt-" + [guid]::NewGuid().ToString("N") + ".json")
  Assert-SafeChildPath -Candidate $backupRoot -Parent $projectRoot
  Assert-SafeChildPath -Candidate $receiptBackup -Parent $projectRoot
  Assert-SafeChildPath -Candidate $receiptTransfer -Parent $projectRoot
  New-Item -ItemType Directory -Force -Path (Split-Path $finalRoot) | Out-Null
  $oldOutputMoved = $false
  $newOutputMoved = $false
  $oldReceiptMoved = $false
  $newReceiptMoved = $false
  try {
    if ($Mode -eq "publish") {
      Move-Item -LiteralPath $stageReceipt -Destination $receiptTransfer
    }
    if (Test-Path -LiteralPath $finalRoot) {
      Move-Item -LiteralPath $finalRoot -Destination $backupRoot
      $oldOutputMoved = $true
    }
    Move-Item -LiteralPath $stageRoot -Destination $finalRoot
    $newOutputMoved = $true

    if ($Mode -eq "publish") {
      if (Test-Path -LiteralPath $receiptFinal) {
        Move-Item -LiteralPath $receiptFinal -Destination $receiptBackup
        $oldReceiptMoved = $true
      }
      Move-Item -LiteralPath $receiptTransfer -Destination $receiptFinal
      $newReceiptMoved = $true
    }

    $finalCheckArguments = @((Join-Path $projectRoot "scripts\check-site-media.mjs"), "--validate-outputs", "--media-root", $finalRoot)
    if ($Mode -eq "publish") { $finalCheckArguments += @("--publish", "--receipt", $receiptFinal) }
    & node @finalCheckArguments
    if ($LASTEXITCODE -ne 0) { throw "Promoted derivatives failed in-place validation." }

  } catch {
    if ($newOutputMoved -and (Test-Path -LiteralPath $finalRoot)) {
      Assert-SafeChildPath -Candidate $finalRoot -Parent $projectRoot
      Remove-Item -LiteralPath $finalRoot -Recurse -Force
    }
    if ($oldOutputMoved -and (Test-Path -LiteralPath $backupRoot)) {
      Move-Item -LiteralPath $backupRoot -Destination $finalRoot
    }
    if ($newReceiptMoved -and (Test-Path -LiteralPath $receiptFinal)) {
      Remove-Item -LiteralPath $receiptFinal -Force
    }
    if ($oldReceiptMoved -and (Test-Path -LiteralPath $receiptBackup)) {
      Move-Item -LiteralPath $receiptBackup -Destination $receiptFinal
    }
    throw
  }
  if (Test-Path -LiteralPath $backupRoot) { Remove-Item -LiteralPath $backupRoot -Recurse -Force }
  if (Test-Path -LiteralPath $receiptBackup) { Remove-Item -LiteralPath $receiptBackup -Force }
  Write-Host "Validated derivatives promoted to $finalRoot"
} finally {
  if (Test-Path -LiteralPath $stageRoot) {
    Assert-SafeChildPath -Candidate $stageRoot -Parent $projectRoot
    Remove-Item -LiteralPath $stageRoot -Recurse -Force
  }
  if (Test-Path -LiteralPath $receiptTransfer) {
    Assert-SafeChildPath -Candidate $receiptTransfer -Parent $projectRoot
    Remove-Item -LiteralPath $receiptTransfer -Force
  }
}
