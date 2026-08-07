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
  set /p SLUG=<"tools\.last-tune"
  echo.
  echo  Opening the words file so you can fill in the EDIT ME text,
  echo  and the app so you can check every tab...
  start notepad "js\words\%SLUG%.js"
  start "" "index.html"
  echo.
  echo  When the words are written and the tabs look right, double-click
  echo  "Finish Tune.bat" to upload the audio and publish the site.
)
echo.
pause
