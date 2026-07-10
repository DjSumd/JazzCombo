# Combo 2 Practice Companion

A practice companion for Combo 2 at Mount Lawley SHS. Plain HTML, CSS and
JavaScript. No build step, no server, no account. Everything a student saves
stays on their own device.

## See it right now

Double-click `index.html`. It opens in your web browser. That is the whole app.
(The record-yourself feature needs the published web link; everything else
works from the file.)

## What is in it

- **Setlist** and a tune page for Autumn Leaves with key, tempo range, feel,
  form and what to shed this week.
- **Instrument picker**: every score shows in your transposition (Trumpet and
  Clarinet in B flat, Alto in E flat, Trombone and Bass in bass clef, Piano in
  concert).
- **Melody tab**: the plain melody plus Miles Davis's statement of the head,
  with the Somethin' Else recording to play along with.
- **Solos tab**: a sample solo for your instrument, plus the Cannonball
  Adderley and Miles Davis solos, transposed, with the recording.
- **Theory tab**: chords, guide tones, chord scales and key centres.
- **Piano tab**: eight graded comping voicing references, from guide tones to
  five note voicings, in concert pitch for everyone.
- **Listen tab**: fifteen classic recordings, each with a note on the artist's
  significance and a box for your own impressions.
- **Full lessons**: every tab carries a comprehensive lesson on its subject,
  collapsed until you want it.
- **A to B looping** on every recording, for drilling a phrase or transcribing.
- **Backing tracks** in a player that keeps playing while you browse, with
  practice tools: section looping and record-yourself with playback and save.
- **Notes everywhere**: per tune, per tab and per recording, saved on your
  device.

## Add a tune

Use the tune kit: lay out a folder of MusicXML and audio as described in
`tools/ADDING-A-TUNE.md`, drag it onto `tools/Add Tune.bat`, then fill in
the EDIT ME placeholders it leaves in `js/data.js`. The kit transposes,
applies the engraving rules, lays out 4-bar systems, wraps every score and
copies the audio. Tabs appear automatically for whatever content the tune
has.

## Change words or a single score

All words live in `js/data.js` (tune facts, guidance, chip labels,
listening notes) and `js/lessons.js` (the deep-dive lessons); edit them in
any text editor and refresh. A single score is a `.js` file in
`js/scores/<tune>/` that sets `window.SCORES["<tune>"]["<id>"]` and needs
`<print new-system="yes">` breaks every 4 bars (5 with a pickup).

## Caching note

Local CSS/JS are referenced with `?v=N` in `index.html`. If a change does not
show after a reload, bump every `?v=N` to `?v=N+1`, and `SCORE_V` in
`js/scores.js` if score files changed.

## Still planned

- Metronome with tap tempo, and a tonic drone for intonation
- Self-hosted Cormorant Garamond display font (a copy belongs at
  `assets/fonts/CormorantGaramond.woff2`; a serif fallback is used until then)
- Publishing to GitHub Pages (the `.gitignore` keeps all audio out of the
  public repo; the app shows a friendly note wherever a recording is missing)

Australian English throughout, no em-dashes in the interface.
