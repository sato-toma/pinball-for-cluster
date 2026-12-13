$ErrorActionPreference = 'Stop'

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$projectPaths = @(
    (Join-Path $repositoryRoot 'UnityProject'),
    (Join-Path $repositoryRoot 'MemoryRoadProject'),
    (Join-Path $repositoryRoot 'DiningRoomProject')
)
$templateRelativePath = 'Assets/ClusterCreatorKitTemplate'
$templateUrl = 'https://github.com/ClusterVR/ClusterCreatorKitTemplate/archive/master.zip'
$missingAssets = @{}

foreach ($projectPath in $projectPaths) {
    $templatePath = Join-Path $projectPath $templateRelativePath
    if (-not (Test-Path -LiteralPath $templatePath -PathType Container)) {
        throw "Template metadata directory is missing: $templatePath"
    }

    $assetMetaFiles = Get-ChildItem -LiteralPath $templatePath -Recurse -File -Filter '*.meta'
    if ($assetMetaFiles.Count -eq 0) {
        throw "No tracked template .meta files were found in $templatePath."
    }

    $missingAssets[$projectPath] = @(
        foreach ($metaFile in $assetMetaFiles) {
            $assetPath = $metaFile.FullName.Substring(0, $metaFile.FullName.Length - 5)
            if (-not (Test-Path -LiteralPath $assetPath)) {
                $assetPath
            }
        }
    )
}

$missingCount = ($missingAssets.Values | ForEach-Object { $_.Count } | Measure-Object -Sum).Sum
if (-not $missingCount) {
    Write-Output 'All template assets are present; no download was needed.'
    exit 0
}

$setupId = [guid]::NewGuid().ToString('N')
$workDirectory = Join-Path ([System.IO.Path]::GetTempPath()) "cluster-template-assets-$setupId"
$archivePath = Join-Path $workDirectory 'template.zip'
$extractPath = Join-Path $workDirectory 'extracted'

try {
    New-Item -ItemType Directory -Path $workDirectory | Out-Null
    $null = Get-Command curl.exe -ErrorAction Stop
    & curl.exe --fail --location --retry 3 --silent --show-error --output $archivePath $templateUrl
    if ($LASTEXITCODE -ne 0) {
        throw "Template download failed with curl exit code $LASTEXITCODE."
    }

    Expand-Archive -LiteralPath $archivePath -DestinationPath $extractPath
    $sourceRoot = Join-Path $extractPath 'ClusterCreatorKitTemplate-master'
    $sourceTemplatePath = Join-Path $sourceRoot $templateRelativePath
    if (-not (Test-Path -LiteralPath $sourceTemplatePath -PathType Container)) {
        throw 'The downloaded archive did not contain Assets/ClusterCreatorKitTemplate.'
    }

    foreach ($projectPath in $projectPaths) {
        $targetTemplatePath = Join-Path $projectPath $templateRelativePath
        foreach ($assetPath in $missingAssets[$projectPath]) {
            $relativePath = $assetPath.Substring($targetTemplatePath.Length + 1)
            $sourceAssetPath = Join-Path $sourceTemplatePath $relativePath
            $sourceMetaPath = "$($sourceAssetPath).meta"
            $targetMetaPath = "$($assetPath).meta"

            if (-not (Test-Path -LiteralPath $sourceAssetPath)) {
                throw "The official archive does not contain the missing asset: $relativePath"
            }
            if (-not (Test-Path -LiteralPath $sourceMetaPath -PathType Leaf)) {
                throw "The official archive does not contain metadata for: $relativePath"
            }

            $sourceMeta = Get-Content -LiteralPath $sourceMetaPath -Raw
            $targetMeta = Get-Content -LiteralPath $targetMetaPath -Raw
            $sourceGuid = [regex]::Match($sourceMeta, '(?m)^guid: ([0-9a-f]{32})$')
            $targetGuid = [regex]::Match($targetMeta, '(?m)^guid: ([0-9a-f]{32})$')
            if (-not $sourceGuid.Success -or -not $targetGuid.Success -or $sourceGuid.Groups[1].Value -ne $targetGuid.Groups[1].Value) {
                throw "The official archive GUID does not match the retained .meta file: $relativePath"
            }
        }
    }

    foreach ($projectPath in $projectPaths) {
        $targetTemplatePath = Join-Path $projectPath $templateRelativePath
        foreach ($assetPath in $missingAssets[$projectPath]) {
            $relativePath = $assetPath.Substring($targetTemplatePath.Length + 1)
            $sourceAssetPath = Join-Path $sourceTemplatePath $relativePath
            $parentPath = Split-Path -Parent $assetPath
            New-Item -ItemType Directory -Path $parentPath -Force | Out-Null
            if (Test-Path -LiteralPath $sourceAssetPath -PathType Container) {
                New-Item -ItemType Directory -Path $assetPath -Force | Out-Null
            }
            else {
                Copy-Item -LiteralPath $sourceAssetPath -Destination $assetPath
            }
        }
    }

    foreach ($projectPath in $projectPaths) {
        $templatePath = Join-Path $projectPath $templateRelativePath
        foreach ($metaFile in (Get-ChildItem -LiteralPath $templatePath -Recurse -File -Filter '*.meta')) {
            $assetPath = $metaFile.FullName.Substring(0, $metaFile.FullName.Length - 5)
            if (-not (Test-Path -LiteralPath $assetPath)) {
                throw "Template asset is still missing after restoration: $assetPath"
            }
        }
    }

    Write-Output 'Missing template assets were restored in all Unity projects.'
}
finally {
    if (Test-Path -LiteralPath $workDirectory) {
        Remove-Item -LiteralPath $workDirectory -Recurse -Force
    }
}
