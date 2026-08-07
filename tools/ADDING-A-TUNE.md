# Adding a tune

Adding a tune is four steps, each one double-click:

1. **New Tune.bat** makes an empty folder to fill.
2. **Add Tune.bat** turns the folder into scores, tabs and audio.
3. **Write the words** in the tune's own words file (or ask Claude).
4. **Finish Tune.bat** uploads the audio and publishes the site.

The fastest path of all: start a Claude session in the combo folder and say
"add Blue Bossa from Desktop\Tunes\Blue Bossa". It runs the whole pipeline,
drafts the words in your voice for approval, and publishes.

## 1. Lay out the folder

`New Tune.bat` creates `Desktop\Tunes\<name>\` with these subfolders and a
checklist inside. Every subfolder is optional; tabs only appear for content
the tune has. Friendly names work ("Piano Comping", "Study", "Theory",
"Sample Solos"...); a folder with an unrecognised name is reported, never
silently ignored.

```
Blue Bossa\
  Melody\        Melody.musicxml   the plain head, CONCERT pitch, with chords
                 Dexter Gordon.musicxml   optional artist statements, concert
  Solos\         Joe Henderson.musicxml   reference solos, CONCERT pitch
  Sample Solos\  one per instrument, already in its own key; the generator
                 apps' file names work unchanged
  Study\         chords / guidetones / chordscales / keycentres from the
                 Lead Sheet Analyser, CONCERT pitch. Any extra sheet
                 (Arpeggios.musicxml) becomes an extra Theory chip.
  Piano Comping\ comping exports, used exactly as engraved
  Bass Lines\    graded bass exports, used exactly as engraved, number order
  Audio\         backing-1.mp3   anything starting "backing" = backing track
                 playalong.mp3   pinned above melody statements and solos
                 bill-evans.mp3  everything else = a Listen tab recording
```

Notes on the sources:

- Plain and compressed MusicXML both work (.musicxml, .xml and MuseScore's
  .mxl). A MuseScore/Sibelius project file (.mscz, .sib) does not; the kit
  will tell you to export it as MusicXML.
- CONCERT PITCH matters: in MuseScore make sure the Concert Pitch button is
  ON before exporting anything marked concert above. The kit prints the key
  it detected; if that key looks wrong, the export was probably transposed.
- **melody, solos, study** are transposed to Concert, B flat, E flat and
  bass clef, engraved to the house rules and laid out 4 bars per system
  (5 with a pickup). Odd keys are respelled automatically (no 8-sharp
  signatures, no double sharps).
- **piano, bass, samples** are used exactly as engraved, so make sure those
  exports already look right in MuseScore.
- **audio** is copied with the tune's name prefixed so files never collide.

## 2. Run the kit

Drag the tune folder onto `Add Tune.bat` (or double-click it and paste the
path). It checks every file FIRST and changes nothing if any file is
unreadable, then creates the score files, copies the audio, adds the tune
to `js\data.js`, creates the tune's words file, and opens both the words
file and the app.

Read its summary: it lists everything it made, anything it skipped, and the
key and bar count it read from the music.

Rerunning is safe: dragging the folder on again (answer `y` to Replace)
rebuilds the scores and audio but NEVER touches your words, and it backs up
the old data.js block to `tools\backups\` besides.

## 3. Write the words

Your words live in `js\words\<tune-id>.js`, one small file per tune that
the kit never deletes. Open it (Add Tune.bat opens it for you) and fill in
every EDIT ME: the facts, the shed note, the play-along caption, one
guidance paragraph per tab, and a sig paragraph per listening recording.
Anything still saying EDIT ME is hidden from students, so a half-finished
tune never shows placeholders.

Or let Claude draft it all: start a session in the combo folder and say
"add-tune words for Blue Bossa". Read what it writes; it is teaching text
in your name.

The deep-dive lessons are shared between tunes, with an "On this tune"
panel on top. Ask Claude to write that panel for the new tune (it is part
of the add-tune skill), or copy the shape of an existing block at the
bottom of `js\lessons.js`.

Chip labels come from file names; rename any that read oddly in
`js\data.js`.

## 4. Finish

Double-click `Finish Tune.bat`. It uploads only the new audio to the class
audio server, runs the safety checks (a typo or missing file blocks
publishing instead of blanking the live site), publishes, and watches the
live site until the update is actually being served.

Then open https://djsumd.github.io/JazzCombo/ and click through the new
tune's tabs once yourself.

## If something goes wrong

- The kit refuses to run and lists files: re-export those from the program
  that made them, then rerun. Nothing was changed.
- A register sits awkwardly (an alto part too high): re-export that source
  an octave up or down, drag the folder onto Add Tune.bat again, answer
  `y`. Your words survive.
- Publishing refuses: read its list; each line says what to fix (usually
  Upload Audio first, or an EDIT ME still visible in data.js).
- Anything else: start a Claude session in the combo folder and describe
  what happened.
