# TieUP INDIA (BCI) - Android Mobile USB Auto Launcher
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "       TieUP INDIA (BCI) - Android Mobile USB Auto Launcher          " -ForegroundColor Yellow
Write-Host "=====================================================================" -ForegroundColor Cyan

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$androidDir = Join-Path $scriptDir "android"
if (-not (Test-Path (Join-Path $androidDir "app"))) {
    $androidDir = $scriptDir
}

Set-Location $androidDir

# 1. Verify ADB
$adbCmd = "adb"
$hasAdb = (Get-Command adb -ErrorAction SilentlyContinue) -ne $null
$localAdb = Join-Path $androidDir "tools\platform-tools\adb.exe"

if (-not $hasAdb) {
    if (Test-Path $localAdb) {
        $adbCmd = $localAdb
    } else {
        Write-Host "[INFO] Downloading official Google Android Platform-Tools..." -ForegroundColor Green
        $toolsDir = Join-Path $androidDir "tools"
        if (-not (Test-Path $toolsDir)) { New-Item -ItemType Directory -Path $toolsDir | Out-Null }
        $zipPath = Join-Path $toolsDir "platform-tools.zip"
        Invoke-WebRequest -Uri "https://dl.google.com/android/repository/platform-tools-latest-windows.zip" -OutFile $zipPath
        Expand-Archive -Path $zipPath -DestinationPath $toolsDir -Force
        Remove-Item $zipPath -Force
        $adbCmd = $localAdb
    }
}

Write-Host "[OK] ADB Ready: $adbCmd" -ForegroundColor Green

# 2. Check APK
$apkPath = Join-Path $androidDir "app\build\outputs\apk\debug\app-debug.apk"
if (-not (Test-Path $apkPath)) {
    Write-Host "[INFO] Building Debug APK with Gradle..." -ForegroundColor Cyan
    & .\gradlew.bat assembleDebug
    if (-not (Test-Path $apkPath)) {
        Write-Host "[ERROR] Build failed. Please inspect gradle output." -ForegroundColor Red
        pause
        exit 1
    }
}

Write-Host "[OK] APK located: $apkPath" -ForegroundColor Green
Write-Host ""
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "[WAITING] Connect your Android phone to the laptop with a USB cable." -ForegroundColor Yellow
Write-Host "Requirements on phone:" -ForegroundColor White
Write-Host "  1. Developer Options -> USB Debugging enabled" -ForegroundColor Gray
Write-Host "  2. Tap 'Allow USB debugging' on your phone when prompted" -ForegroundColor Gray
Write-Host "  3. Set USB mode to 'File Transfer' / 'MTP'" -ForegroundColor Gray
Write-Host "=====================================================================" -ForegroundColor Cyan

while ($true) {
    Write-Host "[*] Listening for connected USB device..." -ForegroundColor DarkGray
    & $adbCmd wait-for-device
    Write-Host "[CONNECTED] Mobile phone detected!" -ForegroundColor Green
    & $adbCmd devices -l

    Write-Host "[INFO] Installing APK..." -ForegroundColor Cyan
    & $adbCmd install -r -d $apkPath

    Write-Host "[LAUNCHING] Launching TieUP India on your screen..." -ForegroundColor Yellow
    & $adbCmd shell am start -n com.tieup.app/.MainActivity

    Write-Host "[SUCCESS] App opened on phone!" -ForegroundColor Green
    Write-Host "Listening for reconnects... (Unplug and plug again anytime)" -ForegroundColor DarkCyan

    while ($true) {
        Start-Sleep -Seconds 3
        $state = & $adbCmd get-state 2>$null
        if ($LASTEXITCODE -ne 0) {
            Write-Host "[INFO] Phone disconnected. Waiting for next connection..." -ForegroundColor DarkYellow
            break
        }
    }
}
