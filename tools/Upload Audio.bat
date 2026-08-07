@echo off
setlocal
rem Upload new or changed audio to the class audio server (Cloudflare R2).
rem Files already uploaded are skipped, and every upload is checked, so
rem "Done" really means done.
cd /d "%~dp0.."
set "PATH=%PATH%;C:\Program Files\nodejs"
echo.
python "tools\upload_audio.py"
echo.
pause
