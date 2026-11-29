#requires -Version 5.1
param(
    [switch]$PostUpdate
)

Add-Type -AssemblyName PresentationFramework
Add-Type -AssemblyName PresentationCore
Add-Type -AssemblyName WindowsBase
Add-Type -AssemblyName System.IO.Compression.FileSystem

try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
} catch {}

$PatchAppVersion = "1.3.1"
$GitHubRepo      = "cordmin/Hantigravity"
$ReleaseApiUrl   = "https://api.github.com/repos/$GitHubRepo/releases/latest"
$script:IsPostUpdate = [bool]$PostUpdate
$script:IsUpdating   = $false

$PatchDir    = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir     = Split-Path -Parent $PatchDir
$PatcherJs   = Join-Path $PatchDir "patch_asar.js"
$InjectorSrc = Join-Path $PatchDir "standalone_injector.js"
$DictCurrent = Join-Path $PatchDir "korean_dict.json"
$FontSrc     = Join-Path $PatchDir "fonts\PretendardVariable.woff2"
$LicenseFile = Join-Path $PatchDir "LICENSE"
$OflFile     = Join-Path $PatchDir "fonts\OFL.txt"

$App20Root   = Join-Path $env:LOCALAPPDATA "Programs\Antigravity"
$App20Dir    = Join-Path $App20Root "resources"
$App20Exe    = Join-Path $App20Root "Antigravity.exe"
$TargetAsar  = Join-Path $App20Dir "app.asar"
$BackupAsar  = Join-Path $App20Dir "app.asar.original.bak"

$IdeDir      = Join-Path $env:LOCALAPPDATA "Programs\Antigravity IDE"
$IdeExtDir   = Join-Path $IdeDir "resources\app\extensions\antigravity"
$IdeArgv     = Join-Path $env:USERPROFILE ".antigravity-ide\argv.json"

function Invoke-PatcherCapture {
    param([string[]]$Arguments)
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $exe = if ($nodeCmd) { $nodeCmd.Source } elseif (Test-Path $App20Exe) { $App20Exe } else { return "" }

    $psi = New-Object System.Diagnostics.ProcessStartInfo
    $psi.FileName = $exe
    $psi.Arguments = ($Arguments | ForEach-Object { '"' + ($_ -replace '"', '\"') + '"' }) -join ' '
    $psi.UseShellExecute = $false
    $psi.RedirectStandardOutput = $true
    $psi.RedirectStandardError = $true
    $psi.CreateNoWindow = $true
    $psi.StandardOutputEncoding = [System.Text.Encoding]::UTF8
    if (-not $nodeCmd) {
        $psi.EnvironmentVariables["ELECTRON_RUN_AS_NODE"] = "1"
    }

    $proc = [System.Diagnostics.Process]::Start($psi)
    $out = $proc.StandardOutput.ReadToEnd()
    $proc.WaitForExit()
    return $out.Trim()
}

function Invoke-PatcherRun {
    param([string[]]$Arguments)
    $nodeCmd = Get-Command node -ErrorAction SilentlyContinue
    $exe = if ($nodeCmd) { $nodeCmd.Source } elseif (Test-Path $App20Exe) { $App20Exe } else { return @{ Code = 1; Output = "Node.js 또는 Antigravity.exe를 찾을 수 없습니다." } }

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
    }

    $proc = [System.Diagnostics.Process]::Start($psi)
    $stdout = $proc.StandardOutput.ReadToEnd()
    $stderr = $proc.StandardError.ReadToEnd()
    $proc.WaitForExit()
    return @{
        Code   = [int]$proc.ExitCode
        Output = ($stdout + "`n" + $stderr).Trim()
    }
}

function Get-InstalledPatchVersion {
    $installedDict = Join-Path $App20Dir "korean_dict.json"
    if (-not (Test-Path $installedDict)) { return "" }
    try {
        $raw = [System.IO.File]::ReadAllText($installedDict, [System.Text.Encoding]::UTF8)
        if ($raw -match '"patchVersion"\s*:\s*"([^"]*)"') {
            return $Matches[1]
        }
    } catch {}
    return ""
}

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

function Get-AntigravityStatus {
    if (-not (Test-Path $TargetAsar)) {
        return @{
            Installed             = $false
            Version               = "-"
            Patched               = $false
            PatchVersion          = "none"
            InstalledPatchVersion = ""
            HasBackup             = (Test-Path $BackupAsar)
        }
    }
    $raw = Invoke-PatcherCapture -Arguments @($PatcherJs, "--input", $TargetAsar, "--check-patched")
    $info = $null
    try { $info = $raw | ConvertFrom-Json } catch {}
    return @{
        Installed             = $true
        Version               = if ($info -and $info.version) { $info.version } else { "알 수 없음" }
        Patched               = if ($info) { [bool]$info.patched } else { $false }
        PatchVersion          = if ($info -and $info.patchVersion) { $info.patchVersion } else { "none" }
        InstalledPatchVersion = (Get-InstalledPatchVersion)
        HasBackup             = (Test-Path $BackupAsar)
    }
}

function Stop-AntigravityProcesses {
    foreach ($pName in @("Antigravity", "Antigravity IDE")) {
        $running = Get-Process -Name $pName -ErrorAction SilentlyContinue
        if ($running) {
            Stop-Process -Name $pName -Force -ErrorAction SilentlyContinue
        }
    }
    for ($i = 0; $i -lt 15; $i++) {
        $still = Get-Process -Name "Antigravity" -ErrorAction SilentlyContinue
        if (-not $still) { break }
        Start-Sleep -Milliseconds 300
    }
    Start-Sleep -Milliseconds 400
}

function Invoke-ApplyPatch {
    param(
        [string]$Mode,
        [bool]$ShowUsageWidget = $true
    )

    $normalizedMode = if ($Mode -eq "off") { "off" } else { "korean" }
    $usageBoolStr   = if ($ShowUsageWidget) { "true" } else { "false" }

    Stop-AntigravityProcesses

    if (-not (Test-Path $TargetAsar)) {
        return @{ Success = $false; Message = "Antigravity 설치 경로를 찾을 수 없습니다.`n($App20Root)" }
    }

    $status = Get-AntigravityStatus
    if ((-not $status.Patched) -or (-not (Test-Path $BackupAsar))) {
        Copy-Item -LiteralPath $TargetAsar -Destination $BackupAsar -Force
    }

    # Copy dictionary with chosen default startup mode & usage widget setting
    # Use regex replacement instead of ConvertFrom-Json because PS 5.1 rejects case-variant JSON keys
    $destDict = Join-Path $App20Dir "korean_dict.json"
    if (Test-Path $DictCurrent) {
        $dictRaw = [System.IO.File]::ReadAllText($DictCurrent, [System.Text.Encoding]::UTF8)
        $dictJson = [regex]::Replace($dictRaw, '("mode"\s*:\s*")[^"]*(")', ('${1}' + $normalizedMode + '${2}'), 1)
        if ($dictJson -match '"showUsageWidget"\s*:') {
            $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*)(true|false)', ('${1}' + $usageBoolStr), 1)
        } else {
            $dictJson = [regex]::Replace($dictJson, '("mode"\s*:\s*"[^"]*",?)', ('$1' + "`n  `"showUsageWidget`": " + $usageBoolStr + ","), 1)
        }
        if ($dictJson -match '"patchVersion"\s*:') {
            $dictJson = [regex]::Replace($dictJson, '("patchVersion"\s*:\s*")[^"]*(")', ('${1}' + $PatchAppVersion + '${2}'), 1)
        } else {
            $dictJson = [regex]::Replace($dictJson, '("showUsageWidget"\s*:\s*(?:true|false),?)', ('$1' + "`n  `"patchVersion`": `"$PatchAppVersion`","), 1)
        }
        [System.IO.File]::WriteAllText($destDict, $dictJson, [System.Text.UTF8Encoding]::new($false))
    }

    if (Test-Path $InjectorSrc) {
        Copy-Item -LiteralPath $InjectorSrc -Destination (Join-Path $App20Dir "standalone_injector.js") -Force
    }

    # Copy bundled Pretendard Variable font (SIL OFL 1.1)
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

    $res = Invoke-PatcherRun -Arguments $patchArgs

    if ($res.Code -ne 0) {
        if (Test-Path $BackupAsar) {
            Copy-Item -LiteralPath $BackupAsar -Destination $TargetAsar -Force
        }
        return @{ Success = $false; Message = "패치 적용 중 오류가 발생하여 원본으로 복원했습니다.`n`n$($res.Output)" }
    }

    # Optional Antigravity IDE support
    if ((Test-Path $IdeDir) -and (Test-Path $IdeExtDir)) {
        $cascadeHtml = Join-Path $IdeExtDir "cascade-panel.html"
        $cascadeBak  = Join-Path $IdeExtDir "cascade-panel.html.bak"
        if ((Test-Path $cascadeHtml) -and (-not (Test-Path $cascadeBak))) {
            Copy-Item -LiteralPath $cascadeHtml -Destination $cascadeBak -Force
        }
        if (Test-Path $InjectorSrc) {
            Copy-Item -LiteralPath $InjectorSrc -Destination (Join-Path $IdeExtDir "standalone_injector.js") -Force
        }
        $htmlContent = "<!doctype html>`n<html>`n  <body style=`"margin: 0`">`n    <div id=`"react-app`" class=`"react-app-container`"></div>`n    <script src=`"./standalone_injector.js`"></script>`n  </body>`n</html>`n"
        [System.IO.File]::WriteAllText($cascadeHtml, $htmlContent, [System.Text.UTF8Encoding]::new($false))
        $ideCfgDir = Join-Path $env:USERPROFILE ".antigravity-ide"
        if ((Test-Path $ideCfgDir) -and (-not (Test-Path $IdeArgv))) {
            [System.IO.File]::WriteAllText($IdeArgv, "{`n    `"locale`": `"ko`"`n}`n", [System.Text.UTF8Encoding]::new($false))
        }
    }

    # Always auto-launch Antigravity after patching
    if (Test-Path $App20Exe) {
        Start-Process -FilePath $App20Exe
    }

    $modeLabel = if ($normalizedMode -eq "off") { "English 시작" } else { "한국어 시작" }
    return @{ Success = $true; Message = "Antigravity v$($status.Version) 한글 패치(v$PatchAppVersion)가 완료되었습니다! ($modeLabel)" }
}

function Invoke-RestoreOriginal {
    Stop-AntigravityProcesses

    $restored = $false
    if (Test-Path $BackupAsar) {
        Copy-Item -LiteralPath $BackupAsar -Destination $TargetAsar -Force
        Remove-Item -LiteralPath (Join-Path $App20Dir "korean_dict.json") -Force -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath (Join-Path $App20Dir "standalone_injector.js") -Force -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath (Join-Path $App20Dir "fonts\PretendardVariable.woff2") -Force -ErrorAction SilentlyContinue
        $destFontDir = Join-Path $App20Dir "fonts"
        if ((Test-Path $destFontDir) -and ((Get-ChildItem -LiteralPath $destFontDir -ErrorAction SilentlyContinue | Measure-Object).Count -eq 0)) {
            Remove-Item -LiteralPath $destFontDir -Force -ErrorAction SilentlyContinue
        }
        $restored = $true
    }

    $cascadeBak  = Join-Path $IdeExtDir "cascade-panel.html.bak"
    $cascadeHtml = Join-Path $IdeExtDir "cascade-panel.html"
    if (Test-Path $cascadeBak) {
        Copy-Item -LiteralPath $cascadeBak -Destination $cascadeHtml -Force
        Remove-Item -LiteralPath $cascadeBak -Force -ErrorAction SilentlyContinue
        Remove-Item -LiteralPath (Join-Path $IdeExtDir "standalone_injector.js") -Force -ErrorAction SilentlyContinue
        $restored = $true
    }

    if ($restored) {
        return @{ Success = $true; Message = "영문 원본 상태로 깔끔하게 복원되었습니다." }
    }
    return @{ Success = $false; Message = "복원할 원본 백업 파일(app.asar.original.bak)이 없습니다.`n이미 원본 상태이거나 패치가 적용되지 않았습니다." }
}

# Build WPF Main Window (AllowsTransparency + rounded Border + DragMove: crisp corners, zero black bottom bar, no PowerShell icon)
[xml]$xaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="안티그래비티 한글 패치 v$PatchAppVersion"
        Width="504" SizeToContent="Height"
        WindowStartupLocation="CenterScreen"
        WindowStyle="None"
        AllowsTransparency="True"
        ResizeMode="CanMinimize"
        Background="Transparent"
        FontFamily="Malgun Gothic, Segoe UI">
    <Window.Resources>
        <LinearGradientBrush x:Key="GeminiGradientBrush" StartPoint="0,0.5" EndPoint="1,0.5">
            <GradientStop Color="#4285F4" Offset="0.0"/>
            <GradientStop Color="#6E6BF5" Offset="0.52"/>
            <GradientStop Color="#9B72CB" Offset="1.0"/>
        </LinearGradientBrush>
        <LinearGradientBrush x:Key="GeminiGradientHoverBrush" StartPoint="0,0.5" EndPoint="1,0.5">
            <GradientStop Color="#3367D6" Offset="0.0"/>
            <GradientStop Color="#5B58E6" Offset="0.52"/>
            <GradientStop Color="#865AB8" Offset="1.0"/>
        </LinearGradientBrush>
        <Style x:Key="TitleBarControlButton" TargetType="Button">
            <Setter Property="Width" Value="42"/>
            <Setter Property="Height" Value="36"/>
            <Setter Property="Background" Value="Transparent"/>
            <Setter Property="Foreground" Value="#334155"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontSize" Value="12"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#E2E8F0"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="TitleBarCloseButton" TargetType="Button" BasedOn="{StaticResource TitleBarControlButton}">
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" CornerRadius="0,10,0,0">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#E81123"/>
                                <Setter Property="Foreground" Value="#FFFFFF"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="LicenseBadgeButton" TargetType="Button">
            <Setter Property="Background" Value="#F1F5F9"/>
            <Setter Property="Foreground" Value="#475569"/>
            <Setter Property="BorderBrush" Value="#CBD5E1"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="FontSize" Value="9.5"/>
            <Setter Property="FontWeight" Value="Bold"/>
            <Setter Property="Padding" Value="7,2"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="{TemplateBinding BorderThickness}" CornerRadius="6" Padding="{TemplateBinding Padding}" SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#E2E8F0"/>
                                <Setter Property="Foreground" Value="#0F172A"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="PrimaryRoundedButton" TargetType="Button">
            <Setter Property="Background" Value="{StaticResource GeminiGradientBrush}"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="FontSize" Value="14"/>
            <Setter Property="FontWeight" Value="Bold"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" CornerRadius="10" SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="{StaticResource GeminiGradientHoverBrush}"/>
                            </Trigger>
                            <Trigger Property="IsEnabled" Value="False">
                                <Setter TargetName="Bd" Property="Opacity" Value="0.55"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="SecondaryRoundedButton" TargetType="Button">
            <Setter Property="Background" Value="#FFFFFF"/>
            <Setter Property="Foreground" Value="#334155"/>
            <Setter Property="FontSize" Value="13.5"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="BorderBrush" Value="#CBD5E1"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="{TemplateBinding BorderThickness}" CornerRadius="10" SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#F1F5F9"/>
                            </Trigger>
                            <Trigger Property="IsEnabled" Value="False">
                                <Setter TargetName="Bd" Property="Opacity" Value="0.55"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
    </Window.Resources>

    <Border Margin="12" CornerRadius="10" BorderBrush="#CBD5E1" BorderThickness="1" Background="#F8FAFC" SnapsToDevicePixels="True">
        <Border.Effect>
            <DropShadowEffect BlurRadius="16" ShadowDepth="3" Opacity="0.18" Color="#0F172A"/>
        </Border.Effect>
        <Grid>
            <Grid.RowDefinitions>
                <RowDefinition Height="36"/>
                <RowDefinition Height="Auto"/>
            </Grid.RowDefinitions>

            <!-- Custom Title Bar (Draggable, No PowerShell Icon + LICENSES Badge) -->
            <Border x:Name="TitleBarArea" Grid.Row="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="0,0,0,1" CornerRadius="10,10,0,0">
                <Grid>
                    <Grid.ColumnDefinitions>
                        <ColumnDefinition Width="*"/>
                        <ColumnDefinition Width="Auto"/>
                    </Grid.ColumnDefinitions>
                    <StackPanel Grid.Column="0" Orientation="Horizontal" VerticalAlignment="Center" Margin="14,0,0,0">
                        <TextBlock Text="안티그래비티 한글 패치 v$PatchAppVersion" FontSize="12" Foreground="#0F172A" VerticalAlignment="Center"/>
                        <Button x:Name="BtnLicenses" Content="LICENSES" Margin="8,0,0,0" VerticalAlignment="Center" Style="{StaticResource LicenseBadgeButton}" ToolTip="오픈소스 라이선스 및 원 저작자 정보 보기"/>
                    </StackPanel>
                    <StackPanel Grid.Column="1" Orientation="Horizontal">
                        <Button x:Name="BtnMinimize" Content="&#x2014;" Style="{StaticResource TitleBarControlButton}" ToolTip="최소화"/>
                        <Button x:Name="BtnClose" Content="&#x2715;" Style="{StaticResource TitleBarCloseButton}" ToolTip="닫기"/>
                    </StackPanel>
                </Grid>
            </Border>

            <!-- Main Body -->
            <Grid Grid.Row="1" Margin="22">
                <Grid.RowDefinitions>
                    <RowDefinition Height="Auto"/>
                    <RowDefinition Height="Auto"/>
                    <RowDefinition Height="Auto"/>
                    <RowDefinition Height="Auto"/>
                </Grid.RowDefinitions>

                <!-- Header -->
                <StackPanel Grid.Row="0" Margin="0,2,0,16">
                    <TextBlock Text="구글아, 언제 한글 지원해줄거니?" FontSize="20" FontWeight="Bold" Foreground="#0F172A" HorizontalAlignment="Center" TextAlignment="Center"/>
                </StackPanel>

                <!-- Status Card -->
                <Border Grid.Row="1" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" CornerRadius="10" Padding="14,13" Margin="0,0,0,14">
                    <Grid>
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="*"/>
                            <ColumnDefinition Width="Auto"/>
                        </Grid.ColumnDefinitions>
                        <TextBlock x:Name="TxtVersion" Grid.Column="0" Text="안티그래비티 버전 감지 중..." FontSize="14" FontWeight="Bold" Foreground="#1E293B" VerticalAlignment="Center"/>
                        <Border x:Name="BadgeBorder" Grid.Column="1" VerticalAlignment="Center" CornerRadius="14" Padding="14,6" Background="#E2E8F0">
                            <TextBlock x:Name="TxtPatchBadge" Text="확인 중" FontSize="12.5" FontWeight="SemiBold" Foreground="#475569"/>
                        </Border>
                    </Grid>
                </Border>

                <!-- Two-Column Settings Cards -->
                <Grid Grid.Row="2" Margin="0,0,0,16">
                    <Grid.ColumnDefinitions>
                        <ColumnDefinition Width="*"/>
                        <ColumnDefinition Width="12"/>
                        <ColumnDefinition Width="*"/>
                    </Grid.ColumnDefinitions>

                    <!-- Start Language Card -->
                    <Border Grid.Column="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" CornerRadius="10" Padding="14">
                        <StackPanel>
                            <TextBlock Text="기본 시작 언어" FontSize="13" FontWeight="Bold" Foreground="#1E293B" Margin="0,0,0,10"/>
                            <RadioButton x:Name="RbKorean" GroupName="StartLang" IsChecked="True" Margin="0,0,0,8" FontSize="13" FontWeight="SemiBold" Foreground="#0F172A" Content="한국어 (권장)"/>
                            <RadioButton x:Name="RbEnglish" GroupName="StartLang" FontSize="13" FontWeight="SemiBold" Foreground="#0F172A" Content="English"/>
                        </StackPanel>
                    </Border>

                    <!-- Model Usage Widget Card -->
                    <Border Grid.Column="2" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" CornerRadius="10" Padding="14">
                        <StackPanel>
                            <TextBlock Text="모델 사용량 위젯" FontSize="13" FontWeight="Bold" Foreground="#1E293B" Margin="0,0,0,10"/>
                            <RadioButton x:Name="RbUsageOn" GroupName="UsageWidget" IsChecked="True" Margin="0,0,0,8" FontSize="13" FontWeight="SemiBold" Foreground="#0F172A" Content="사용"/>
                            <RadioButton x:Name="RbUsageOff" GroupName="UsageWidget" FontSize="13" FontWeight="SemiBold" Foreground="#0F172A" Content="미사용"/>
                        </StackPanel>
                    </Border>
                </Grid>

                <!-- Buttons -->
                <Grid Grid.Row="3">
                    <Grid.ColumnDefinitions>
                        <ColumnDefinition Width="1.35*"/>
                        <ColumnDefinition Width="10"/>
                        <ColumnDefinition Width="*"/>
                    </Grid.ColumnDefinitions>
                    <Button x:Name="BtnPatch" Grid.Column="0" Content="한글 패치 실행" Height="44" Style="{StaticResource PrimaryRoundedButton}"/>
                    <Button x:Name="BtnRestore" Grid.Column="2" Content="원본 상태 복원" Height="44" Style="{StaticResource SecondaryRoundedButton}"/>
                </Grid>
            </Grid>
        </Grid>
    </Border>
</Window>
"@

$reader = New-Object System.Xml.XmlNodeReader $xaml
$window = [Windows.Markup.XamlReader]::Load($reader)

$titleBarArea  = $window.FindName("TitleBarArea")
$btnLicenses   = $window.FindName("BtnLicenses")
$btnMinimize   = $window.FindName("BtnMinimize")
$btnClose      = $window.FindName("BtnClose")
$txtVersion    = $window.FindName("TxtVersion")
$txtPatchBadge = $window.FindName("TxtPatchBadge")
$badgeBorder   = $window.FindName("BadgeBorder")
$rbKorean      = $window.FindName("RbKorean")
$rbEnglish     = $window.FindName("RbEnglish")
$rbUsageOn     = $window.FindName("RbUsageOn")
$rbUsageOff    = $window.FindName("RbUsageOff")
$btnPatch      = $window.FindName("BtnPatch")
$btnRestore    = $window.FindName("BtnRestore")

$brushConv     = New-Object System.Windows.Media.BrushConverter
$geminiBrush   = $window.FindResource("GeminiGradientBrush")

$titleBarArea.Add_MouseLeftButtonDown({
    param($s, $e)
    if ($e.LeftButton -eq [System.Windows.Input.MouseButtonState]::Pressed) {
        try { $window.DragMove() } catch {}
    }
})
$btnMinimize.Add_Click({ $window.WindowState = [System.Windows.WindowState]::Minimized })
$btnClose.Add_Click({ $window.Close() })

function Show-CustomDialog {
    param(
        [string]$Title,
        [string]$Message,
        [ValidateSet("OK", "YesNo")]
        [string]$Buttons = "OK",
        [ValidateSet("Question", "Success", "Information", "Warning", "Error")]
        [string]$Icon = "Information",
        [string]$PrimaryText = "",
        [string]$SecondaryText = ""
    )

    if ([string]::IsNullOrWhiteSpace($PrimaryText)) {
        $PrimaryText = if ($Buttons -eq "YesNo") { "예" } else { "확인" }
    }
    if ([string]::IsNullOrWhiteSpace($SecondaryText)) {
        $SecondaryText = "아니요"
    }

    $iconPathData = switch ($Icon) {
        "Question" { "M9.09,9A3,3 0 0,1 12,6A3,3 0 0,1 15,9C15,10.5 13.5,11.2 12.6,11.9C12.2,12.2 12,12.6 12,13.5V14 M12,17.5V17.6" }
        "Success"  { "M6,12.5L10.2,16.5L18,8.5" }
        "Warning"  { "M12,7.5V13.5 M12,17V17.1" }
        "Error"    { "M8,8L16,16 M16,8L8,16" }
        default    { "M12,11V16.5 M12,7.5V7.6" }
    }

    [xml]$dlgXaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Width="500" SizeToContent="Height"
        WindowStartupLocation="CenterOwner"
        WindowStyle="None"
        AllowsTransparency="True"
        ResizeMode="NoResize"
        ShowInTaskbar="False"
        Background="Transparent"
        FontFamily="Malgun Gothic, Segoe UI">
    <Window.Resources>
        <LinearGradientBrush x:Key="DlgGeminiGradient" StartPoint="0,0.5" EndPoint="1,0.5">
            <GradientStop Color="#4285F4" Offset="0.0"/>
            <GradientStop Color="#6E6BF5" Offset="0.52"/>
            <GradientStop Color="#9B72CB" Offset="1.0"/>
        </LinearGradientBrush>
        <LinearGradientBrush x:Key="DlgGeminiGradientHover" StartPoint="0,0.5" EndPoint="1,0.5">
            <GradientStop Color="#3367D6" Offset="0.0"/>
            <GradientStop Color="#5B58E6" Offset="0.52"/>
            <GradientStop Color="#865AB8" Offset="1.0"/>
        </LinearGradientBrush>
        <Style x:Key="DlgCloseButton" TargetType="Button">
            <Setter Property="Width" Value="42"/>
            <Setter Property="Height" Value="36"/>
            <Setter Property="Background" Value="Transparent"/>
            <Setter Property="Foreground" Value="#334155"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="FontSize" Value="12"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" CornerRadius="0,10,0,0">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#E81123"/>
                                <Setter Property="Foreground" Value="#FFFFFF"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="DlgPrimaryButton" TargetType="Button">
            <Setter Property="Background" Value="{StaticResource DlgGeminiGradient}"/>
            <Setter Property="Foreground" Value="#FFFFFF"/>
            <Setter Property="FontSize" Value="13"/>
            <Setter Property="FontWeight" Value="Bold"/>
            <Setter Property="BorderThickness" Value="0"/>
            <Setter Property="Padding" Value="20,0"/>
            <Setter Property="MinWidth" Value="92"/>
            <Setter Property="Height" Value="38"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" CornerRadius="10" Padding="{TemplateBinding Padding}" SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="{StaticResource DlgGeminiGradientHover}"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
        <Style x:Key="DlgSecondaryButton" TargetType="Button">
            <Setter Property="Background" Value="#FFFFFF"/>
            <Setter Property="Foreground" Value="#334155"/>
            <Setter Property="FontSize" Value="13"/>
            <Setter Property="FontWeight" Value="SemiBold"/>
            <Setter Property="BorderBrush" Value="#CBD5E1"/>
            <Setter Property="BorderThickness" Value="1"/>
            <Setter Property="Padding" Value="20,0"/>
            <Setter Property="MinWidth" Value="92"/>
            <Setter Property="Height" Value="38"/>
            <Setter Property="Cursor" Value="Hand"/>
            <Setter Property="Template">
                <Setter.Value>
                    <ControlTemplate TargetType="Button">
                        <Border x:Name="Bd" Background="{TemplateBinding Background}" BorderBrush="{TemplateBinding BorderBrush}" BorderThickness="{TemplateBinding BorderThickness}" CornerRadius="10" Padding="{TemplateBinding Padding}" SnapsToDevicePixels="True">
                            <ContentPresenter HorizontalAlignment="Center" VerticalAlignment="Center"/>
                        </Border>
                        <ControlTemplate.Triggers>
                            <Trigger Property="IsMouseOver" Value="True">
                                <Setter TargetName="Bd" Property="Background" Value="#F1F5F9"/>
                            </Trigger>
                        </ControlTemplate.Triggers>
                    </ControlTemplate>
                </Setter.Value>
            </Setter>
        </Style>
    </Window.Resources>

    <Border Margin="12" CornerRadius="10" BorderBrush="#CBD5E1" BorderThickness="1" Background="#F8FAFC" SnapsToDevicePixels="True">
        <Border.Effect>
            <DropShadowEffect BlurRadius="16" ShadowDepth="3" Opacity="0.22" Color="#0F172A"/>
        </Border.Effect>
        <Grid>
            <Grid.RowDefinitions>
                <RowDefinition Height="36"/>
                <RowDefinition Height="Auto"/>
            </Grid.RowDefinitions>

            <!-- Custom Title Bar -->
            <Border x:Name="DlgTitleBar" Grid.Row="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="0,0,0,1" CornerRadius="10,10,0,0">
                <Grid>
                    <Grid.ColumnDefinitions>
                        <ColumnDefinition Width="*"/>
                        <ColumnDefinition Width="Auto"/>
                    </Grid.ColumnDefinitions>
                    <TextBlock x:Name="TxtDlgTitle" Grid.Column="0" FontSize="12" FontWeight="SemiBold" Foreground="#0F172A" VerticalAlignment="Center" Margin="14,0,8,0" TextTrimming="CharacterEllipsis"/>
                    <Button x:Name="BtnDlgClose" Grid.Column="1" Content="&#x2715;" Style="{StaticResource DlgCloseButton}" ToolTip="닫기"/>
                </Grid>
            </Border>

            <!-- Dialog Body -->
            <Grid Grid.Row="1" Margin="18,16,18,18">
                <Grid.RowDefinitions>
                    <RowDefinition Height="Auto"/>
                    <RowDefinition Height="Auto"/>
                </Grid.RowDefinitions>

                <!-- Message Card -->
                <Border Grid.Row="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" CornerRadius="10" Padding="15,15" Margin="0,0,0,14">
                    <Grid>
                        <Grid.ColumnDefinitions>
                            <ColumnDefinition Width="Auto"/>
                            <ColumnDefinition Width="*"/>
                        </Grid.ColumnDefinitions>
                        <Border x:Name="DlgIconBadge" Grid.Column="0" Width="38" Height="38" CornerRadius="19" BorderThickness="1" VerticalAlignment="Center" Margin="0,0,14,0">
                            <Viewbox Width="23" Height="23" HorizontalAlignment="Center" VerticalAlignment="Center">
                                <Canvas Width="24" Height="24">
                                    <Path x:Name="DlgIconPath" Data="$iconPathData" StrokeThickness="2.5" StrokeStartLineCap="Round" StrokeEndLineCap="Round" StrokeLineJoin="Round"/>
                                </Canvas>
                            </Viewbox>
                        </Border>
                        <ScrollViewer Grid.Column="1" MaxHeight="240" VerticalScrollBarVisibility="Auto" HorizontalScrollBarVisibility="Disabled" VerticalAlignment="Center">
                            <TextBlock x:Name="TxtDlgMessage" FontSize="13" Foreground="#1E293B" TextWrapping="Wrap" LineHeight="21" VerticalAlignment="Center"/>
                        </ScrollViewer>
                    </Grid>
                </Border>

                <!-- Action Buttons -->
                <StackPanel Grid.Row="1" Orientation="Horizontal" HorizontalAlignment="Right">
                    <Button x:Name="BtnDlgPrimary" Style="{StaticResource DlgPrimaryButton}" IsDefault="True"/>
                    <Button x:Name="BtnDlgSecondary" Style="{StaticResource DlgSecondaryButton}" Margin="8,0,0,0" Visibility="Collapsed"/>
                </StackPanel>
            </Grid>
        </Grid>
    </Border>
</Window>
"@

    $dlgReader = New-Object System.Xml.XmlNodeReader $dlgXaml
    $dlgWin    = [Windows.Markup.XamlReader]::Load($dlgReader)
    $dlgWin.Title = $Title
    if ($window -and $window.IsVisible) {
        $dlgWin.Owner = $window
    } else {
        $dlgWin.WindowStartupLocation = [System.Windows.WindowStartupLocation]::CenterScreen
    }

    $dlgWin.FindName("TxtDlgTitle").Text   = $Title
    $dlgWin.FindName("TxtDlgMessage").Text = $Message

    $iconBadge = $dlgWin.FindName("DlgIconBadge")
    $iconPath  = $dlgWin.FindName("DlgIconPath")
    switch ($Icon) {
        "Question" {
            $iconBadge.Background  = $brushConv.ConvertFromString("#EEF2FF")
            $iconBadge.BorderBrush = $brushConv.ConvertFromString("#C7D2FE")
            $iconPath.Stroke       = $brushConv.ConvertFromString("#4F46E5")
        }
        "Success" {
            $iconBadge.Background      = $dlgWin.FindResource("DlgGeminiGradient")
            $iconBadge.BorderThickness = [System.Windows.Thickness]::new(0)
            $iconPath.Stroke           = $brushConv.ConvertFromString("#FFFFFF")
        }
        "Warning" {
            $iconBadge.Background  = $brushConv.ConvertFromString("#FEF3C7")
            $iconBadge.BorderBrush = $brushConv.ConvertFromString("#FDE68A")
            $iconPath.Stroke       = $brushConv.ConvertFromString("#B45309")
        }
        "Error" {
            $iconBadge.Background  = $brushConv.ConvertFromString("#FEE2E2")
            $iconBadge.BorderBrush = $brushConv.ConvertFromString("#FECACA")
            $iconPath.Stroke       = $brushConv.ConvertFromString("#B91C1C")
        }
        default {
            $iconBadge.Background  = $brushConv.ConvertFromString("#EFF6FF")
            $iconBadge.BorderBrush = $brushConv.ConvertFromString("#BFDBFE")
            $iconPath.Stroke       = $brushConv.ConvertFromString("#2563EB")
        }
    }

    $btnPrimary   = $dlgWin.FindName("BtnDlgPrimary")
    $btnSecondary = $dlgWin.FindName("BtnDlgSecondary")
    $btnCloseTop  = $dlgWin.FindName("BtnDlgClose")

    $btnPrimary.Content = $PrimaryText
    $result = @{ Accepted = $false }

    if ($Buttons -eq "YesNo") {
        $btnSecondary.Content    = $SecondaryText
        $btnSecondary.Visibility = [System.Windows.Visibility]::Visible
        $btnSecondary.IsCancel   = $true
        $btnSecondary.Add_Click({
            $result.Accepted = $false
            $dlgWin.Close()
        })
    } else {
        $btnPrimary.IsCancel = $true
    }

    $btnPrimary.Add_Click({
        $result.Accepted = $true
        $dlgWin.Close()
    })
    $btnCloseTop.Add_Click({
        $result.Accepted = $false
        $dlgWin.Close()
    })
    $dlgWin.FindName("DlgTitleBar").Add_MouseLeftButtonDown({
        param($s, $e)
        if ($e.LeftButton -eq [System.Windows.Input.MouseButtonState]::Pressed) {
            try { $dlgWin.DragMove() } catch {}
        }
    })
    $dlgWin.Add_PreviewKeyDown({
        param($s, $e)
        if ($e.Key -eq [System.Windows.Input.Key]::Escape) {
            $result.Accepted = $false
            $dlgWin.Close()
            $e.Handled = $true
        } elseif ($Buttons -eq "YesNo" -and $e.Key -eq [System.Windows.Input.Key]::Y) {
            $result.Accepted = $true
            $dlgWin.Close()
            $e.Handled = $true
        } elseif ($Buttons -eq "YesNo" -and $e.Key -eq [System.Windows.Input.Key]::N) {
            $result.Accepted = $false
            $dlgWin.Close()
            $e.Handled = $true
        }
    })

    $dlgWin.ShowDialog() | Out-Null
    return [bool]$result.Accepted
}

function Show-LicensesDialog {
    $licenseText = ""
    if (Test-Path $LicenseFile) {
        $licenseText = [System.IO.File]::ReadAllText($LicenseFile, [System.Text.Encoding]::UTF8)
    } else {
        $licenseText = "MIT License`r`nCopyright (c) 2026 hermits-diner (https://github.com/hermits-diner/antigravity-korean)`r`nCopyright (c) 2026 cordmin (https://github.com/cordmin/Hantigravity)"
    }
    if (Test-Path $OflFile) {
        $oflText = [System.IO.File]::ReadAllText($OflFile, [System.Text.Encoding]::UTF8)
        $licenseText = $licenseText.TrimEnd() + "`r`n`r`n===============================================================================`r`nPRETENDARD VARIABLE — SIL OPEN FONT LICENSE 1.1`r`n===============================================================================`r`n`r`n" + $oflText
    }

    [xml]$licXaml = @"
<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="LICENSES — 오픈소스 라이선스 및 출처"
        Width="494" Height="464"
        WindowStartupLocation="CenterOwner"
        WindowStyle="None"
        AllowsTransparency="True"
        ResizeMode="NoResize"
        Background="Transparent"
        FontFamily="Malgun Gothic, Segoe UI">
    <Border Margin="12" CornerRadius="10" BorderBrush="#CBD5E1" BorderThickness="1" Background="#F8FAFC" SnapsToDevicePixels="True">
        <Border.Effect>
            <DropShadowEffect BlurRadius="16" ShadowDepth="3" Opacity="0.2" Color="#0F172A"/>
        </Border.Effect>
        <Grid>
            <Grid.RowDefinitions>
                <RowDefinition Height="36"/>
                <RowDefinition Height="*"/>
            </Grid.RowDefinitions>
            <Border x:Name="LicTitleBar" Grid.Row="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="0,0,0,1" CornerRadius="10,10,0,0">
                <Grid>
                    <TextBlock Text="LICENSES — 오픈소스 라이선스 및 원 저작자 고지" FontSize="12" FontWeight="SemiBold" Foreground="#0F172A" VerticalAlignment="Center" Margin="14,0,0,0"/>
                    <Button x:Name="BtnLicCloseTop" Content="&#x2715;" Width="42" Height="36" HorizontalAlignment="Right" Background="Transparent" Foreground="#334155" BorderThickness="0" Cursor="Hand"/>
                </Grid>
            </Border>
            <Grid Grid.Row="1" Margin="18">
                <Grid.RowDefinitions>
                    <RowDefinition Height="Auto"/>
                    <RowDefinition Height="*"/>
                    <RowDefinition Height="Auto"/>
                </Grid.RowDefinitions>
                <Border Grid.Row="0" Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" CornerRadius="8" Padding="12" Margin="0,0,0,12">
                    <StackPanel>
                        <TextBlock Text="원 저작자 (Original Base Project)" FontSize="11.5" FontWeight="Bold" Foreground="#1E293B"/>
                        <TextBlock FontSize="11.5" Margin="0,2,0,6" TextWrapping="Wrap" Foreground="#334155">
                            hermits-diner/antigravity-korean (MIT License) —
                            <Hyperlink x:Name="LinkOriginal" NavigateUri="https://github.com/hermits-diner/antigravity-korean" Foreground="#4285F4">GitHub 바로가기</Hyperlink>
                        </TextBlock>
                        <TextBlock Text="본 배포판 (Hantigravity) 및 내장 폰트" FontSize="11.5" FontWeight="Bold" Foreground="#1E293B"/>
                        <TextBlock FontSize="11.5" Margin="0,2,0,0" TextWrapping="Wrap" Foreground="#334155">
                            cordmin/Hantigravity (MIT License) —
                            <Hyperlink x:Name="LinkRepo" NavigateUri="https://github.com/cordmin/Hantigravity" Foreground="#4285F4">GitHub 바로가기</Hyperlink>
                            · Pretendard Variable (SIL OFL 1.1)
                        </TextBlock>
                    </StackPanel>
                </Border>
                <TextBox x:Name="TxtLicBody" Grid.Row="1" IsReadOnly="True" VerticalScrollBarVisibility="Auto" TextWrapping="Wrap"
                         Background="#FFFFFF" BorderBrush="#E2E8F0" BorderThickness="1" Padding="10" FontFamily="Consolas, Malgun Gothic" FontSize="11" Foreground="#334155"/>
                <Button x:Name="BtnLicOk" Grid.Row="2" Content="닫기" Height="36" Width="100" HorizontalAlignment="Right" Margin="0,12,0,0"
                        Background="#FFFFFF" Foreground="#334155" BorderBrush="#CBD5E1" BorderThickness="1" FontWeight="SemiBold" Cursor="Hand"/>
            </Grid>
        </Grid>
    </Border>
</Window>
"@
    $licReader = New-Object System.Xml.XmlNodeReader $licXaml
    $licWin    = [Windows.Markup.XamlReader]::Load($licReader)
    $licWin.Owner = $window
    $licWin.FindName("LicTitleBar").Add_MouseLeftButtonDown({
        param($s, $e)
        if ($e.LeftButton -eq [System.Windows.Input.MouseButtonState]::Pressed) {
            try { $licWin.DragMove() } catch {}
        }
    })
    $licWin.FindName("TxtLicBody").Text = $licenseText
    $licWin.FindName("BtnLicCloseTop").Add_Click({ $licWin.Close() })
    $licWin.FindName("BtnLicOk").Add_Click({ $licWin.Close() })
    $licWin.FindName("LinkOriginal").Add_RequestNavigate({ param($s, $e) Start-Process $e.Uri.AbsoluteUri; $e.Handled = $true })
    $licWin.FindName("LinkRepo").Add_RequestNavigate({ param($s, $e) Start-Process $e.Uri.AbsoluteUri; $e.Handled = $true })
    $licWin.ShowDialog() | Out-Null
}

$btnLicenses.Add_Click({ Show-LicensesDialog })

function Set-BadgeState {
    param(
        [string]$Text,
        [string]$BgColor,
        [string]$FgColor,
        [switch]$UseGeminiGradient
    )
    $txtPatchBadge.Text = $Text
    if ($UseGeminiGradient) {
        $badgeBorder.Background = $geminiBrush
    } else {
        $badgeBorder.Background = $brushConv.ConvertFromString($BgColor)
    }
    $txtPatchBadge.Foreground = $brushConv.ConvertFromString($FgColor)
}

function Sync-InitialSettingsFromInstalledDict {
    $installedDict = Join-Path $App20Dir "korean_dict.json"
    if (-not (Test-Path $installedDict)) { return }
    try {
        $raw = [System.IO.File]::ReadAllText($installedDict, [System.Text.Encoding]::UTF8)
        if ($raw -match '"mode"\s*:\s*"([^"]*)"') {
            if ($Matches[1] -eq "off") {
                $rbEnglish.IsChecked = $true
            } else {
                $rbKorean.IsChecked = $true
            }
        }
        if ($raw -match '"showUsageWidget"\s*:\s*(true|false)') {
            if ($Matches[1] -eq "false") {
                $rbUsageOff.IsChecked = $true
            } else {
                $rbUsageOn.IsChecked = $true
            }
        }
    } catch {}
}

function Update-UiStatus {
    $st = Get-AntigravityStatus
    if (-not $st.Installed) {
        $txtVersion.Text = "안티그래비티 미설치"
        Set-BadgeState -Text "경로 없음" -BgColor "#FEE2E2" -FgColor "#B91C1C"
        $btnPatch.IsEnabled = $false
        $btnRestore.IsEnabled = $false
        return
    }

    $txtVersion.Text = "안티그래비티 현재 버전 $($st.Version)"
    if ($script:IsUpdating) {
        Set-BadgeState -Text "업데이트 중" -FgColor "#FFFFFF" -UseGeminiGradient
        $btnPatch.IsEnabled = $false
        $btnRestore.IsEnabled = $false
        return
    }

    $btnPatch.IsEnabled = $true
    $btnRestore.IsEnabled = $st.HasBackup

    $versionMatches = (-not [string]::IsNullOrWhiteSpace($st.InstalledPatchVersion)) -and ($st.InstalledPatchVersion -eq $PatchAppVersion)
    if ($st.Patched -and ($st.PatchVersion -eq "v3") -and (-not $script:IsPostUpdate) -and ($versionMatches -or [string]::IsNullOrWhiteSpace($st.InstalledPatchVersion))) {
        Set-BadgeState -Text "한글 패치 적용 중" -FgColor "#FFFFFF" -UseGeminiGradient
    } else {
        Set-BadgeState -Text "한글 패치 미적용" -BgColor "#FEF3C7" -FgColor "#B45309"
    }
}

$script:UpdateCheckPS     = $null
$script:UpdateCheckHandle = $null
$script:UpdatePollTimer   = $null

function Invoke-ApplyDownloadedUpdate {
    param([string]$DownloadUrl)
    $tmpRoot = Join-Path $env:TEMP ("Hantigravity_Update_" + [Guid]::NewGuid().ToString("N"))
    $zipPath = Join-Path $tmpRoot "release.zip"
    $extDir  = Join-Path $tmpRoot "extracted"
    try {
        New-Item -ItemType Directory -Path $extDir -Force | Out-Null
        $headers = @{ "User-Agent" = "Hantigravity-Updater/$PatchAppVersion" }
        Invoke-WebRequest -Uri $DownloadUrl -OutFile $zipPath -Headers $headers -UseBasicParsing -TimeoutSec 25
        [System.IO.Compression.ZipFile]::ExtractToDirectory($zipPath, $extDir)

        $newGui = Get-ChildItem -Path $extDir -Filter "gui_patcher.ps1" -Recurse -File | Select-Object -First 1
        if (-not $newGui) { return $false }

        $srcPatchDir = $newGui.DirectoryName
        $srcRootDir  = Split-Path -Parent $srcPatchDir

        # Copy updated patch_files contents
        Get-ChildItem -LiteralPath $srcPatchDir -Force | ForEach-Object {
            Copy-Item -LiteralPath $_.FullName -Destination $PatchDir -Recurse -Force
        }

        # Copy updated top-level files if present
        foreach ($topFile in @("한글패치실행.bat", "LICENSE", "README.md")) {
            $cand = Join-Path $srcRootDir $topFile
            if (Test-Path -LiteralPath $cand) {
                Copy-Item -LiteralPath $cand -Destination (Join-Path $RootDir $topFile) -Force
            }
        }
        return $true
    } catch {
        return $false
    } finally {
        Remove-Item -LiteralPath $tmpRoot -Recurse -Force -ErrorAction SilentlyContinue
    }
}

function Start-AutoUpdateCheck {
    if ($script:IsPostUpdate) { return }
    try {
        $ps = [powershell]::Create()
        $ps.AddScript({
            param($ApiUrl, $CurrentVer)
            try {
                [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
                $headers = @{
                    "User-Agent" = "Hantigravity-Updater/$CurrentVer"
                    "Accept"     = "application/vnd.github+json"
                }
                $rel = Invoke-RestMethod -Uri $ApiUrl -Headers $headers -TimeoutSec 5 -ErrorAction Stop
                if (-not $rel -or -not $rel.tag_name) { return $null }
                $tag = ([string]$rel.tag_name).Trim()
                $zipUrl = $null
                if ($rel.assets) {
                    $zipAsset = $rel.assets | Where-Object { $_.name -match '\.zip$' } | Select-Object -First 1
                    if ($zipAsset) { $zipUrl = $zipAsset.browser_download_url }
                }
                if (-not $zipUrl -and $rel.zipball_url) { $zipUrl = $rel.zipball_url }
                return @{ Tag = $tag; DownloadUrl = $zipUrl }
            } catch {
                return $null
            }
        }).AddArgument($ReleaseApiUrl).AddArgument($PatchAppVersion) | Out-Null

        $script:UpdateCheckPS     = $ps
        $script:UpdateCheckHandle = $ps.BeginInvoke()

        $timer = New-Object System.Windows.Threading.DispatcherTimer
        $timer.Interval = [TimeSpan]::FromMilliseconds(250)
        $timer.Add_Tick({
            if (-not $script:UpdateCheckHandle -or -not $script:UpdateCheckHandle.IsCompleted) { return }
            $script:UpdatePollTimer.Stop()
            $info = $null
            try {
                $res = $script:UpdateCheckPS.EndInvoke($script:UpdateCheckHandle)
                if ($res -and $res.Count -gt 0) { $info = $res[0] }
            } catch {}
            try { $script:UpdateCheckPS.Dispose() } catch {}
            $script:UpdateCheckPS = $null
            $script:UpdateCheckHandle = $null

            if ($info -and $info.Tag -and $info.DownloadUrl -and ((Compare-SemVer $info.Tag $PatchAppVersion) -gt 0)) {
                $script:IsUpdating = $true
                Set-BadgeState -Text "업데이트 중" -FgColor "#FFFFFF" -UseGeminiGradient
                $btnPatch.IsEnabled = $false
                $btnRestore.IsEnabled = $false
                $window.Dispatcher.Invoke([action]{}, [System.Windows.Threading.DispatcherPriority]::Background)

                $ok = Invoke-ApplyDownloadedUpdate -DownloadUrl $info.DownloadUrl
                $script:IsUpdating = $false
                if ($ok) {
                    $nextPs1 = Join-Path $PatchDir "gui_patcher.ps1"
                    Start-Process -FilePath "powershell.exe" -ArgumentList @("-NoProfile", "-WindowStyle", "Hidden", "-ExecutionPolicy", "Bypass", "-File", $nextPs1, "-PostUpdate") -WindowStyle Hidden
                    $window.Close()
                    return
                }
                Update-UiStatus
            }
        })
        $script:UpdatePollTimer = $timer
        $timer.Start()
    } catch {}
}

$window.Add_ContentRendered({
    Sync-InitialSettingsFromInstalledDict
    Update-UiStatus
    Start-AutoUpdateCheck
})

$window.Add_Closed({
    if ($script:UpdatePollTimer) { $script:UpdatePollTimer.Stop() }
    if ($script:UpdateCheckPS) {
        try { $script:UpdateCheckPS.Stop(); $script:UpdateCheckPS.Dispose() } catch {}
    }
})

$btnPatch.Add_Click({
    $btnPatch.IsEnabled = $false
    $btnRestore.IsEnabled = $false
    $window.Dispatcher.Invoke([action]{}, [System.Windows.Threading.DispatcherPriority]::Background)

    $mode = if ($rbEnglish.IsChecked) { "off" } else { "korean" }
    $showUsage = -not [bool]$rbUsageOff.IsChecked
    $res = Invoke-ApplyPatch -Mode $mode -ShowUsageWidget $showUsage

    if ($res.Success) {
        $script:IsPostUpdate = $false
        Update-UiStatus
    } else {
        Update-UiStatus
        Show-CustomDialog -Title "오류" -Message $res.Message -Buttons "OK" -Icon "Error" | Out-Null
    }
})

$btnRestore.Add_Click({
    $confirmed = Show-CustomDialog `
        -Title "원본 상태 복원 확인" `
        -Message "한글 패치를 제거하고 영문 원본 상태로 복원하시겠습니까?`n(실행 중인 Antigravity는 종료됩니다.)" `
        -Buttons "YesNo" `
        -Icon "Question" `
        -PrimaryText "예" `
        -SecondaryText "아니요"
    if (-not $confirmed) { return }

    $btnPatch.IsEnabled = $false
    $btnRestore.IsEnabled = $false
    $window.Dispatcher.Invoke([action]{}, [System.Windows.Threading.DispatcherPriority]::Background)

    $res = Invoke-RestoreOriginal
    Update-UiStatus

    if ($res.Success) {
        Show-CustomDialog -Title "복원 완료" -Message $res.Message -Buttons "OK" -Icon "Success" | Out-Null
    } else {
        Show-CustomDialog -Title "안내" -Message $res.Message -Buttons "OK" -Icon "Warning" | Out-Null
    }
})

$window.ShowDialog() | Out-Null
