#requires -Version 5.1
<#
  Hantigravity Background Auto-Repatch Watcher
  Monitors %LOCALAPPDATA%\Programs\Antigravity\resources\app.asar for updates.
  When Antigravity updates and overwrites app.asar, automatically re-applies
  the Korean patch using the user's saved settings in config.json.
#>

$ErrorActionPreference = "SilentlyContinue"
Add-Type -AssemblyName System.IO.Compression.FileSystem
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
} catch {}

# Single-instance guard via named Mutex
$mutexName = "Local\HantigravityAutoWatcherMutex"
$createdNew = $false
$mutex = New-Object System.Threading.Mutex($true, $mutexName, [ref]$createdNew)
if (-not $createdNew) {
    exit 0
}

$RuntimeDir  = Split-Path -Parent $MyInvocation.MyCommand.Path
$ConfigPath  = Join-Path $RuntimeDir "config.json"
$PidPath     = Join-Path $RuntimeDir "watcher.pid"
$LogPath     = Join-Path $RuntimeDir "watcher.log"

$PatcherJs   = Join-Path $RuntimeDir "patch_asar.js"
$InjectorSrc = Join-Path $RuntimeDir "standalone_injector.js"
$DictSrc     = Join-Path $RuntimeDir "korean_dict.json"
$FontSrc     = Join-Path $RuntimeDir "fonts\PretendardVariable.woff2"

$App20Root   = Join-Path $env:LOCALAPPDATA "Programs\Antigravity"
$App20Dir    = Join-Path $App20Root "resources"
$App20Exe    = Join-Path $App20Root "Antigravity.exe"
$TargetAsar  = Join-Path $App20Dir "app.asar"
$BackupAsar  = Join-Path $App20Dir "app.asar.original.bak"

$GitHubRepo            = "cordmin/Hantigravity"
$ReleaseApiUrl         = "https://api.github.com/repos/$GitHubRepo/releases/latest"
$UpdateCheckIntervalSec = 21600  # 6 hours

function Compare-SemVer {
    param([string]$A, [string]$B)
    try {
        $va = [version](($A -replace '^v', '') -replace '[^0-9.].*$', '')
        $vb = [version](($B -replace '^v', '') -replace '[^0-9.].*$', '')
        return $va.CompareTo($vb)
    } catch {
        return 0
    }
}

function Save-WatcherConfig {
    param(
        [string]$Mode,
        [bool]$ShowUsageWidget,
        [bool]$AutoRepatch,
        [string]$PatchVersion
    )
    try {
        $obj = [ordered]@{
            mode            = if ($Mode -eq "off") { "off" } else { "korean" }
            showUsageWidget = [bool]$ShowUsageWidget
            autoRepatch     = [bool]$AutoRepatch
            patchVersion    = $PatchVersion
        }
        $json = $obj | ConvertTo-Json -Depth 4
        [System.IO.File]::WriteAllText($ConfigPath, $json, [System.Text.UTF8Encoding]::new($false))
    } catch {}
}

function Get-EffectiveMode {
    param($Config)
    $destDict = Join-Path $App20Dir "korean_dict.json"
    if (Test-Path -LiteralPath $destDict) {
        try {
            $raw = [System.IO.File]::ReadAllText($destDict, [System.Text.Encoding]::UTF8)
            $parsed = $raw | ConvertFrom-Json
            if ($parsed -and $parsed.mode) {
                return if ($parsed.mode -eq "off") { "off" } else { "korean" }
            }
        } catch {}
    }
    return if ($Config.mode -eq "off") { "off" } else { "korean" }
}

function Write-InstalledDict {
    param(
        [string]$SourceDictPath,
        [string]$Mode,
        [bool]$ShowUsageWidget,
        [string]$PatchVersion
    )
    $destDict = Join-Path $App20Dir "korean_dict.json"
    if (-not (Test-Path -LiteralPath $SourceDictPath)) { return }
    $normalizedMode = if ($Mode -eq "off") { "off" } else { "korean" }
    $usageBoolStr   = if ($ShowUsageWidget) { "true" } else { "false" }

    $dictRaw = [System.IO.File]::ReadAllText($SourceDictPath, [System.Text.Encoding]::UTF8)
    $dictJson = [regex]::Replace($dictRaw, '("mode"\s*:\s*")[^"]*(")', ('${1}' + $normalizedMode + '${2}'), 1)
    if ($dictJson -match '"showUsageWidget"\s*:') {
        $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*)(true|false)', ('${1}' + $usageBoolStr), 1)
    } else {
        $dictJson = [regex]::Replace($dictJson, '("mode"\s*:\s*"[^"]*",?)', ('$1' + "`n  `"showUsageWidget`": " + $usageBoolStr + ","), 1)
    }
    if ($dictJson -match '"patchVersion"\s*:') {
        $dictJson = [regex]::Replace($dictJson, '("patchVersion"\s*:\s*")[^"]*(")', ('${1}' + $PatchVersion + '${2}'), 1)
    } else {
        $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*(?:true|false),?)', ('$1' + "`n  `"patchVersion`": `"$PatchVersion`","), 1)
    }
    [System.IO.File]::WriteAllText($destDict, $dictJson, [System.Text.UTF8Encoding]::new($false))
}

function Invoke-BackgroundReleaseUpdate {
    param($Config)
    $currentVer = if ($Config.patchVersion) { [string]$Config.patchVersion } else { "1.4.7" }
    $tmpRoot = Join-Path $env:TEMP ("Hantigravity_BgUpdate_" + [Guid]::NewGuid().ToString("N"))
    $zipPath = Join-Path $tmpRoot "release.zip"
    $extDir  = Join-Path $tmpRoot "extracted"

    try {
        $headers = @{
            "User-Agent" = "Hantigravity-Watcher/$currentVer"
            "Accept"     = "application/vnd.github+json"
        }
        $rel = Invoke-RestMethod -Uri $ReleaseApiUrl -Headers $headers -TimeoutSec 10 -ErrorAction Stop
        if (-not $rel -or -not $rel.tag_name) { return $false }

        $remoteTag = ([string]$rel.tag_name).Trim()
        if ((Compare-SemVer $remoteTag $currentVer) -le 0) { return $false }

        $zipUrl = $null
        if ($rel.assets) {
            $zipAsset = $rel.assets | Where-Object { $_.name -match '\.zip$' } | Select-Object -First 1
            if ($zipAsset) { $zipUrl = $zipAsset.browser_download_url }
        }
        if (-not $zipUrl -and $rel.zipball_url) { $zipUrl = $rel.zipball_url }
        if (-not $zipUrl) { return $false }

        $newVer = ($remoteTag -replace '^v', '').Trim()
        Write-WatcherLog "New patch release detected: $currentVer -> $newVer. Downloading..."

        New-Item -ItemType Directory -Path $extDir -Force | Out-Null
        Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath -Headers $headers -UseBasicParsing -TimeoutSec 30 -ErrorAction Stop
        [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extDir)

        $newDict = Get-ChildItem -Path $extDir -Filter "korean_dict.json" -Recurse -File | Select-Object -First 1
        if (-not $newDict) {
            Write-WatcherLog "Background update aborted: korean_dict.json not found in archive."
            return $false
        }
        $srcPatchDir = $newDict.DirectoryName

        # Update watcher runtime files in %LOCALAPPDATA%\Hantigravity
        foreach ($fName in @("patch_asar.js", "standalone_injector.js", "korean_dict.json", "auto_watcher.ps1", "launch_watcher.vbs")) {
            $cand = Join-Path $srcPatchDir $fName
            if (Test-Path -LiteralPath $cand) {
                Copy-Item -LiteralPath $cand -Destination (Join-Path $RuntimeDir $fName) -Force
            }
        }
        $srcFont = Join-Path $srcPatchDir "fonts\PretendardVariable.woff2"
        if (Test-Path -LiteralPath $srcFont) {
            $rtFontDir = Join-Path $RuntimeDir "fonts"
            if (-not (Test-Path -LiteralPath $rtFontDir)) {
                New-Item -ItemType Directory -Path $rtFontDir -Force | Out-Null
            }
            try { Copy-Item -LiteralPath $srcFont -Destination (Join-Path $rtFontDir "PretendardVariable.woff2") -Force } catch {}
        }

        $effectiveMode = Get-EffectiveMode -Config $Config
        Save-WatcherConfig -Mode $effectiveMode -ShowUsageWidget ([bool]$Config.showUsageWidget) -AutoRepatch ([bool]$Config.autoRepatch) -PatchVersion $newVer

        # Live-update external resources in Antigravity without killing running app
        if (Test-Path -LiteralPath $App20Dir) {
            Write-InstalledDict -SourceDictPath $DictSrc -Mode $effectiveMode -ShowUsageWidget ([bool]$Config.showUsageWidget) -PatchVersion $newVer
            if (Test-Path -LiteralPath $InjectorSrc) {
                Copy-Item -LiteralPath $InjectorSrc -Destination (Join-Path $App20Dir "standalone_injector.js") -Force
            }
            if (Test-Path -LiteralPath $FontSrc) {
                $destFontDir = Join-Path $App20Dir "fonts"
                if (-not (Test-Path -LiteralPath $destFontDir)) {
                    New-Item -ItemType Directory -Path $destFontDir -Force | Out-Null
                }
                try { Copy-Item -LiteralPath $FontSrc -Destination (Join-Path $destFontDir "PretendardVariable.woff2") -Force } catch {}
            }
        }

        Write-WatcherLog "Background patch updated to v$newVer successfully."
        return $true
    } catch {
        Write-WatcherLog "Background release check skipped/failed: $($_.Exception.Message)"
        return $false
    } finally {
        Remove-Item -LiteralPath $tmpRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}

function Write-WatcherLog {
    param([string]$Message)
    try {
        if ((Test-Path $LogPath) -and ((Get-Item $LogPath).Length -gt 102400)) {
            $tail = Get-Content -LiteralPath $LogPath -Tail 100 -ErrorAction SilentlyContinue
            [System.IO.File]::WriteAllLines($LogPath, $tail, [System.Text.UTF8Encoding]::new($false))
        }
        $ts = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
        [System.IO.File]::AppendAllText($LogPath, "[$ts] $Message`r`n", [System.Text.UTF8Encoding]::new($false))
    } catch {}
}

function Read-WatcherConfig {
    $cfg = @{
        mode            = "korean"
        showUsageWidget = $true
        autoRepatch     = $true
        patchVersion    = "1.4.7"
    }
    if (-not (Test-Path $ConfigPath)) { return $cfg }
    try {
        $raw = [System.IO.File]::ReadAllText($ConfigPath, [System.Text.Encoding]::UTF8)
        $parsed = $raw | ConvertFrom-Json
        if ($parsed) {
            if ($parsed.mode) { $cfg.mode = if ($parsed.mode -eq "off") { "off" } else { "korean" } }
            if ($null -ne $parsed.showUsageWidget) { $cfg.showUsageWidget = [bool]$parsed.showUsageWidget }
            if ($null -ne $parsed.autoRepatch) { $cfg.autoRepatch = [bool]$parsed.autoRepatch }
            if ($parsed.patchVersion) { $cfg.patchVersion = [string]$parsed.patchVersion }
        }
    } catch {}
    return $cfg
}

function Invoke-NodeRun {
    param([string[]]$Arguments)
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $exe = if ($nodeCmd) { $nodeCmd.Source } elseif (Test-Path $App20Exe) { $App20Exe } else { return @{ Code = 1; Output = "Runtime not found" } }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = ($Arguments | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -join ' '
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    $psi.StandardErrorEncoding = [System.Text.Encoding]::UTF8
    if (-not $nodeCmd) {
        $psi.EnvironmentVariables["ELECTRON_RUN_AS_NODE"] = "1"
        $psi.EnvironmentVariables["ELECTRON_NO_ASAR"] = "1"
    }

    $proc = [System.Diagnostics.Process]::Start($psi)
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    return @{
        Code   = [int]$proc.ExitCode
        Output = ($stdout + "`n" + $stderr).Trim()
        Stdout = $stdout.Trim()
    }
}

function Get-AsarSignature {
    if (-not (Test-Path $TargetAsar)) { return "" }
    try {
        $fi = Get-Item -LiteralPath $TargetAsar -ErrorAction Stop
        return "$($fi.Length)|$($fi.LastWriteTimeUtc.Ticks)"
    } catch {
        return ""
    }
}

function Wait-AsarStable {
    $prevSig = ""
    for ($i = 0; $i -lt 15; $i++) {
        $curSig = Get-AsarSignature
        if (-not [string]::IsNullOrEmpty($curSig) -and ($curSig -eq $prevSig)) {
            return $true
        }
        $prevSig = $curSig
        Start-Sleep -Seconds 2
    }
    return (Test-Path $TargetAsar)
}

function Invoke-SilentRepatch {
    param($Config)

    if (-not (Test-Path $TargetAsar) -or -not (Test-Path $PatcherJs)) {
        return $false
    }

    $wasRunning = [bool](Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue)

    if ($wasRunning) {
        Stop-Process -Name "Antigravity" -Force -ErrorAction SilentlyContinue
        for ($i = 0; $i -lt 20; $i++) {
            if (-not (Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue)) { break }
            Start-Sleep -Milliseconds 300
        }
        Start-Sleep -Milliseconds 500
    }

    try {
        Copy-Item -LiteralPath $TargetAsar -Destination $BackupAsar -Force

        $destDict = Join-Path $App20Dir "korean_dict.json"
        if (Test-Path $DictSrc) {
            $normalizedMode = if ($Config.mode -eq "off") { "off" } else { "korean" }
            $usageBoolStr   = if ($Config.showUsageWidget) { "true" } else { "false" }
            $patchVer       = $Config.patchVersion

            $dictRaw = [System.IO.File]::ReadAllText($DictSrc, [System.Text.Encoding]::UTF8)
            $dictJson = [regex]::Replace($dictRaw, '("mode"\s*:\s*")[^"]*(")', ('${1}' + $normalizedMode + '${2}'), 1)
            if ($dictJson -match '"showUsageWidget"\s*:') {
                $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*)(true|false)', ('${1}' + $usageBoolStr), 1)
            } else {
                $dictJson = [regex]::Replace($dictJson, '("mode"\s*:\s*"[^"]*",?)', ('$1' + "`n  `"showUsageWidget`": " + $usageBoolStr + ","), 1)
            }
            if ($dictJson -match '"patchVersion"\s*:') {
                $dictJson = [regex]::Replace($dictJson, '("patchVersion"\s*:\s*")[^"]*(")', ('${1}' + $patchVer + '${2}'), 1)
            } else {
                $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*(?:true|false),?)', ('$1' + "`n  `"patchVersion`": `"$patchVer`","), 1)
            }
            [System.IO.File]::WriteAllText($destDict, $dictJson, [System.Text.UTF8Encoding]::new($false))
        }

        if (Test-Path $InjectorSrc) {
            Copy-Item -LiteralPath $InjectorSrc -Destination (Join-Path $App20Dir "standalone_injector.js") -Force
        }

        if (Test-Path $FontSrc) {
            $destFontDir = Join-Path $App20Dir "fonts"
            if (-not (Test-Path $destFontDir)) {
                New-Item -ItemType Directory -Path $destFontDir -Force | Out-Null
            }
            Copy-Item -LiteralPath $FontSrc -Destination (Join-Path $destFontDir "PretendardVariable.woff2") -Force
        }

        $patchArgs = @(
            $PatcherJs,
            "--input", $BackupAsar,
            "--output", $TargetAsar,
            "--injector", $InjectorSrc,
            "--dict", $destDict
        )
        if (Test-Path $FontSrc) {
            $patchArgs += @("--font", $FontSrc)
        }

        $res = Invoke-NodeRun -Arguments $patchArgs
        if ($res.Code -ne 0) {
            Write-WatcherLog "Auto-repatch failed: $($res.Output)"
            if (Test-Path $BackupAsar) {
                Copy-Item -LiteralPath $BackupAsar -Destination $TargetAsar -Force
            }
            return $false
        }

        Write-WatcherLog "Auto-repatch succeeded ($($res.Stdout))"

        if ($wasRunning -and (Test-Path $App20Exe)) {
            Start-Process -FilePath $App20Exe
        }
        return $true
    } catch {
        Write-WatcherLog "Auto-repatch exception: $($_.Exception.Message)"
        if (Test-Path $BackupAsar) {
            Copy-Item -LiteralPath $BackupAsar -Destination $TargetAsar -Force
        }
        return $false
    }
}

try {
    [System.IO.File]::WriteAllText($PidPath, "$PID", [System.Text.UTF8Encoding]::new($false))
    Write-WatcherLog "Watcher started (PID=$PID)"

    $lastCheckedSig      = ""
    $failedSig           = ""
    $nextUpdateCheckUtc  = [DateTime]::UtcNow.AddSeconds(60)

    while ($true) {
        $cfg = Read-WatcherConfig
        if (-not $cfg.autoRepatch) {
            Write-WatcherLog "autoRepatch disabled in config. Exiting."
            break
        }

        if ([DateTime]::UtcNow -ge $nextUpdateCheckUtc) {
            $nextUpdateCheckUtc = [DateTime]::UtcNow.AddSeconds($UpdateCheckIntervalSec)
            $updated = Invoke-BackgroundReleaseUpdate -Config $cfg
            if ($updated) {
                $cfg = Read-WatcherConfig
            }
        }

        if (Test-Path $TargetAsar) {
            $sig = Get-AsarSignature
            $dictExists = Test-Path (Join-Path $App20Dir "korean_dict.json")

            if ((-not [string]::IsNullOrEmpty($sig)) -and (($sig -ne $lastCheckedSig) -or (-not $dictExists))) {
                if ($sig -ne $failedSig) {
                    $chk = Invoke-NodeRun -Arguments @($PatcherJs, "--input", $TargetAsar, "--check-patched")
                    $info = $null
                    try { $info = $chk.Stdout | ConvertFrom-Json } catch {}

                    if ($info -and (-not [bool]$info.patched)) {
                        Write-WatcherLog "Detected unpatched Antigravity v$($info.version). Waiting for update to settle..."
                        if (Wait-AsarStable) {
                            $cfg = Read-WatcherConfig
                            if ($cfg.autoRepatch) {
                                $ok = Invoke-SilentRepatch -Config $cfg
                                if ($ok) {
                                    $lastCheckedSig = Get-AsarSignature
                                    $failedSig = ""
                                } else {
                                    $failedSig = Get-AsarSignature
                                }
                            }
                        }
                    } elseif ($info -and [bool]$info.patched) {
                        $lastCheckedSig = $sig
                    }
                }
            }
        }

        Start-Sleep -Seconds 5
    }
} finally {
    try {
        if ((Test-Path $PidPath) -and ([System.IO.File]::ReadAllText($PidPath).Trim() -eq "$PID")) {
            Remove-Item -LiteralPath $PidPath -Force -ErrorAction SilentlyContinue
        }
    } catch {}
    try { $mutex.ReleaseMutex() } catch {}
    try { $mutex.Dispose() } catch {}
}
