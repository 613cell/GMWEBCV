@echo off
echo ========================================
echo   Media Library - Installation et Demarrage
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Node.js n'est pas installe!
    echo Veuillez installer Node.js depuis https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js detecte
node --version
echo.

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] npm n'est pas installe!
    pause
    exit /b 1
)

echo [OK] npm detecte
npm --version
echo.

REM Navigate to backoffice-next directory
cd backoffice-next
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Impossible de trouver le dossier backoffice-next!
    pause
    exit /b 1
)

echo [INFO] Installation des dependances...
echo.

REM Install dependencies
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec de l'installation des dependances!
    pause
    exit /b 1
)

echo.
echo [OK] Dependances installees avec succes!
echo.
echo ========================================
echo   Demarrage de l'application...
echo ========================================
echo.
echo L'application sera accessible sur: http://localhost:4000
echo.
echo Appuyez sur Ctrl+C pour arreter l'application
echo.

REM Set environment variables to avoid file I/O benchmarking errors
set NEXT_TELEMETRY_DISABLED=1
set TURBO_CACHE_DIR=

REM Disable Turbopack to avoid panic errors on Windows
set NEXT_PRIVATE_SKIP_TURBO=1

REM Start the application
call npm run dev

pause

