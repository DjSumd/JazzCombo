@echo off
setlocal
rem Creates a ready-to-fill tune folder on the Desktop under Tunes\.
echo.
set /p NAME=  Tune name (as students should see it):
if "%NAME%"=="" goto :eof
rem Strip characters Windows does not allow in folder names.
set "NAME=%NAME:"=%"
set "NAME=%NAME:?=%"
set "NAME=%NAME::=%"
set "NAME=%NAME:/=%"
set "NAME=%NAME:\=%"
set "NAME=%NAME:|=%"
set "NAME=%NAME:<=%"
set "NAME=%NAME:>=%"
set "NAME=%NAME:*=%"
if "%NAME%"=="" (
  echo  That name had no usable characters. Try again.
  pause
  goto :eof
)
set "DEST=%USERPROFILE%\Desktop\Tunes\%NAME%"
mkdir "%DEST%\Melody" "%DEST%\Solos" "%DEST%\Sample Solos" "%DEST%\Study" "%DEST%\Piano Comping" "%DEST%\Bass Lines" "%DEST%\Audio" 2>nul
if not exist "%DEST%\Audio" (
  echo  Could not create the folder. Try a simpler tune name.
  pause
  goto :eof
)
(
echo WHAT GOES WHERE  -  all MusicXML in CONCERT pitch unless noted
echo ==========================================================
echo Melody\        Melody.musicxml  ^(the plain head, with chords^)
echo                plus any artist statements, named by artist
echo Solos\         solo transcriptions, one file per artist
echo Sample Solos\  from Solo Developer, already in each
echo                instrument's own key ^(names can stay as exported^)
echo Study\         chords / guidetones / chordscales / keycentres
echo                from the Lead Sheet Analyser; any extra sheet
echo                becomes an extra Theory chip
echo Piano Comping\ exports from the comping app
echo Bass Lines\    exports from the walking bass app
echo Audio\         backing-1.mp3 etc = backing tracks
echo                playalong.mp3 = pinned above melody and solos
echo                everything else = Listen tab, named by artist
echo.
echo IMPORTANT: in MuseScore, turn Concert Pitch ON before exporting
echo anything marked concert. Plain or compressed MusicXML both work.
echo.
echo THEN:  1. drag this whole folder onto tools\Add Tune.bat
echo        2. fill in the words file it opens ^(or ask Claude^)
echo        3. double-click tools\Finish Tune.bat to publish
) > "%DEST%\CHECKLIST.txt"
echo.
echo  Created "%DEST%"
start "" "%DEST%"
pause
