<#
.SYNOPSIS
  يجمع منصة الألعاب في ملف ZIP جاهز للنشر.

.DESCRIPTION
  - يجمع كل ملفات مجلد games-platform (books-relative paths preserved).
  - يستثني مجلد publish نفسه حتى لا يدخل الـ ZIP أو سكربتاته في نفسه.
  - يستثني single-file-blogger.html افتراضياً لأنه ناتج بناء منفصل لـ Blogger؛
    استخدم -IncludeSingleFile بعد تشغيل: node build-single.js
  - يستثني .git إن وُجد.
  - ملفات بيانات جديدة مثل bank-*.js تُضمَّن تلقائياً لأن التجميع تكراري لكل الملفات.
  - يدعم -WhatIf: يعرض العدد والمسار دون إنشاء أي ملف.

.EXAMPLE
  powershell -ExecutionPolicy Bypass -File .\publish\make-release.ps1
  powershell -ExecutionPolicy Bypass -File .\publish\make-release.ps1 -WhatIf
  powershell -ExecutionPolicy Bypass -File .\publish\make-release.ps1 -IncludeSingleFile
#>
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [string]$OutputZip = "",
    [switch]$IncludeSingleFile
)

$ErrorActionPreference = 'Stop'

$PublishDir = $PSScriptRoot
$Root = Split-Path -Parent $PublishDir

if (-not $OutputZip) {
    $OutputZip = Join-Path $PublishDir 'future-academy-games-v2.zip'
}
$OutputPath = [System.IO.Path]::GetFullPath($OutputZip)

$publishPrefix = ($PublishDir.TrimEnd('\') + '\')
$gitPrefix = ((Join-Path $Root '.git').TrimEnd('\') + '\')

$files = @(Get-ChildItem -LiteralPath $Root -Recurse -File | Where-Object {
    $full = $_.FullName
    if ($full.StartsWith($publishPrefix, [System.StringComparison]::OrdinalIgnoreCase)) { return $false }
    if ($full.StartsWith($gitPrefix, [System.StringComparison]::OrdinalIgnoreCase)) { return $false }
    if (-not $IncludeSingleFile -and $_.Name -eq 'single-file-blogger.html') { return $false }
    return $true
})

Write-Host "Platform root: $Root"
Write-Host "Files to include: $($files.Count)"
Write-Host "Output ZIP: $OutputPath"
Write-Host "Include single-file-blogger.html: $($IncludeSingleFile.IsPresent)"

if (-not $PSCmdlet.ShouldProcess($OutputPath, "Create release ZIP from $($files.Count) files")) {
    Write-Host "[WhatIf] لم يتم إنشاء ZIP. هذه معاينة فقط."
    exit 0
}

$stage = Join-Path $env:TEMP ("fa-games-release-" + [Guid]::NewGuid().ToString('N'))
try {
    New-Item -ItemType Directory -Force -Path $stage | Out-Null
    foreach ($file in $files) {
        $relative = $file.FullName.Substring($Root.Length).TrimStart('\')
        $dest = Join-Path $stage $relative
        $destDir = Split-Path -Parent $dest
        if (-not (Test-Path -LiteralPath $destDir)) {
            New-Item -ItemType Directory -Force -Path $destDir | Out-Null
        }
        Copy-Item -LiteralPath $file.FullName -Destination $dest -Force
    }
    Compress-Archive -Path (Join-Path $stage '*') -DestinationPath $OutputPath -CompressionLevel Optimal -Force
}
finally {
    # يحذف فقط مجلد التجميع المؤقت الذي أنشأه هذا السكربت للتو داخل TEMP.
    if ($stage -and (Test-Path -LiteralPath $stage)) {
        Remove-Item -LiteralPath $stage -Recurse -Force
    }
}

$zip = Get-Item -LiteralPath $OutputPath
Write-Host "Release ZIP created: $($zip.FullName)"
Write-Host "ZIP size bytes: $($zip.Length)"
Write-Host "ZIP size KB: $([math]::Round($zip.Length / 1KB, 1))"
Write-Host "Files inside source set: $($files.Count)"
