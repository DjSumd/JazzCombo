---
name: add-tune
description: Add a tune to the Combo 2 Practice Companion end to end - run the tune kit on a source folder, draft all the words in Dijon's voice for approval, add lesson notes, upload audio to the class server, publish, and verify the live site. Use when Dijon says "add <tune>", "add-tune words for <tune>", or drops a tune folder path.
---

# Add a tune, end to end

You are helping Dijon (jazz educator, Mount Lawley SHS) add a tune to the
Combo 2 Practice Companion in this folder. House style throughout:
Australian English, NO em-dashes anywhere, warm plain language for high
school students, teaching text written in Dijon's voice.

## The pipeline

1. **Run the kit** (skip if he already ran Add Tune.bat - check whether the
   tune is in `js/data.js`):
   `python tools/add_tune.py "<source folder>"` (add `--replace` only with
   his explicit go-ahead). The kit validates every file BEFORE changing
   anything, so a failure here is safe; relay its friendly error and stop.
   Read its summary: warnings about skipped files, odd labels or detected
   key/form matter and should be reported to him.

2. **Draft the words** in `js/words/<slug>.js` (the kit created a stub with
   EDIT ME markers; his words are NEVER in data.js). Use the two existing
   words files (`js/words/autumn-leaves.js`, `js/words/work-song.js`) as
   style exemplars for register, length and musical depth. Write:
   - facts: key, tempo range, feel, form (verify against the score files)
   - shed: one or two sentences of this week's focus
   - playalongCaption: name the actual recording
   - guidance: one ~100 word practice paragraph per tab
   - bass: per-level overrides ONLY where the tune adds something specific
     (the app ships stock text for each level; do not repeat it)
   - sigs: ~60 words per listening recording: who the artist is and why
     this version matters. Reuse phrasing consistency with existing sigs
     for artists who appear on other tunes.

3. **Lesson notes**: add a `window.LESSON_NOTES["<slug>"]` block in
   `js/lessons.js` (see the two existing blocks): per-subject paragraphs of
   tune-specific fact (origin, form, keys, the recordings on its tabs).
   Only write subjects the tune has tabs for. Never edit the shared essays
   to mention the tune.

4. **Show him the words before saving as final.** Print the shed, one
   guidance paragraph and one sig as samples and ask him to approve or
   adjust the register. The text goes out under his name to his students.

5. **Check**: run `python tools/check_site.py` and fix everything it
   reports. Then open the app (preview or file://) and verify each new tab
   renders, chips read well, and the play-along appears where expected.

6. **Upload + publish** (only after his explicit yes):
   `python tools/upload_audio.py` then `python tools/publish.py`.
   Both check their own success; relay failures honestly.

7. **Verify live**: fetch https://djsumd.github.io/JazzCombo/ and confirm
   the new tune appears and its scores load. Remind him the class audio
   password unlocks the recordings for students at home.

## Words-only mode

If he says "add-tune words for <tune>" the kit has already run: do steps
2 to 5 only, then remind him Finish Tune.bat (or steps 6 to 7) publishes.

## Guard rails

- NEVER write his words into `js/data.js`; they live in `js/words/`.
- NEVER run `--replace` without his explicit confirmation in this session.
- The class audio password must never be written into any repo file.
- Audio files stay out of git (`audio/` is gitignored); they go to the
  class server via upload_audio.py instead.
