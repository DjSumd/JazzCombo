@echo off
setlocal
rem Publish the latest changes to the web (GitHub Pages).
cd /d "%~dp0.."
git remote get-url origin >nul 2>&1
if errorlevel 1 (
  echo.
  echo  Publishing is not connected yet. Do the one-time setup in
  echo  PUBLISHING.md ^(create the GitHub repository and connect it^),
  echo  then this button publishes with one double-click.
  echo.
  pause
  goto :eof
)
echo.
echo  Publishing to the web...
git add -A
git commit -m "Update %date% %time%"
git push
echo.
echo  Done. The site updates in about a minute.
pause
