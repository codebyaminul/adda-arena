@echo off
rem Double-click this file to start Adda Arena.
rem The first time it installs everything and downloads MySQL (about 280 MB), so it needs internet.
cd /d "%~dp0"
title Adda Arena

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install the LTS version from https://nodejs.org and double-click this file again.
  pause
  exit /b 1
)

rem 1. Install the packages and make backend\.env (first time only)
if not exist "backend\node_modules" goto install
if not exist "frontend\node_modules" goto install
if not exist "backend\.env" goto install
goto build
:install
echo Installing. This takes a few minutes the first time.
call npm run setup
if errorlevel 1 goto failed

rem 2. Make the finished website (first time only)
:build
if exist "frontend\dist\index.html" goto run
call npm run build
if errorlevel 1 goto failed

rem 3. Start MySQL in its own window
:run
start "Adda Arena database - keep open" cmd /k npm run db

rem 4. Wait for MySQL. If the database is empty, fill it with sample data
call npm run prepare-data
if errorlevel 1 goto failed

rem 5. Open the website, then start the server in this window
echo.
echo The website is http://localhost:5000
echo Keep both windows open. Close them to stop.
start "" http://localhost:5000
call npm start
pause
exit /b 0

:failed
echo.
echo Something went wrong. Read the message above, then look at "If something goes wrong" in README.md
pause
exit /b 1
