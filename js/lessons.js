/* Full lessons, one per subject. University-level companion text shown in a
   collapsible panel on each tab. The essays are shared between tunes, so
   they stay general; everything specific to one tune lives at the bottom in
   window.LESSON_NOTES and is shown first as an "On <tune>" panel.
   Shapes:  LESSONS[subject] = { title, intro, sections: [{ h, ps: [...] }] }
            LESSON_NOTES[tuneId][subject] = [paragraphs]
   House style: Australian English, no em-dashes. */

window.LESSONS = {

  /* ------------------------------------------------------------------ */
  melody: {
    title: "The melody: construction, harmony and interpretation",
    intro: "This lesson looks at what a standard is, how strong melodies are engineered, why they fit their chords so well, and how to move from reading a melody to owning it. The On panel above covers this tune in particular.",
    sections: [
      { h: "What a standard is",
        ps: [
          "A standard is a piece the whole jazz community knows, so that musicians who have never met can play together without rehearsal. Standards began life as show tunes, film songs and jazz originals, and survived because improvisers found their harmony worth living inside. Learning a standard deeply, rather than many tunes shallowly, is how jazz musicians have always built their craft."
        ] },
      { h: "Know the form",
        ps: [
          "Every tune has a form: a fixed number of bars with a shape, such as a 32 bar AABA or a 12 bar blues, that the band loops for the whole performance. Each trip around the loop is a chorus. Knowing the form is not optional. It is what stops you getting lost, and it is how you hear a soloist building a story: everything they play sits somewhere on that map. Before anything else, count your tune's form until you can feel each section arrive."
        ] },
      { h: "How melodies are engineered",
        ps: [
          "Strong melodies are economical. Take one short idea, a motif, then repeat it, move it up or down in sequence, or answer it, changing one thing at a time. This is classical melodic craft, the same devices you find in Bach or Mozart, and jazz standards are full of it. Study this tune's melody and find its motif: where it repeats exactly, where it repeats changed, and what direction the whole line travels.",
          "When you improvise later, that is the lesson to steal: a simple idea, repeated with one thing changed, is far stronger than a stream of unrelated notes."
        ] },
      { h: "Melody and harmony",
        ps: [
          "Check each long note of a good melody against the chord symbols and a pattern appears: the held notes are usually chord tones, and very often the third or seventh, the guide tones that define each chord. As the harmony moves, the same held note changes job, the third of one chord becoming the seventh of the next. This is why great tunes sound inevitable, and it is why the Melody and Theory tabs in this app are really one lesson in two views. Play a long melody note, name its function in the chord of the moment, and watch its role change as the next chord arrives."
        ] },
      { h: "Swing quavers and articulation",
        ps: [
          "Written quavers in jazz are not played evenly. At medium tempos they lean towards a triplet feel, with the first of each pair longer and the second shorter and slightly accented. As tempo increases the pairs flatten out towards even. This is a matter of ear, not arithmetic: copy recordings rather than counting ratios.",
          "Articulation carries as much identity as the notes. Default to legato, tonguing lightly so notes connect, accent the offbeats gently, and release long notes with shape rather than clipping them. Horn players should breathe where a singer would breathe, at the ends of phrases, never in the middle of one."
        ] },
      { h: "Phrasing like a singer",
        ps: [
          "Many standards carry a lyric, and the great instrumental versions phrase as though the words were still there. If your tune has one, find it and learn it, even silently. It tells you where the sentence begins and ends, which notes are stressed syllables, and where the emotional weight of each phrase sits. Playing a melody without knowing its lyric is like reciting a poem in a language you do not speak."
        ] },
      { h: "From the page to a personal statement",
        ps: [
          "The written melody is a skeleton, not a script. Compare it with how the artists on the Listen tab state the head: they delay entries, leave space, drop notes out, and let the rhythm section breathe. They never destroy the identity of the tune, but they place it, like a great actor delivering a familiar line.",
          "Work through three stages. First learn the melody exactly as written until it is effortless from memory. Second, keep the pitches but experiment with placement: start phrases a beat late, hold notes longer, sit behind the beat. Third, ornament sparingly, a grace note here, a turn there. If a listener can no longer recognise the song, you have gone too far."
        ] },
      { h: "Memorisation method",
        ps: [
          "Memorise in phrase sized chunks, one four bar phrase at a time, and join them only when each is secure. Sing each phrase away from your instrument before playing it, because what you can sing you truly know. Test yourself by starting from the middle of the form, playing the melody at different octaves, and eventually taking the first phrase through other keys.",
          "You know the melody when you can: sing it unaccompanied and stay in key; play it from memory with the backing track at slow, medium and brighter tempos; and name the chord underneath every long note without looking."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  solos: {
    title: "Transcribed solos: how improvisers build lines",
    intro: "A transcription is a window into a master musician's thinking. This lesson covers why transcription is the core discipline of jazz study, how to work on one properly, and the line-building devices you will find inside the solos on this tab.",
    sections: [
      { h: "Why transcription is the centre of jazz study",
        ps: [
          "Jazz is an aural tradition. The music was developed by ear, transmitted by recordings, and only afterwards written down. Notation is a record of what happened, not the source of it. Transcribing, meaning learning a recorded solo by ear, is how nearly every significant improviser in history acquired the language, in the same way children acquire speech: by imitating fluent speakers."
        ] },
      { h: "The method, step by step",
        ps: [
          "Work in small pieces, one phrase of two to four bars. Use the play along player above the score and its A to B loop to isolate the phrase. Listen until you can sing it accurately from memory, away from the recording. Then find it on your instrument by ear, slowly, before you look at the notation. Only use the written music to check and correct.",
          "This order matters. If you read first, the phrase enters your eyes and fingers but not your ears, and it will never surface in your own playing. Ear first, instrument second, paper last.",
          "Once a phrase is under your fingers, analyse it: name what each note is doing against the chord. Then move it: play it over the other cadences of the tune, and in other keys. A phrase you can only play in one place is a museum piece; a phrase you can deploy anywhere is vocabulary."
        ] },
      { h: "Chord tones on strong beats",
        ps: [
          "The first law of bebop era line building: chord tones, meaning the root, third, fifth and seventh, tend to land on the strong parts of the bar, while scale steps and chromatic notes fall in between. Test any bar of the busiest solo on this tab against this and you will find it holds with striking consistency. The line spells the harmony as it goes, which is why these solos would still make sense played completely alone.",
          "When you practise, reverse engineer this: put a chord tone on beat one and beat three of each bar and fill the gaps by step. That single constraint will make your lines sound organised immediately."
        ] },
      { h: "Approach devices: the connective tissue",
        ps: [
          "Between chord tones, this language uses a small set of standard connectors. A chromatic approach arrives at a target from a semitone below or above. An enclosure surrounds the target, typically the scale note above then the semitone below, before landing. Passing tones fill the gap between two chord tones. The bebop scale is a scale with one added chromatic passing note, arranged so that chord tones keep landing on the beats.",
          "Hunt for these in the solos. Circle every enclosure you can find in one chorus. Once you can see them, you will start to hear them everywhere in this music, and then you can build your own."
        ] },
      { h: "One cadence, one line",
        ps: [
          "Most standards are chains of ii V I cadences, which is exactly why teachers assign them. Improvisers do not think one chord at a time through a cadence; they play a shaped line that traverses the whole ii V I as one gesture, usually riding the guide tone resolutions. When you extract a phrase from these solos, extract the whole cadence's worth, and file it as a ii V I line, not as three chords' worth of fragments."
        ] },
      { h: "Rhythm, space and phrasing",
        ps: [
          "Where a phrase starts matters more than what it contains. Notice how often great players enter after beat one, how phrase lengths vary, and how much silence the sparser players leave. Space is not the absence of music; it is punctuation, and it is what lets the rhythm section answer. Notice also placement against the beat: laying back slightly for relaxation, pushing for urgency.",
          "As intensity rises across a solo you will hear rhythmic devices before you hear pitch devices: triplets, double time bursts, repeated rhythmic figures. Steal the shapes of intensity, not just the notes."
        ] },
      { h: "Motivic development: telling a story",
        ps: [
          "Great solos are built the way tunes themselves are built: an idea is stated, repeated, varied, moved up or down in sequence, stretched or compressed. Follow one chorus and track a single motif through it. This is the same discipline composers call development, done in real time. When you improvise, try the exercise of making your second phrase a variation of your first, and your third an answer to both."
        ] },
      { h: "Articulation and sound",
        ps: [
          "Half the language is not on the page: accents on upbeats and at changes of direction, ghosted notes that are fingered but barely sounded, slurred pairs, scoops and falls. This is precisely why you learn from the recording rather than the transcription. Aim to reproduce the feel of the phrase so closely that someone listening could not tell you from the record. That standard, called shadowing, is what turns imitation into absorption."
        ] },
      { h: "From imitation to a personal vocabulary",
        ps: [
          "Keep a lick journal, and the notes box on this tab is a fine place for it. For each phrase you learn, record where it came from, what it is doing harmonically, and where you have used it. One phrase learned this deeply each week, moved through keys and deployed over the backing track, will transform your playing inside a year. Ten solos skimmed will not.",
          "The end goal is not to sound like the players you copy. It is to pass their language through your own ear and hands so many times that what comes out eventually carries your accent."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  chords: {
    title: "Chords: construction and function",
    intro: "This lesson covers how seventh chords are built and how functional harmony, the grammar of tonal music, actually works. The On panel above walks through this tune's own changes.",
    sections: [
      { h: "Building seventh chords",
        ps: [
          "Jazz harmony is built in stacked thirds. A triad is root, third and fifth; add another third and you have a seventh chord, the basic unit of jazz. The quality of a chord is decided by whether its third, fifth and seventh are major, minor, perfect or flattened.",
          "Five qualities cover most of tonal jazz. The minor seventh (such as Cm7: C, E flat, G, B flat), the dominant seventh (F7: F, A, C, E flat), the major seventh (B flat major 7: B flat, D, F, A), the half diminished or minor seven flat five (Am7 flat 5: A, C, E flat, G), and the minor sixth (Gm6: G, B flat, D, E). Spell each quality aloud from your tune's chord reference until they are automatic."
        ] },
      { h: "Function: the ii V I engine",
        ps: [
          "Chords are not isolated colours; they have jobs. Tonal music runs on a cycle of tension and release: a predominant chord (the ii) leans towards a dominant chord (the V), which demands resolution to the tonic (the I). Root movement falls in fifths, the strongest progression in Western music. Learn to see each ii V I unit as a single word rather than three letters, because that is how improvising musicians read harmony."
        ] },
      { h: "Why the dominant chord pulls",
        ps: [
          "Inside every dominant seventh is a tritone, the unstable interval between its third and seventh. In F7 that is A against E flat; the A wants to rise to B flat and the E flat wants to fall to D, which lands you inside the tonic chord of B flat. That physical pull is the engine of tonal music. When you can hear the tritone resolving, you can hear where harmony is going before it gets there."
        ] },
      { h: "Minor key harmony",
        ps: [
          "Minor cadences differ from major ones in principled ways. The ii chord in minor is half diminished, its flattened fifth borrowed from the minor scale. The V chord needs a raised leading note that natural minor does not contain, so it is borrowed from the harmonic minor scale: that accidental is what makes a minor cadence bite, and spotting it on a lead sheet tells you instantly that the music has turned towards a minor key.",
          "The tonic of a minor key usually arrives as a minor sixth or minor major seventh chord rather than a minor seventh. The sixth gives a stable, settled colour appropriate to a point of arrival, where a minor seventh would make the tonic sound like another ii chord about to travel somewhere else."
        ] },
      { h: "Harmonic rhythm",
        ps: [
          "Harmonic rhythm is the rate at which chords change, and every tune has its own pacing: some move one chord per bar, some sit on one chord for four bars, most mix both. Map your tune's pacing. Where the harmony slows you can stretch out melodically, and where it quickens your lines need to tighten their aim."
        ] },
      { h: "Voice leading between chords",
        ps: [
          "Chords connect most smoothly when each voice moves the smallest possible distance. When roots fall in fifths, the upper notes barely move at all: one note is usually shared between adjacent chords and the others move by step. Play the chords as arpeggios but connect them by nearest note rather than jumping to each new root and you will hear the difference immediately. The Guide tones view isolates exactly this skeleton, and the Piano tab shows it becoming real accompaniment."
        ] },
      { h: "How to practise this",
        ps: [
          "Arpeggiate every chord in the form, root to seventh and back, slowly with the backing track, saying each chord name aloud. Then start each arpeggio from its third, then from its seventh. Then practise moving between adjacent chords by nearest note only. Finally, improvise using chord tones alone, no scales, for a full chorus. Musicians who can do that convincingly never sound lost when they add the rest of the scale back in."
        ] },
      { h: "Beyond the seventh: a preview of tensions",
        ps: [
          "Above the seventh, chords extend to ninths, elevenths and thirteenths, the tensions that give jazz its colour. They are the same stacked thirds continued, and which tensions fit is decided by the chord scale, covered in the Chord scales lesson. Most melodies already touch tensions in passing, and every voicing level in the Piano tab beyond the shells is adding exactly these notes."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  guidetones: {
    title: "Guide tones: the voice-leading skeleton",
    intro: "Two notes per chord, the third and the seventh, carry nearly all the harmonic information in tonal jazz. This lesson explains why, and shows how to use them in soloing and accompaniment. The On panel above traces the line through this tune.",
    sections: [
      { h: "Why the third and the seventh",
        ps: [
          "The root tells you where a chord is planted and the fifth mostly doubles that information; neither tells you what kind of chord it is. The third determines major or minor. The seventh determines whether the chord is stable or wants to move. Between them, these two notes, the guide tones, define both the identity and the intention of every chord. A bassist supplies the root; the guide tones supply the meaning."
        ] },
      { h: "The seven to three resolution",
        ps: [
          "The signature move of tonal jazz is this: the seventh of one chord falls by a semitone or tone to become the third of the next, while the other guide tone holds still. In Cm7 moving to F7, the B flat falls to A while the E flat stays. In F7 moving to B flat major 7, the E flat falls to D while the A holds. Every ii V I executes this same handshake.",
          "This is the tritone resolution from the Chords lesson seen from inside the voices, and it is the oldest rule in Western harmony: sevenths resolve downward by step. Bach's chorales obey it and so does every bebop solo."
        ] },
      { h: "Reading the two voice reference",
        ps: [
          "Read this tab's two voice reference from left to right and you will see the whole tune reduced to two interleaved lines that take turns stepping downward: one voice holds while the other falls, then they swap.",
          "Notice how little movement there is. Whole sections of harmony are traversed with each voice moving only a few steps. That economy is what smooth harmony means, and it is the model for how your own lines and voicings should travel between chords: by the nearest available note, not by leaping to each new root."
        ] },
      { h: "Guide tones as a solo skeleton",
        ps: [
          "The single most efficient improvisation exercise on any tune: play only guide tones, in time, with the backing track, choosing whichever of the two lets you move by the smallest step at each change. It uses two notes per bar and it will sound harmonically perfect, because you are playing the skeleton that every great solo hangs from.",
          "Then decorate. Approach each guide tone from a step above, then from a semitone below, then enclose it with both. You are now improvising real jazz language, built outward from the strongest possible frame. Compare the transcribed solos and you will find the masters doing exactly this: their long notes and phrase targets are overwhelmingly thirds and sevenths."
        ] },
      { h: "Guide tones in accompaniment",
        ps: [
          "The first levels of the Piano tab are guide tones made physical: two note shells, in either hand, then over a bass root. Pianists from Bud Powell onward built left hand accompaniment on exactly these shells, leaving the right hand free for melody. Horn players in a section sustain guide tone lines behind a soloist as backgrounds. Arrangers voice ensembles outward from them. It is the same two notes doing all of these jobs."
        ] },
      { h: "Training your ear on them",
        ps: [
          "Sing the guide tone line through the whole form with the backing track, one voice at a time, then swapping voices at each phrase. When you can do that from memory you will discover you can hear the tune's harmony without an instrument, which is the actual goal: harmony as something heard, not calculated.",
          "Then carry the skill outward: on any new tune you learn, find and sing the guide tone lines first. It is the fastest known route into a set of changes, and it never stops being useful, from your first standard to conservatoire auditions and beyond."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  chordscales: {
    title: "Chord scales: a colour map for improvisers",
    intro: "Chord scale theory pairs every chord with a scale containing its chord tones plus the tensions that colour it. This lesson explains the system and is honest about its limits. The On panel above maps this tune chord by chord.",
    sections: [
      { h: "What chord scale theory is",
        ps: [
          "The idea, developed from George Russell's work in the 1950s and codified in the conservatoire tradition since, is that a chord and a scale are two views of the same object: play the scale's notes as a stack and you get the chord with its available tensions; lay the chord out stepwise and you get the scale. A chord symbol therefore implies a pool of usable notes, not just four.",
          "Treat it as a map, not a method. The map tells you which notes are available; it does not tell you what to play. Melody comes from the devices in the Solos lesson. Scales supply the pool, voice leading supplies the direction."
        ] },
      { h: "Modes: seven scales from one",
        ps: [
          "Start a major scale from each of its seven degrees in turn and you get seven modes, each with its own colour and its own natural chord. Jazz names them with Greek names: Ionian, Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian, from the first to the seventh degree. Modes are not exotic extras; they are simply the major scale heard from different homes, and they answer the question of which scale fits which chord within a key."
        ] },
      { h: "One pool, many names",
        ps: [
          "Here is the insight that simplifies everything: within one key, most of a tune's chord scales turn out to be the same seven notes wearing different names. Several chord symbols, one pool. What changes from chord to chord is not the scale but the hierarchy inside it: which notes are chord tones to land on, and which are passing colour. The genuinely new notes usually arrive only at the minor cadences, where the dominant borrows its raised leading note. Find those moments in your tune; they are where the real colour lives."
        ] },
      { h: "Chord tones, tensions and the so-called avoid note",
        ps: [
          "Within any chord scale the notes rank in three tiers. Chord tones are home: land on them, end on them. Tensions, the ninths, elevenths and thirteenths, are colour: beautiful in passing or sustained deliberately for effect. One or two notes per scale sit a semitone above a chord tone and clash if leaned on, the classic case being the fourth degree over a major chord. Avoid note is a poor name: nothing is forbidden, but these notes are passing notes, spice rather than food. The skill is not omitting them; it is resolving them."
        ] },
      { h: "How to practise scales so they become music",
        ps: [
          "Never practise a chord scale as a mindless ladder. Practise it aimed at a target: run the scale to land on the third of the chord on beat one, then on the seventh. Practise starting and stopping on each chord tone in turn. Play the scale in broken thirds. Most importantly, connect scales across the barline by nearest note, so that the line flows through the change instead of restarting at each new root: that is the guide tone principle governing scalar playing.",
          "Then merge the map with the vocabulary from the Solos lesson: scale fragments joined by enclosures and chromatic approaches, targeting guide tones. That combination is, to a first approximation, the bebop language."
        ] },
      { h: "An honest criticism, and the balance",
        ps: [
          "Chord scale thinking has a known failure mode: solos that run up and down the correct scales and say nothing, because scale correctness has replaced melody. The masters you are transcribing largely thought in melodies, chord tones and voice leading, and the recordings came before the theory that explains them. Use chord scales the way a writer uses a dictionary: essential for knowing what is available, useless as a way of composing sentences. Ears lead, theory confirms."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  keycentres: {
    title: "Key centres: hearing harmony in paragraphs",
    intro: "Chords are words; keys are paragraphs. This lesson shows how tunes organise their bars around tonal centres, how to analyse that with Roman numerals, and how thinking in key centres transforms improvising. The On panel above maps this tune's centres.",
    sections: [
      { h: "What a key centre is",
        ps: [
          "A key is a gravitational field: one note, the tonic, that all the others lean towards, with a scale and a family of chords that belong to it. Hearing in key centres means noticing which field you are inside at any moment, rather than treating every chord as a separate event. It is the difference between reading letter by letter and reading whole phrases."
        ] },
      { h: "Cadences define keys",
        ps: [
          "A key is established by its cadence, the ii V I motion that aims at its tonic. Wherever a lead sheet strings together a ii V I, it is planting a flag on that key, however briefly. The technical term for a brief lean into another key is tonicisation, as opposed to a full modulation that settles there. Most standards tonicise constantly while staying loyal to one home, which is why they feel varied yet unified.",
          "Relative keys, a major and the minor a third below it, share a key signature and all seven notes; what distinguishes them is the centre of gravity. The audible signal of a shift to the relative minor is usually one accidental: the raised leading note inside the minor key's dominant chord. Train yourself to notice that note on any chart."
        ] },
      { h: "Roman numeral analysis",
        ps: [
          "Analysts label chords with Roman numerals for their scale degree within the key: in B flat major, Cm7 is ii7, F7 is V7, B flat major 7 is I major 7. In G minor, Am7 flat 5 is ii half diminished, D7 is V7, G minor 6 is i6. The power of numerals is that they are transposable understanding: ii V I is the same idea in every key, which is why alto players and bass players reading different pitches in this app are studying identical harmony.",
          "Do the exercise properly once on your tune: write the numeral under every bar of the form, marking which key each cadence belongs to. It takes ten minutes and permanently changes how you see lead sheets, because you will begin recognising the same numerals in every standard you ever learn."
        ] },
      { h: "Improvising by key centre",
        ps: [
          "Here is the practical payoff. Instead of changing scale every bar, improvise in paragraphs: one parent scale over each whole key area, adjusting only where the harmony genuinely changes colour. Fewer decisions per bar means more attention available for melody, rhythm and story, and it is far closer to how experienced players actually think.",
          "The refinement is knowing when to zoom back in. The key centre view covers most of a form; the chords that carry a genuinely new note reward chord level attention. Zoom out by default, zoom in at the hinges."
        ] },
      { h: "Training the ear for keys",
        ps: [
          "Sing the tonic note and hold it, silently or aloud, while the backing track moves through the changes: feel which chords agree with it and where it stops feeling like home, then switch to the new tonic. Listen to the recordings on the Listen tab and try to notice each key shift without looking at anything. When you can feel that shift in your body, you have stopped decoding harmony and started hearing it, and every tune you learn afterwards will come faster."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  piano: {
    title: "Piano voicings and comping: from shells to colour",
    intro: "Comping, from accompany and complement, is real time arranging: choosing which notes of the harmony to sound, where in the register, and when. This lesson explains the eight levels on this tab as one graded system, and the musicianship that surrounds them.",
    sections: [
      { h: "What comping actually is",
        ps: [
          "An accompanist is not playing chords at the music; they are composing a counterpoint of harmony, rhythm and texture underneath a melody or soloist, in conversation with the bass and drums. Every choice, of voicing, register, density and rhythmic placement, either supports or crowds the person out front. The eight references on this tab give you the pitch material; this lesson supplies the judgement."
        ] },
      { h: "One principle governs all eight levels",
        ps: [
          "Voice leading by nearest note. Whatever the voicing size, each finger moves the smallest possible distance to the next chord, one voice often holding still while others step. Watch any level of these references and you will see the hands barely move while the harmony travels the whole form. That stillness is not laziness; it is the sound of smooth harmony, inherited directly from the guide tone lines on the Theory tab."
        ] },
      { h: "Levels 1 to 3: guide tone shells",
        ps: [
          "The first three levels are the third and seventh of each chord, in the right hand, in the left hand, then over a bass root. Two notes are enough to comp convincingly, because they carry the chord's identity and execute the seven to three resolutions at every change. Bud Powell built the bebop left hand on exactly these shells.",
          "Register matters from the start. Close intervals played too low turn to mud, a boundary known as the low interval limit, so the shells sit near middle C where they speak clearly. When the root is added underneath in level three, you are hearing the full functional picture: bass note plus meaning."
        ] },
      { h: "Levels 4, 5 and 7: three note voicings",
        ps: [
          "Adding one note to the shell buys a fuller texture while keeping the hand compact. The added note is chosen for what it earns: a fifth stabilises, a ninth or thirteenth colours. Play these levels and listen for how the added voice changes the emotional temperature without disturbing the guide tone skeleton underneath. Level seven places the three note shape over a root, the classic solo piano reduction, and the clearest picture of how a pianist and bassist divide the labour in a band."
        ] },
      { h: "Level 6: rootless voicings, the modern mainstream sound",
        ps: [
          "The voicings labelled 3 5 7 9 and 7 9 3 5 are the two standard forms of the rootless voicing, associated with Bill Evans and Wynton Kelly and the default mainstream sound since the late 1950s. The root is omitted entirely, because the bass player owns it, and the freed finger plays the ninth.",
          "The two forms exist for voice leading: as the harmony moves in fifths, alternating the 3 5 7 9 shape with the 7 9 3 5 shape lets the hand stay in one small region of the keyboard while every voice resolves by step. Work the ii V I cadences slowly, alternating forms, and feel how the changes happen under almost stationary fingers. Then listen for this exact sound behind the soloists on the classic records on the Listen tab."
        ] },
      { h: "Level 8: five note voicings",
        ps: [
          "Doubling and spreading brings weight and shine, suited to ballads, ensemble figures and moments that call for grandeur. The lesson of the biggest voicings is restraint: density is a dynamic level, and a texture that is always full is as monotonous as one that is always loud. Master pianists spend most of the night below their maximum."
        ] },
      { h: "Rhythm: the other half of comping",
        ps: [
          "The references are written in sustained values so the harmony is clear, but real comping is rhythm. The foundational figure is the Charleston, an attack on beat one and another on the and of two, displaced and varied endlessly. Anticipating a chord by half a beat, striking on the and of four before the barline, is what makes accompaniment swing rather than plod.",
          "Practise each level with the backing track in three modes: sustained whole notes, a strict Charleston, then free rhythm reacting to what you hear. Comping behind a melody or soloist is a listening exercise before it is a playing one: leave space when they speak, answer when they breathe."
        ] },
      { h: "Why non-pianists must study this",
        ps: [
          "Horn players and bassists: this tab is for you as well. The piano voicings are the harmony your lines swim inside; knowing that the pianist is sounding a ninth over the ii chord tells you why that note feels so good to land on. Bassists learn what the pianist leaves to them. Guitarists translate the shells and rootless forms directly. And every arranger who ever voiced horns learned it first as keyboard voicings. Even away from a piano, spelling these voicings trains harmonic imagination faster than almost any other exercise."
        ] },
      { h: "A practice sequence",
        ps: [
          "Take one level per week or fortnight. Learn it around the full form from the reference, then from the chord symbols alone, then with eyes closed finding each next chord by nearest note. Add the metronome or backing track and the Charleston rhythm. Graduate to the next level only when the current one no longer needs thought. By level six you will own the sound heard on most records made in the last seventy years."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  bass: {
    title: "The bass line: architecture of time and harmony",
    intro: "The bass is the hinge of the band: the one instrument responsible for both the harmony's foundation and the time's forward motion. This lesson explains the ten graded lines on this tab as one system, from roots in crotchets to the full bebop walk and the bossa groove, and the craft that surrounds them.",
    sections: [
      { h: "What the bass actually does",
        ps: [
          "Every other member of the band leans on the bass twice over. Harmonically, the bass note determines how everything above it is heard: the same piano voicing over a different bass note becomes a different chord. Rhythmically, the bass defines the pulse's centre of gravity; drummers decorate time, but bassists state it. This is why a band with a strong bassist and average soloists sounds good, and the reverse rarely does.",
          "A walking bass line is therefore two compositions at once: a slow one, the roots landing on the barlines that spell the form, and a fast one, the journey between those roots. The ten variants on this tab isolate those two layers and then recombine them."
        ] },
      { h: "Level 1: roots, the irreducible job",
        ps: [
          "Four crotchets a bar on the root looks like a beginner exercise and is anything but. It exposes the two things that cannot be faked: sound and time. Every note wants the same length, the same weight and the same placement against the beat, with a fraction of forward lean. Practise it until a listener could transcribe the tune's chord changes from your line alone, because they can: roots in time are the harmony."
        ] },
      { h: "Levels 2 to 4: the two feel",
        ps: [
          "The two feel, roots and fifths in minims, is jazz's default setting for melodies: buoyant, spacious, leaving room for the tune to speak. Count in two, not four; the physical feeling is a gentle bounce, not a march. The fifth is the perfect partner note because it supports the root without changing the harmony's meaning.",
          "Level 3 adds the approach: the end of each bar steps or slides into the next root so the harmony arrives feeling inevitable. Level 4 adds the human touches, skips, triplet pickups and ghost notes, the percussive x noteheads played with the left hand damping the string. Listen to how a bassist like Ray Brown plays a two feel: the decoration never disturbs the down beats. That discipline, ornament without instability, is the entire lesson of level 4."
        ] },
      { h: "Levels 5 to 7: building the walk",
        ps: [
          "Walking proper begins at level 5 with chord tones: the strong beats, one and three, carry the strongest notes, roots, thirds and fifths, while beats two and four connect. Level 6 replaces leaps with scale steps, and the line starts to sing, because stepwise motion is melody. Level 7 introduces the chromatic approach, the most important single device in the vocabulary: beat four takes a note a semitone above or below the coming root, from outside the key if necessary, and resolves it on the barline.",
          "Notice the underlying grammar shared by all three: target notes on the barlines, connecting tissue between them. A good walking line is goal directed at every moment; the player always knows what beat one of the next bar will be, and the current bar exists to get there gracefully. Practise by choosing the target first, then improvising the three steps that reach it."
        ] },
      { h: "Level 8 and 9: the full language",
        ps: [
          "The bebop walk mixes every device freely, guided by taste rather than rule: chord tones for strength, scale steps for song, chromatics for momentum. This is the line you hear under every classic Blue Note record: the sound of Paul Chambers with Miles Davis, Sam Jones with Cannonball Adderley, and Ray Brown with Oscar Peterson.",
          "Level 9 adds the performance layer: triplet fills at phrase ends, octave skips, dead note pickups. These are the bass equivalent of a drummer's fills, punctuation marks that lift the band at the turn of a section. The masters use them sparingly and almost always at structural moments, ends of four bar phrases, ends of sections, the turnaround into a new chorus."
        ] },
      { h: "Level 10: the bossa nova",
        ps: [
          "The bossa pattern, dotted crotchet then quaver on roots and fifths, comes from the surdo drum of Brazilian samba, and it obeys opposite rules to swing: the quavers are dead straight, the dynamic is soft, and the groove comes from exact repetition rather than variation. Fight the urge to embellish. A bossa bass line is a heartbeat, and heartbeats do not improvise. Playing one style with swing's habits, or swing with bossa's, is among the most common ensemble faults, so treat this variant as ear training for feel itself."
        ] },
      { h: "Sound and time: the invisible curriculum",
        ps: [
          "Between the notes on these pages lies everything that actually distinguishes bassists: length of note, evenness of volume, and placement against the metronome. Jazz bass notes are long, sustained right up to the next note, which is what makes a walk feel like a line rather than dots. Placement is a stylistic choice measured in milliseconds: dead centre of the beat is safe, a hair ahead drives, a hair behind relaxes. Record yourself with the backing track using the tools below and listen only for these three things, ignoring the pitches entirely. That single exercise improves a rhythm section player faster than any amount of new vocabulary."
        ] },
      { h: "Why every instrument should read this tab",
        ps: [
          "Horn players and pianists: the bass line is the floor your phrases stand on. Knowing the bassist aims a chromatic note at beat four tells you why ending your phrase on the barline feels resolved. Drummers lock their ride cymbal to exactly this line. Pianists voice rootlessly because the bass owns the root, as the Piano tab explains from the other side. And soloists who can sing the bass line through a form never get lost in it. The rhythm section is one instrument played by three people; this tab is a third of the score."
        ] },
      { h: "A practice sequence",
        ps: [
          "Work one level at a time with the backing track, in this order: play the written line until it is from memory; sing it away from the instrument; play it while naming the chords aloud; then improvise your own line using only that level's devices. Move on when improvising at the level needs no thought. Once levels 5 to 7 are internalised, spend a week on level 8 analysing every bar, one device per note, then trade fours with yourself: four bars reading, four bars inventing. Finish each session with one chorus of roots in perfect time, because the top of the pyramid never stops resting on the bottom."
        ] }
    ]
  },

  /* ------------------------------------------------------------------ */
  listen: {
    title: "Listening: the primary source",
    intro: "In jazz, recordings are the textbook. This lesson teaches active listening as a formal discipline: how to follow form, what to listen for in each chair of the band, and how to compare versions. The On panel above maps the recordings on this tune's list.",
    sections: [
      { h: "Listening is practice",
        ps: [
          "Jazz was built by musicians who learned from records: slowing them down, singing along, wearing out grooves. Everything on the other tabs of this app, the vocabulary, the voicings, the feel, exists first as sound on these recordings and only second as notation. Treat listening as a scheduled part of practice, not a break from it. Twenty minutes of focused listening does more for your time feel than an hour of exercises."
        ] },
      { h: "Active listening and form following",
        ps: [
          "Passive hearing washes over you; active listening has a question in mind. The foundation skill is form following: keep your place in the tune's form for an entire track, counting choruses, noting where the head ends, who solos in what order, whether anyone trades with the drummer, and how the performance closes. Do this once per recording before any other analysis. Musicians who can follow form never get lost on the bandstand, because they have done it hundreds of times in the armchair."
        ] },
      { h: "One element per pass",
        ps: [
          "On repeat listens, spotlight a single chair. Follow only the bass: is it walking in four, in two, where does it push? Only the drums: what is the ride cymbal pattern, what do the left hand and bass drum comment on? Only the piano: where does the comping strike relative to the soloist's phrases? Then the soloist: phrase lengths, space, where the climax of each chorus sits. Four passes, four different pieces of music. This is how you learn that a band is a conversation, and it will change how you behave inside one."
        ] },
      { h: "Comparing versions of one tune",
        ps: [
          "A shelf of versions of one tune is a controlled experiment: the song holds still while tempo, key, feel, instrumentation and era vary. Choose two recordings and compare deliberately: how does each treat the melody, the tempo, the intro and ending, the balance between arrangement and improvisation? Write your findings in the notes box under each recording. Verdicts like whose version breathes more, or which rhythm section you would rather play in, are the beginning of taste, and taste is a musical skill you are allowed to practise.",
          "Listening across a set of versions, notice lineage: how the language of one era becomes the foundation of the next, and how the same form carries all of it without strain. That durability is what makes a standard standard."
        ] },
      { h: "What to steal, and how",
        ps: [
          "Be specific when something thrills you. Not that was great, but: the drummer sat back on the ride and the whole band relaxed; the singer delayed the top of the phrase and it broke my heart; the pianist answered every one of the soloist's phrases. A named observation is transferable to your own playing tonight; a vague glow is not. The notes boxes exist to force this precision.",
          "When a specific phrase hooks you, use the A to B loop under the player to isolate it, sing it until it is yours, and take it to your instrument. The full method is in the Solos lesson; the loop makes the recordings on this page a transcription library."
        ] },
      { h: "Building a lifelong listening practice",
        ps: [
          "Habits that compound: short daily sessions beat rare marathons; keep a listening journal, and the notes here are a fine start; follow the personnel, so that a rhythm section you love on one record leads you to the next; and periodically re-listen to a track you know well, because your improved ears will find things your old ears missed. The musicians you are studying did exactly this, with worse equipment and more devotion, for their whole lives. The recordings are the teachers who are always available."
        ] }
    ]
  }
};

/* ====================================================================
   Per-tune lesson notes, shown first in each lesson as "On <tune>".
   Keep these to the facts that are true of THIS tune only: its story,
   its form, its keys, its recordings. One list of paragraphs per
   subject; subjects with nothing to say can simply be left out.
   ==================================================================== */
window.LESSON_NOTES = {

  "autumn-leaves": {
    melody: [
      "Autumn Leaves began in France in the 1940s as Les Feuilles mortes, with music by Joseph Kosma and a French lyric by the poet Jacques Prevert. Johnny Mercer later added the English lyric, and by the 1950s it had become one of the most recorded songs in jazz, often the first standard taught because its harmony is a nearly perfect textbook of tonal music.",
      "The form is 32 bars, AABC: two identical 8 bar A sections, a B section, and a final C section. Every phrase begins before the barline with a three note pickup, called an anacrusis, so the melody teaches upbeat phrasing from its very first notes.",
      "The A section is a sequence: one rising three note pickup into a long held note, repeated again and again, each repetition starting one scale step lower. Check the long notes against the chords and each one is the third of the chord it starts on, becoming the seventh of the next as the harmony moves: the melody is a decorated guide tone line, which is why it sounds inevitable."
    ],
    solos: [
      "The solos on this tab were recorded in 1958 on the album Somethin' Else, with Cannonball Adderley on alto saxophone and Miles Davis on trumpet. They make a perfect study pair because they represent opposite ends of one spectrum: Cannonball is abundant, bluesy and virtuosic; Miles is spare, melodic and patient. Both are complete statements.",
      "Autumn Leaves is almost nothing but ii V I cadences, so it is the ideal tune for collecting cadence vocabulary: extract whole ii V I lines from these choruses, not single-chord fragments."
    ],
    chords: [
      "Autumn Leaves uses five chord qualities: minor seventh (Cm7), dominant seventh (F7), major seventh (B flat major 7 and E flat major 7), half diminished (Am7 flat 5) and minor sixth (Gm6). The whole 32 bars is two cadences alternating: Cm7, F7, B flat major 7 is ii V I in B flat major, and Am7 flat 5, D7, Gm6 is ii V i in G minor.",
      "B flat major and G minor are relative keys sharing two flats, so the tune sits in one seven note world with a single crucial exception, the F sharp inside D7. The E flat major 7 is simply chord IV of B flat major, extending the major cadence one more fall of a fifth. Harmonic rhythm: mostly one chord per bar, relaxing to a two bar tonic at phrase ends and quickening near the end of the form."
    ],
    guidetones: [
      "Read the two voice reference and the opening runs, in concert pitch: E flat with B flat, then E flat with A, then D with A, then D with G, and so on through the form. Eight bars of harmony are traversed with each voice moving only a few steps, and every ii V I in the tune executes the same seven to three handshake."
    ],
    chordscales: [
      "The map in concert pitch: Cm7 takes C Dorian, F7 takes F Mixolydian, B flat major 7 takes B flat Ionian, E flat major 7 takes E flat Lydian (the raised fourth avoids its one clashing note), and Am7 flat 5 takes A Locrian. All five are the same seven notes, the B flat major scale: five chord symbols, one pool. What changes is the hierarchy inside it.",
      "The pool genuinely changes only at D7 resolving to G minor. The classic choice is D Phrygian dominant, the fifth mode of G harmonic minor, whose F sharp and E flat give the cadence its dark pull; the modern option is the D altered scale. For the tonic G minor 6, G melodic minor or G Dorian supply the E natural it needs. On the half diminished chord, many players borrow a natural ninth from melodic minor because the plain Locrian ninth sits harshly; try both and let your ear vote."
    ],
    keycentres: [
      "Autumn Leaves lives in two keys at once: B flat major and G minor, relative keys sharing the same two flat signature. The audible hinge is the F sharp inside D7; the moment you hear it, the music has turned its face towards G minor.",
      "Mapped across the form: the A sections pose a question in the major and answer it in the relative minor; the later sections rebalance and extend that conversation, and the form closes in G minor. The tune's melancholy is structural, not just atmospheric. When improvising, one B flat major pool covers the major cadences; give the D7 and its F sharp chord level attention, because it carries the one genuinely new note."
    ],
    piano: [
      "The rootless voicings of level 6 are exactly the sound behind the soloists on Somethin' Else, and all over the Bill Evans track on the Listen tab: Evans is one of the two pianists the rootless style is named for."
    ],
    bass: [
      "The bassist on the play-along recording is Sam Jones, one of the great hard bop walkers: the Melody and Solos tabs let you read along while he works. Ray Brown, whose trio track with Oscar Peterson is on the Listen tab, is the model for the two feel levels."
    ],
    listen: [
      "The fifteen versions here sketch half a century of the music. The Cannonball Adderley track with Miles Davis is late 1950s hard bop. Bill Evans represents the impressionist trio tradition; Keith Jarrett its later flowering. Oscar Peterson and Barney Kessel carry the swing to bop virtuoso line; Wynton Kelly the hard bop rhythm section refined; McCoy Tyner the modal power of the Coltrane era; Stan Getz and Chet Baker the cool, lyrical wing; Joe Pass the solo guitar summit; Sarah Vaughan and Frank Sinatra the vocal art of phrasing a lyric; the McFerrin and Corea duet the music's playful, risk taking edge."
    ]
  },

  "work-song": {
    melody: [
      "Work Song was written by the cornettist Nat Adderley and recorded in 1960, and it became a signature number of the quintet he led with his brother Cannonball. The melody deliberately echoes the work songs sung by prison chain gangs, music made to survive brutal labour, and Oscar Brown Junior later added a lyric that tells that story straight.",
      "The form is 16 bars of riff blues in F minor. The melody is one short, punchy phrase, hammered out and answered across the form, so the whole tune is a lesson in the call and response at the root of the blues. It asks for weight and attitude rather than polish: short notes very short, accents landing together, the silence between phrases treated as part of the tune."
    ],
    solos: [
      "The solos on this tab are by the two Adderley brothers, from the Cannonball Adderley Quintet's recording of Nat's tune: Cannonball's alto overflowing with bebop line, Nat's cornet staying close to the blues, growling and singing. Same band, same blood, opposite answers to the same sixteen bars.",
      "The form is only sixteen bars, so choruses come around quickly: count them as you listen, and notice how both brothers lean on the minor blues language, the flattened third and fifth, building each chorus from a single idea."
    ],
    chords: [
      "Work Song is sixteen bars of F minor with one big splash of colour. Most of the form rocks between F minor and its minor ii V, G half diminished to C7. The surprise is the F7 to B flat 7 move late in the form, where the home chord turns into a dominant and pushes towards the fourth, straight out of the blues. Treat the F7 bar as the emotional lean of the whole form: its E flat is the note that announces the journey."
    ],
    guidetones: [
      "With so few chords, the guide tone line here is short and very learnable, which makes Work Song the perfect tune to master the skill on. Follow the thirds and sevenths from G half diminished through C7 back to F minor and hear the line pull downhill towards home; when the F7 arrives, the E flat is the single note that turns the home chord into a dominant."
    ],
    chordscales: [
      "The scales stay close to F minor: F Dorian covers the minor bars, C7 takes the darker dominant colours that resolve into minor, and the F blues scale works over almost everything, which is part of why this tune grooves so hard. Spend a session on just the blues scale, placing its bent notes deliberately instead of running it: colour you choose, not a pattern you fall into."
    ],
    keycentres: [
      "Work Song lives in one key: F minor, with a brief lean towards B flat through the F7 bar. That makes it the ideal tune for the key centre skill, because there is only one centre to feel deeply. Improvise whole choruses in the parent scale, mark the F7 as the single moment the centre tilts, and aim a phrase at it. Sixteen bars, one home, one journey away."
    ],
    piano: [
      "These are the same eight levels as every tune in the app, applied to Work Song's sixteen bars. With so few chords the voice leading is unusually easy to see, and the tune wants rhythmic comping: once the notes are secure, practise punching the voicings in short, percussive hits that answer the melody's riff."
    ],
    bass: [
      "Work Song practically belongs to the bass: the riff itself is bass line material, and the Ray Brown All Stars version on the Listen tab is a bass led reading by one of the greatest bassists in jazz history. Compare the level 8 bebop walk with what Brown plays, and study his note length and time."
    ],
    listen: [
      "The eight versions here show how far one sixteen bar riff can travel: the Adderley brothers' hard bop original and a second live reading to compare against it, the Count Basie Orchestra phrasing it as big band swing, Joe Pass carrying it alone on solo guitar, Nina Simone returning it to its chain gang source with Oscar Brown Junior's lyric, Ray Brown leading it from the bass, Sammy Davis Junior turning it into swinging showbusiness with Basie, and Wes Montgomery, who played on Nat Adderley's original 1960 album, phrasing it like a horn in octaves."
    ]
  }
};
