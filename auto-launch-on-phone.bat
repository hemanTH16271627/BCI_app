@echo off
setlocal enabledelayedexpansion
title TieUP India - USB Auto App Launcher

echo =====================================================================
echo       TieUP INDIA (BCI) - Android Mobile USB Auto Launcher
echo =====================================================================
echo.

set SCRIPT_DIR=%~dp0
set ANDROID_DIR=%SCRIPT_DIR%android
if not exist "%ANDROID_DIR%\app" (
    set ANDROID_DIR=%SCRIPT_DIR%
)

cd /d "%ANDROID_DIR%"

:: 1. Ensure ADB is available
set ADB_CMD=adb
where adb >nul 2>nul
if %errorlevel% neq 0 (
    if exist "%ANDROID_DIR%\tools\platform-tools\adb.exe" (
        set ADB_CMD="%ANDROID_DIR%\tools\platform-tools\adb.exe"
    ) else (
        echo [INFO] ADB not found on system PATH.
        echo [INFO] Downloading official Google Android Platform-Tools...
        if not exist "%ANDROID_DIR%\tools" mkdir "%ANDROID_DIR%\tools"
        powershell -Command "Invoke-WebRequest -Uri 'https://dl.google.com/android/repository/platform-tools-latest-windows.zip' -OutFile '%ANDROID_DIR%\tools\platform-tools.zip'"
        powershell -Command "Expand-Archive -Path '%ANDROID_DIR%\tools\platform-tools.zip' -DestinationPath '%ANDROID_DIR%\tools' -Force"
        del "%ANDROID_DIR%\tools\platform-tools.zip" >nul 2>nul
        set ADB_CMD="%ANDROID_DIR%\tools\platform-tools\adb.exe"
    )
)

echo [OK] Using ADB: %ADB_CMD%
echo.

:: 2. Check or build APK
set APK_PATH=%ANDROID_DIR%\app\build\outputs\apk\debug\app-debug.apk
if not exist "%APK_PATH%" (
    echo [INFO] Building TieUP Android APK (Debug)...
    call gradlew.bat assembleDebug
    if not exist "%APK_PATH%" (
        echo [ERROR] Build failed. Please check build errors above.
        pause
        exit /b 1
    )
    echo [OK] APK Built successfully!
) else (
    echo [OK] Found existing APK: %APK_PATH%
)
echo.

:: 3. Continuous USB Plug-in Watcher
echo =====================================================================
echo [WAITING] Please connect your mobile phone via USB cable now...
echo.
echo NOTE ON MOBILE PHONE:
echo  1. Enable 'USB Debugging' in Developer Options.
echo  2. If prompt appears on phone ('Allow USB debugging?'), tap 'Allow'.
echo  3. Ensure USB mode is set to 'File Transfer' (not Charging Only).
echo =====================================================================
echo.

:WATCH_LOOP
echo [*] Waiting for device connection...
%ADB_CMD% wait-for-device
echo.
echo [CONNECTED] Mobile phone detected!
%ADB_CMD% devices -l
echo.

echo [INFO] Installing TieUP India APK to connected mobile...
%ADB_CMD% install -r -d "%APK_PATH%"
if %errorlevel% neq 0 (
    echo [RETRY] Installation issue. Attempting forced install...
    %ADB_CMD% install -r "%APK_PATH%"
)

echo.
echo [LAUNCHING] Opening TieUP India on phone screen immediately...
%ADB_CMD% shell am start -n com.tieup.app/.MainActivity
echo.
echo =====================================================================
echo [SUCCESS] TieUP India is now OPEN on your mobile screen!
echo =====================================================================
echo.
echo Keep this window open. If you unplug and plug the cable again,
echo the app will automatically re-open immediately.
echo.
echo Press Ctrl+C anytime to stop.
echo ---------------------------------------------------------------------

:: Wait until phone is disconnected before re-entering watch loop
:DISCONNECT_CHECK
timeout /t 3 >nul
%ADB_CMD% get-state >nul 2>nul
if %errorlevel% equ 0 (
    goto DISCONNECT_CHECK
)

echo [INFO] Phone disconnected. Waiting for next USB connection...
echo.
goto WATCH_LOOP
