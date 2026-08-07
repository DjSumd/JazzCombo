@echo off
setlocal
rem The one-button finish: upload any new audio to the class server, run
rem the safety checks, publish the site, and confirm it is live.
cd /d "%~dp0.."
set "PATH=%PATH%;C:\Program Files\nodejs"
echo.
echo  Step 1 of 2: audio to the class server
echo  --------------------------------------
python "tools\upload_audio.py"
if errorlevel 1 (
  echo.
  echo  Publishing was SKIPPED because the audio upload had problems.
  echo  Fix the problem above, then double-click this again.
  echo.
  pause
  goto :eof
)
echo.
echo  Step 2 of 2: publish the site
echo  -----------------------------
python "tools\publish.py"
echo.
pause
