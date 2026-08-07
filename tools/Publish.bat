@echo off
setlocal
rem Publish the latest changes to the web (GitHub Pages).
rem Runs the safety checks first and refuses to publish a broken site,
rem then watches the live site until the update is actually being served.
cd /d "%~dp0.."
set "PATH=%PATH%;C:\Program Files\nodejs"
echo.
python "tools\publish.py"
echo.
pause
