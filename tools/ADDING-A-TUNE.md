# Adding a tune

Adding a tune is three steps: lay out a folder, run the kit, write the words.

## 1. Lay out a folder

Make a folder named after the tune (the name becomes the title), for example
`Desktop\New Tunes\Blue Bossa\`. Inside it, use any of these subfolders.
Every subfolder is optional; tabs only appear for content the tune has.

```
Blue Bossa\
  melody\
    Melody.musicxml          the plain head, CONCERT pitch, with chord symbols
    Dexter Gordon.musicxml   optional artist statements of the head, concert
  solos\
    Joe Henderson.musicxml   reference solo transcriptions, CONCERT pitch
  samples\
    Trumpet.musicxml         optional sample solo per instrument, already in
    Alto Sax.musicxml        that instrument's own key (file name = instrument:
    ...                      Trumpet, Alto Sax, Clarinet, Trombone, Piano, Bass)
  study\
    chords.musicxml          study aids from the lead sheet analyser,
    guidetones.musicxml      CONCERT pitch (any missing type is skipped).
    chordscales.musicxml     ANY other sheet you add here (for example
    keycentres.musicxml      Arpeggios.musicxml) becomes an extra Theory
    Arpeggios.musicxml       chip, labelled from its file name.
  piano\
    level1_....musicxml      comping exports (graded levels or style
    ballad_evans_....musicxml  presets), used exactly as engraved; chip
                             labels are read from inside the files
  bass\
    1- ... .musicxml         graded bass line exports, used exactly as
    2- ... .musicxml         engraved, in file number order
  audio\
    backing-1.mp3            anything starting with "backing" = backing track
    playalong.mp3            a file named "playalong" = the play-along shown
                             above melody statements and reference solos
    bill-evans.mp3           everything else = a Listen tab recording
```

What the kit does with each kind:

- **melody, solos, study** are transposed to Concert, B flat, E flat and
  bass clef, run through the engraving rules (beaming, stems, the rest
  exception) and laid out 4 bars per system (5 when there is a pickup).
- **piano, bass, samples** are used exactly as engraved, so make sure those
  exports already have 4-bar systems and look right in MuseScore.
- **audio** is copied into the app's audio folder with the tune's name
  prefixed, so files never collide between tunes.

## 2. Run the kit

Drag the tune folder onto `tools\Add Tune.bat` (or double-click it and paste
the path). It creates all the score files, copies the audio, appends the tune
to `js\data.js` and bumps the cache versions. Read its summary for warnings.

## 3. Write the words

You can draft them yourself, or start a Claude session in the combo folder
and say: "Write all the EDIT ME text for <tune> in js/data.js, matching the
Autumn Leaves style." Read what it writes and adjust anything that does not
sound like you; it is teaching text in your name.

Either way, open `js\data.js` and search for `EDIT ME`. The fields are:

- key, tempo, feel, form and the weekly shed note
- the play-along caption
- the guidance paragraph for each tab (empty text hides the box)
- a short description for each bass variant
- a sig paragraph for each listening recording (why the artist matters)

Chip labels come from the file names; rename any that read oddly.
Then double-click `index.html` and check every tab of the new tune.

## Notes

- Sources marked CONCERT must really be concert pitch; the kit makes the
  transpositions. Registers default to up a major 2nd (B flat), up a major
  6th (E flat) and down an octave in bass clef; if a part sits awkwardly for
  an instrument, re-export that source an octave up or down and rerun.
- Lessons (the collapsible deep-dives) are per subject, not per tune, so
  every tune gets them automatically. A brand-new study type (for example
  Arpeggios) has no deep lesson until one is added to `js\lessons.js` under
  its key; the chip works fine without one, and Claude can write it.
- Rerunning a tune (say, after adding a study folder or fixing a register):
  just drag the folder onto the bat again and answer `y` when it asks to
  replace. CAREFUL: replacing deletes the tune's block in `js\data.js`,
  including any words you have written there, so copy those out first if
  you want to keep them.
- Audio stays out of the public repo (see `.gitignore`); the published site
  shows a friendly note where a recording is missing.
