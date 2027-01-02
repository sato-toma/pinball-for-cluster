param(
    [ValidateSet('UnityProject', 'GentleBreezeProject')]
    [string]$Project = 'UnityProject'
)

$ErrorActionPreference = 'Stop'

$repositoryRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$projectPath = Join-Path $repositoryRoot $Project
$templateUrl = 'https://codeload.github.com/ClusterVR/ClusterCreatorKitTemplate/zip/refs/heads/master'
$requiredPaths = @(
    'Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity',
    'Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity.meta',
    'Packages/manifest.json',
    'ProjectSettings/ProjectVersion.txt',
    'ProjectSettings/ProjectSettings.asset',
    'LICENSE.md',
    'README.md'
)

if (Test-Path -LiteralPath $projectPath) {
    $isInstalled = $true
    foreach ($path in $requiredPaths) {
        if (-not (Test-Path -LiteralPath (Join-Path $projectPath $path))) {
            $isInstalled = $false
            break
        }
    }

    if ($isInstalled) {
        Write-Output "Cluster Creator Kit template is already installed in $projectPath"
        exit 0
    }

    if ($Project -ne 'GentleBreezeProject') {
        throw "UnityProject already exists but does not contain a complete template. Inspect it and move it out of the way before running setup again: $projectPath"
    }
}

$setupId = [guid]::NewGuid().ToString('N')
$workDirectory = Join-Path ([System.IO.Path]::GetTempPath()) "cluster-creator-kit-template-$setupId"
$archivePath = Join-Path $workDirectory 'template.zip'
$extractPath = Join-Path $workDirectory 'extracted'
$stagingPath = Join-Path $repositoryRoot ".$Project-setup-$setupId"

try {
    New-Item -ItemType Directory -Path $workDirectory | Out-Null
    $null = Get-Command curl.exe -ErrorAction Stop
    & curl.exe --fail --location --retry 3 --silent --show-error --output $archivePath $templateUrl
    if ($LASTEXITCODE -ne 0) {
        throw "Template download failed with curl exit code $LASTEXITCODE."
    }

    Expand-Archive -LiteralPath $archivePath -DestinationPath $extractPath
    $sourceRoot = Join-Path $extractPath 'ClusterCreatorKitTemplate-master'
    if (-not (Test-Path -LiteralPath $sourceRoot)) {
        throw 'The downloaded archive did not contain the expected template directory.'
    }

    foreach ($path in $requiredPaths) {
        if (-not (Test-Path -LiteralPath (Join-Path $sourceRoot $path))) {
            throw "The template is missing a required file: $path"
        }
    }

    New-Item -ItemType Directory -Path $stagingPath | Out-Null
    Get-ChildItem -LiteralPath $sourceRoot -Force |
        Where-Object { $_.Name -ne '.gitignore' } |
        Copy-Item -Destination $stagingPath -Recurse

    foreach ($path in $requiredPaths) {
        if (-not (Test-Path -LiteralPath (Join-Path $stagingPath $path))) {
            throw "Staged template is missing a required file: $path"
        }
    }

    if ($Project -eq 'GentleBreezeProject') {
        $settingsPath = Join-Path $stagingPath 'ProjectSettings/ProjectSettings.asset'
        $settings = Get-Content -LiteralPath $settingsPath -Raw -Encoding UTF8
        if ($settings -notmatch '(?m)^  productName: ' -or $settings -notmatch '(?m)^  productGUID: ') {
            throw 'Template product settings are missing.'
        }
        $settings = $settings -replace '(?m)^  productName: [^\r\n]*', '  productName: A Gentle Breeze for the Skirt'
        $settings = $settings -replace '(?m)^  productGUID: [^\r\n]*', '  productGUID: b2c1db13b963471893c890ade7bc6d33'
        [IO.File]::WriteAllText($settingsPath, $settings)
    }

    if (Test-Path -LiteralPath $projectPath) {
        # A checkout can already contain original scenes under Assets.
        $entries = @(Get-ChildItem -LiteralPath $stagingPath -Force | Where-Object Name -ne 'Assets')
        $entries += Get-ChildItem -LiteralPath (Join-Path $stagingPath 'Assets') -Force
        foreach ($entry in $entries) {
            $destination = Join-Path $projectPath $entry.FullName.Substring($stagingPath.Length + 1)
            if (Test-Path -LiteralPath $destination) {
                throw "Cannot install over an incomplete template: $destination"
            }
        }
        New-Item -ItemType Directory -Path (Join-Path $projectPath 'Assets') -Force | Out-Null
        foreach ($entry in $entries) {
            Move-Item -LiteralPath $entry.FullName -Destination (Join-Path $projectPath $entry.FullName.Substring($stagingPath.Length + 1))
        }
    }
    else {
        Move-Item -LiteralPath $stagingPath -Destination $projectPath
    }
    Write-Output "Cluster Creator Kit template installed in $projectPath"
    Write-Output "Open $Project in Unity Hub, then open Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity."
}
finally {
    foreach ($path in @($stagingPath, $workDirectory)) {
        if (Test-Path -LiteralPath $path) {
            Remove-Item -LiteralPath $path -Recurse -Force
        }
    }
}
