@echo off
setlocal enabledelayedexpansion
rem Upload every file in audio\ to the class audio server (Cloudflare R2).
rem Safe to re-run: existing files are simply overwritten.
cd /d "%~dp0.."
set "PATH=%PATH%;C:\Program Files\nodejs"
echo.
echo  Uploading audio to the class server...
for %%F in (audio\*.*) do (
  echo   %%~nxF
  call npx wrangler r2 object put "combo2-audio/%%~nxF" --file="%%F" --remote >nul
)
echo.
echo  Done. Remember to Publish if you also changed the app.
pause
