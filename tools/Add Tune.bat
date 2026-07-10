@echo off
setlocal
rem Add a tune to the practice companion. Drag a tune folder onto this file,
rem or double-click it and paste the folder path when asked.
cd /d "%~dp0.."
if "%~1"=="" (
  echo.
  echo  Drag your tune folder onto this window ^(or paste its path^), then press Enter.
  set /p SRC=  Folder:
) else (
  set "SRC=%~1"
)
python "tools\add_tune.py" "%SRC:"=%"
if not errorlevel 1 (
  echo.
  echo  Opening data.js so you can fill in the words, and the app to check it...
  start notepad "js\data.js"
  start "" "index.html"
)
echo.
pause
