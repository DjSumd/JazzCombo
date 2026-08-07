# Combo 2 Practice Companion - status and handoff

Living checklist so any new session (or you) can pick up where we left off.
Last updated: 2026-08-07.

## How to resume
- Everything lives in `C:\Users\dijon\combo`. Nothing is lost between chats.
- Start a new chat and say "continue the Combo 2 practice app". The assistant
  has a persistent memory note for this project and will read the code.
- The teacher-facing how-to for everything is MANUAL.html in the repo root.
- To see it: double-click `index.html`, or run the local preview (port 8780,
  config in `.claude/launch.json`).
- Content: `js/data.js` is STRUCTURE ONLY (machine-managed by the tune kit);
  the teacher's prose lives in `js/words/<slug>.js` (one per tune, never
  touched by the kit; merged over the tune at app startup, EDIT ME fields
  skipped). Lessons: shared essays in `js/lessons.js` + per-tune
  LESSON_NOTES blocks at the bottom ("On this tune" panels).
  Scores live in `js/scores/<slug>/` as wrapped `.js`, each carrying a
  SCORES_META anac flag the app trusts for the 4-bar layout check.
- The add-tune skill: `.claude/skills/add-tune/SKILL.md` runs the whole
  pipeline in one conversation ("add Blue Bossa from <folder>").

## Note on caching
Local CSS/JS use `?v=N` in `index.html`; score files use `SCORE_V` in
`js/scores.js`. tools/publish.py bumps `?v` automatically on every publish,
and the kit bumps both on every add. Read the CURRENT values from the files
rather than from this note.

## Done
- Scaffold: setlist + tune view, name + per-tune worked/notes (localStorage).
- Sheet music: vendored OpenSheetMusicDisplay renders MusicXML wrapped as JS
  (works from a double-clicked file). Instrument picker drives transposition
  (Trumpet/Clarinet=Bb, Alto=Eb, Trombone/Bass=bass clef, Piano=concert).
- Tabs: Melody (plain + Miles's statement), Solos (sample + Cannonball +
  Miles), Theory (chords/guide tones/chord scales/key centres), Piano
  (8 graded comping voicing levels, concert), Bass (10 graded walking bass
  variants, bass clef: roots, 2 feel, chromatic-approach two feel,
  embellished two feel, chord tone walking, diatonic scales, chromatic
  approach, bebop walk, embellished swing, bossa nova; each chip has its own
  explanation, wrapped as bass-1..bass-10 from Desktop\Bass Lines), Listen
  (15 recordings with artist-significance paragraphs).
- Full lessons: `js/lessons.js` holds 9 university-level lessons (melody,
  solos, chords, guidetones, chordscales, keycentres, piano, bass, listen),
  shown in a collapsible panel under each tab's short guidance. Theory swaps
  lesson per concept chip.
- Play-along: the Somethin' Else recording appears above the Miles melody,
  Miles solo and Cannonball solo scores, with its own A to B loop.
- A to B looping: reusable `js/abloop.js`, attached to all 15 listening
  recordings and the play-alongs; also in the backing bar's practice tools.
  Loop check runs on a 40 ms timer while playing for tight loop points.
- Record yourself: in the backing bar practice tools. Mic captured with
  echoCancellation/noiseSuppression/autoGainControl OFF (they erased the
  backing and distorted instruments). Students play through speakers, not
  headphones. Playback + Save (download) + Delete. Needs https or localhost,
  so it is disabled from a double-clicked file (a note explains this).
- Backing tracks: persistent bottom bar, 2 tracks, whole-track loop, and the
  practice tools drawer (A to B + record) with student-facing explanations.
- Notes: per tune, per tab, per recording (Store.getKeyedNote/setKeyedNote).
- Engraving rules (applied via `tools/engrave.py`, music21): straight
  quavers beam in fours per half-bar with the rest exception (rest on 1 or 3
  gives rest, lone quaver, beamed pair); tuplets keep per-beat beaming; stems
  by position with beam-majority override. Recorded in the assistant's
  leadsheet-notation-rules memory.
- 4-bar systems everywhere (5 with anacrusis), adaptive engraving widths
  760/1500/2200 then responsive SVG scaling. Piano grand-staff files had
  page breaks converted to system breaks so 4-bar holds.
- Corrected Miles solos in ALL FOUR transpositions. Concert was derived from
  the corrected Bass MuseScore file (up an octave, treble clef, normalised).
- Missing-audio fallback: if a recording 404s (the public site ships without
  audio), players swap to a friendly note; backing bar shows a short message.
- `.gitignore` excludes `audio/*` (all formats, including the .m4a).
- Side-panel jazz photos on wide screens; tempo shown as a range (70 to 200).
- Dead files removed (old melody.js/miles.js/cannonball.js and the unused
  scores.melody config).
- MULTI-TUNE (2026-07-05): app fully generalised, a tune is pure data.
  window.INSTRUMENTS is global (instrument -> concert/bb/eb/bass);
  tune.playalong holds the play-along recording (was hardcoded in app.js);
  scores.melody[] and scores.solos[] are declarative (id prefixes get the
  reader's transposition appended; playalong: true pins the recording);
  scores.samples maps instrument -> exact score id; tabs render only for
  content the tune has, first available tab opens. hasAnacrusis also
  detects a full first bar of leading rests (>= 1 beat) then pickup notes,
  in both scores.js and the kit.
- TUNE KIT: tools/add_tune.py + tools/Add Tune.bat + tools/ADDING-A-TUNE.md.
  Drag a folder (melody/ solos/ samples/ study/ piano/ bass/ audio/) onto
  the bat: transposes concert sources to all four readings, applies
  tools/engrave.py rules, 4-bar relayout (5 with pickup), wraps everything,
  copies audio with slug prefix, appends an EDIT ME tune block to data.js,
  bumps SCORE_V and ?v=N. Tested end to end with a synthetic tune
  (verified tabs/transposition/playalong/pickup layout) then removed.
  Kit hardened while onboarding WORK SONG (2026-07-07): --replace / y-prompt
  rebuilds an existing tune (removes its data block, scores, audio); friendly
  folder names accepted (Piano Comping/Bass Lines/Sample Solos/Theory etc.);
  sample instruments read from generator file names (Developed_Solo_* ->
  instrument, electric bass -> Bass); chip labels prefer meaningful file
  names, fall back to movement-title inside machine-named exports; Level 10
  sorts after 9; chordscales no longer swallowed by the chords prefix;
  study/melody.musicxml skipped (collides with the real melody).
- WORK SONG added via the kit from Desktop\Work Song: melody, 2 solos
  (Cannonball/Nat Adderley), 6 sample solos, 4 study types, 8 piano levels,
  10 bass lines, playalong + 2 backing + 8 listening. Words written
  (facts, shed, caption, 8 guidance paragraphs, 10 bass descs, 8 sigs).

- STUDENT BUILD (2026-07-10): speed control (0.5/0.75/0.9/1x, pitch kept)
  on every listen/playalong player (js/abloop.js) and the backing track;
  METRONOME (Web Audio lookahead scheduler, tap tempo, seeded from tune
  tempo) and tonic DRONE (parsed from tune key) in the backing bar tools;
  score render CACHE (instant tab flips) + ZOOM toggle for dense scores +
  PRINT button per score (js/scores.js addControls); teacher NOTICE
  (window.NOTICE in data.js) on the setlist; "Download all my notes"
  export (Store.dump); Cormorant Garamond self-hosted variable woff2
  ENABLED in tokens.css; PWA: manifest.json + icons (assets/icons, C2 on
  charcoal) + sw.js (stale-while-revalidate, audio network-only, registers
  on https only); orphaned AL audio deleted (~77MB); GIT INITIALISED with
  first commit (audio excluded); tools/New Tune.bat (folder template +
  checklist), Add Tune.bat opens data.js + app after success,
  tools/Publish.bat (one-click commit+push once remote set), PUBLISHING.md
  = user's one-time GitHub Desktop + Pages setup.

## Outstanding / next up
1. PUBLISHED (2026-07-10): live at https://djsumd.github.io/JazzCombo/
   (repo github.com/DjSumd/JazzCombo, public, audio excluded, credentials
   cached in Windows credential manager). tools/Publish.bat now publishes
   any change with one double-click.
2. CLASS AUDIO SERVER LIVE (2026-07-10): Cloudflare R2 bucket combo2-audio
   (28 files) + worker at https://combo2-audio.djsumd.workers.dev
   (code in tools/cloudflare; CLASS_KEY secret = the class password, said
   in class only, change with `npx wrangler secret put CLASS_KEY`).
   window.AUDIO_REMOTE in data.js points at it; students unlock once per
   device ("Unlock class audio"). Upload new audio with
   tools/Upload Audio.bat. wrangler is OAuth-logged-in on this machine.
3. PIPELINE OVERHAUL (2026-08-07), from the full audit: kit validates every
   source BEFORE deleting anything (friendly per-file errors); .mxl
   accepted; sharp-key transpositions respelled (no 8-sharp signatures or
   double accidentals); slug-prefix-safe audio cleanup; id/audio collision
   suffixing; empty-TUNES comma fix; key/tempo/bars auto-detected;
   playalong link + plain-melody fallback; unmatched folders warned about.
   Words split into js/words/ (rerun-safe, backup of old data.js block to
   tools/backups/). Anacrusis verdict shipped per score (SCORES_META,
   migrated for all 108 files) fixing the miniature Work Song renders.
   Lessons generalised + per-tune LESSON_NOTES (Work Song no longer shows
   Autumn Leaves facts). engrave.py: non-4/4 bars left alone, chord
   symbols filtered from beam/stem logic. Worker: ranges clamped, 416 on
   unsatisfiable, real HEAD support (deployed). New tooling:
   upload_audio.py (skip-unchanged manifest tools/.uploaded.json, loud
   failures), check_site.py (syntax, score/audio existence, upload state,
   EDIT ME), publish.py (preflight, auto ?v bump, push verify, live poll),
   Finish Tune.bat, add-tune skill, MANUAL.html.
4. Optional: convert the Ray Brown .wav to mp3 (no ffmpeg on this machine).
5. User to eyeball on a wide screen: side photos, lesson panels, new
   practice tools drawer, and test record + speed + metronome on a phone
   once published.

## Gotchas (for whoever continues)
- The local python dev server intermittently resets on large score files
  (ERR_CONNECTION_RESET on ~145 KB piano-8.js); restart the server. Not a
  problem on GitHub Pages or file://.
- The preview screenshot tool wedges in some sessions; verify via DOM eval.
- Recording needs a secure context; test the mic path on the published site.
- Adding a new score: wrap the MusicXML into a `.js` that sets
  `window.SCORES["<tune>"]["<id>"]`, 4-bar `<print new-system>` breaks
  (no page breaks: the app ignores them and systems merge), reference the id
  in `js/data.js`, bump SCORE_V.
- Engraving normaliser lives in the project at `tools/engrave.py` (music21).
  Import `normalise` from it when wrapping new scores: it rebeams straight
  quavers in fours per half-bar with the rest exception, and sets stems by
  position with beam-majority override.
