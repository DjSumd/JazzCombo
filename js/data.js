/* ============================================================
   THE SETLIST. This is the file you edit for content.

   To add a whole tune with scores and audio, use the tune kit:
   put your MusicXML and audio in a folder laid out as described
   in tools/ADDING-A-TUNE.md, then double-click tools/Add Tune.bat.
   It generates everything and appends a tune block here with
   EDIT ME placeholders for you to fill in.

   Fields you write by hand:
     id        a short tag with no spaces (used in the web link)
     title     the tune name as students should see it
     key       concert key, eg "G minor"
     tempo     eg "70 to 200" (shown as "... bpm")
     feel      eg "Medium swing", "Bossa nova", "Ballad"
     form      the structure, eg "32 bars, AABC"
     shed      what to work on this week (one or two sentences)
     guidance  the short practice paragraph shown at the top of
               each tab (empty text hides the box)
     playalong the recording offered above melody statements and
               reference solos that have playalong: true
     listening each { file, label, sig } (sig = why the artist matters)

   Tabs only appear when a tune has content for them.
   ============================================================ */

/* The class audio server (Cloudflare Worker in tools/cloudflare). When set,
   the published site can play the full recordings after a student enters
   the class password once. Empty "" disables it. */
window.AUDIO_REMOTE = "https://combo2-audio.djsumd.workers.dev";

/* The teacher's notice, shown at the top of the setlist page.
   Change it weekly; empty text ("") hides it. */
window.NOTICE = "Start with your tune's Shed note, and bring one question about it to rehearsal.";

/* The combo's instruments and what each one reads. This is global,
   not per tune. concert / bb / eb / bass. */
window.INSTRUMENTS = {
  "Trumpet":  "bb",
  "Alto Sax": "eb",
  "Clarinet": "bb",
  "Trombone": "bass",
  "Piano":    "concert",
  "Bass":     "bass"
};

window.TUNES = [
  {
    id: "autumn-leaves",
    title: "Autumn Leaves",
    key: "G minor",
    tempo: "70 to 200",
    feel: "Medium swing",
    form: "32 bars, AABC",
    shed: "Walk the ii V I cycle and name the guide tones as you go. Sing the melody away from your instrument first, then play the form from memory.",
    listen: "Cannonball Adderley, Somethin Else. Also Bill Evans for the harmony.",

    /* The recording offered above melody statements and reference solos
       marked playalong: true. File lives in audio/. */
    playalong: {
      file: "audio/cannonball-adderley.mp3",
      link: "https://www.youtube.com/results?search_query=cannonball+adderley+somethin+else+autumn+leaves",
      caption: "Play along with Somethin' Else. Miles states the head, then Miles and Cannonball solo."
    },

    /* Scores shown on the tune page. Ids are prefixes: the app appends the
       reader's transposition (-concert/-bb/-eb/-bass) to melody, solos and
       study ids, so those files must exist in all four. piano and bass ids
       are exact file names. Tabs appear only when their list has entries. */
    scores: {
      /* Melody tab: the plain head plus any artist statements. guidance
         names the guidance paragraph below to show for that chip. */
      melody: [
        { id: "study-melody", label: "Melody", guidance: "melody" },
        { id: "melody-miles", label: "Miles Davis", guidance: "milesMelody", playalong: true }
      ],
      /* Solos tab: famous reference solos, transposed for the reader. */
      solos: [
        { id: "solo-cannonball", label: "Cannonball Adderley solo", playalong: true },
        { id: "solo-miles", label: "Miles Davis solo", playalong: true }
      ],
      /* Optional per-instrument sample solo, written in that instrument's
         own transposition. Instrument name -> exact score id. */
      samples: {
        "Trumpet":  "trumpet",
        "Alto Sax": "alto",
        "Clarinet": "clarinet",
        "Trombone": "trombone",
        "Piano":    "piano",
        "Bass":     "bass"
      },

      /* Study reference, shown in the transposition of the chosen instrument.
         Each type + transposition maps to js/scores/autumn-leaves/study-<type>-<trans>.js
         The melody is shown (transposed) in the Transcriptions section instead. */
      study: [
        { type: "chords",      label: "Chords" },
        { type: "guidetones",  label: "Guide tones" },
        { type: "chordscales", label: "Chord scales" },
        { type: "keycentres",  label: "Key centres" }
      ],

      /* Piano comping voicings, shown in concert pitch for everyone. Each id
         matches js/scores/autumn-leaves/<id>.js. Ordered easiest to hardest. */
      piano: [
        { id: "piano-1", label: "Right Hand Guide Tones" },
        { id: "piano-2", label: "Left Hand Guide Tones" },
        { id: "piano-3", label: "Guide Tones Over Root Note" },
        { id: "piano-4", label: "Right Hand 3 Note Voicings" },
        { id: "piano-5", label: "Left Hand 3 Note Voicings" },
        { id: "piano-6", label: "3,5,7,9 and 7,9,3,5 Voicings" },
        { id: "piano-7", label: "3 Note Voicings Over Root Note" },
        { id: "piano-8", label: "5 Note Voicings" }
      ],

      /* Walking bass lines, bass clef, graded easiest to hardest. Each id maps
         to js/scores/autumn-leaves/<id>.js and carries its own explanation. */
      bass: [
        { id: "bass-1", label: "Root Notes",
          desc: "The foundation. Play the root of each chord in crotchets, four to the bar. It sounds simple, but this is the whole job in miniature: naming the harmony and locking the time. Aim for a big, even sound and place every note squarely with the metronome or backing track before you move on." },
        { id: "bass-2", label: "2 Feel (root and fifth)",
          desc: "The classic two feel: roots and fifths in minims, the sound of a band playing the head or an early chorus. The space is the point. Feel the bar in two, land the root on beat one, and let the fifth carry you across to the next change. This is the feel you will use most on a gig." },
        { id: "bass-3", label: "Chromatic Approach Two Feel",
          desc: "Still in two, but the end of the bar now walks into the next chord by step or semitone. The approach note is what makes a bass line feel inevitable: the ear hears where the harmony is going a beat before it arrives. Notice how every approach resolves onto the new root on beat one." },
        { id: "bass-4", label: "Embellished Two Feel",
          desc: "A two feel with personality: skips, triplet pickups and ghost notes (the x noteheads) that decorate the line without breaking the feel. This is how the great bassists make a simple feel groove hard. Keep the roots on beat one rock solid; the decoration is seasoning, not the meal." },
        { id: "bass-5", label: "Chord Tone Walking",
          desc: "Your first true walking line: four crotchets a bar built from chord tones, the root, third and fifth. The line now moves, but every note still spells the chord. Say the chord names out loud as you play so your hands connect the shapes to the sounds." },
        { id: "bass-6", label: "Diatonic Scales",
          desc: "Walking with scale steps: the line moves through each chord's scale, mostly by step. Stepwise motion is what makes a walking line sing rather than leap about, and the scale often delivers you to the next root exactly on time. Listen for how smooth this version sounds next to the chord tone walk." },
        { id: "bass-7", label: "Chromatic Approach",
          desc: "Full walking with chromatic approach notes: beat four aims a semitone above or below the next root. This is the single most important walking device in jazz. A note from outside the key, placed on the weak beat and resolved on the barline, is precisely what makes a line sound like jazz rather than an exercise." },
        { id: "bass-8", label: "Bebop Walk",
          desc: "The complete language: chord tones, scale steps and chromatic approaches mixed freely, four to the bar. This is the sound of Ray Brown, Paul Chambers and Sam Jones. Analyse it a bar at a time, name which device each note is, then steal the moves for your own lines." },
        { id: "bass-9", label: "Embellished Swing",
          desc: "A full bebop walk plus the expressive extras: triplet fills, skips and pickup figures. This is performance level playing, the line a professional would actually play on a bandstand. Learn it after the earlier levels feel easy, and use the ornaments sparingly, like accents in speech." },
        { id: "bass-10", label: "Bossa Nova",
          desc: "The Latin feel: a dotted crotchet plus quaver pattern on roots and fifths, played with straight quavers, never swung. Autumn Leaves works beautifully as a bossa. Keep the pattern soft, even and hypnotic, and resist the urge to walk; the groove lives in the repetition." }
      ]
    },

    /* How to practise each concept. Shown at the top of each tab. Edit freely. */
    guidance: {
      melody: "Start by singing the melody away from your instrument until you can hear its shape, then find it by ear before you read it. Learn it in four bar chunks, looping each phrase slowly with a backing track until it sits in time, and only join the chunks once each one is clean. Notice where the melody leans into the changes, especially the long notes that land on guide tones, and the question and answer shape of the A sections. Once you can play it from memory, lift the tempo a little at a time, and finish by playing along with a recording so your phrasing and feel lock in with a real rhythm section.",
      milesMelody: "This is how Miles states the head, so treat it as a lesson in phrasing rather than just notes. Play the plain melody first, then compare it bar by bar with what Miles does: where he leaves space, where he delays or pushes a note, and how little he plays to say a lot. Loop short fragments with the recording and copy his time feel and articulation before you worry about the exact pitches. The goal is not to imitate him forever, but to steal one or two ideas about space and placement that you can bring to your own version of the melody.",
      solos: "Transcribed solos are how the language gets into your ears and fingers, so go slowly and in small pieces. Take one four bar phrase, loop the recording, and sing it until you can sing it without the audio, then find it on your instrument by ear before checking the notation. Once it is under your fingers, name what is happening over the changes, such as a guide tone line, an arpeggio or a chromatic approach, so you understand it and can reuse it. Practise the phrase in time with the backing track, then try moving it to other ii V I sections of the tune. Learning one chorus this way over a few weeks teaches you more than reading ten solos once.",
      chords: "Practise the chords as sound first, not just shapes. Arpeggiate each chord slowly up and down, then play just the chord tones in time with the backing track so your ear connects the name to the sound. Next, find the smoothest way from one chord to the next using the nearest notes rather than jumping to every root, which is how real voice leading works. Say the chord names out loud as you play so the harmony sticks, and once root position is easy, start each arpeggio from its third or seventh. Spend a few minutes each day just outlining the chords through the form before you try to improvise.",
      guidetones: "Guide tones are the thirds and sevenths that carry the harmony, and they are the fastest way to sound like you know the changes. Play the guide tone line slowly with the backing track and hear how it steps smoothly from chord to chord, usually by a half or whole step. Practise it until you can play it from memory and hear the next note coming before you arrive. Then improvise using only those two notes per chord, adding nothing else, so you learn to land on strong tones in time. Once that feels natural, decorate each guide tone with a note above or below, and you are already improvising melodically through the form.",
      chordscales: "Each chord has a scale that fits it, and this reference shows you which one and how it is spelled. Do not just run scales up and down for their own sake. Play each chord scale slowly in time with the backing track and listen for the colour notes that make it sound like that chord. Practise starting and stopping on chord tones rather than the root, so the scale becomes a source of melody instead of an exercise. Work through the form one chord at a time, joining the scales by step where the changes move, and notice how many of them share most of their notes. The aim is to know where the good notes are without thinking.",
      keycentres: "Autumn Leaves moves through a couple of related keys, and seeing the key centres stops you treating every chord as a separate puzzle. Look at how groups of chords belong to one ii V I, and play the form naming each key centre as it arrives so you feel the harmony in chunks rather than bar by bar. Practise improvising with just the parent scale of each key centre, letting your ear find the chord tones inside it, which is simpler and more musical than switching scale every chord. Listen for the moment the music shifts from the major key to the relative minor, because that is the emotional centre of the tune. Once you hear two or three key areas, soloing becomes far less busy.",
      piano: "These are piano comping voicings for Autumn Leaves, written in concert pitch and ordered from simplest to fullest. Start at the top with the guide tones, the thirds and sevenths that spell the chords, and play them slowly in time with a backing track so your ear connects the shape to the sound. Work down the list only when the earlier one feels easy: guide tones in one hand, then over a root, then three note voicings, then the richer four and five note voicings. Keep your hand relaxed and move to the nearest notes between chords rather than jumping around, which is how good comping voice leads. Even if you do not play piano, reading these teaches you how the harmony is built and what the rhythm section is doing underneath you.",
      listen: "Listening is practice, not a break, so listen with intent. Pick one recording and follow the form all the way through, counting the choruses and noticing where the melody, the solos and any trading happen. On a second pass, focus on one player and one thing only, maybe the drummer's time feel, the bass walking through the changes, or how the soloist shapes a phrase. Try to sing a fragment you like and then find it on your instrument. Compare two versions of the tune to hear how much tempo, feel and arrangement change the same song, and let what you hear give you ideas for your own playing."
    },

    /* Backing tracks for the sticky play-along player. Files live in audio/. */
    backing: [
      { file: "audio/rec-2.mp3", label: "Backing 1" },
      { file: "audio/rec-4.mp3", label: "Backing 2" }
    ],

    /* Listening examples. Files live in audio/. Each has the artist's
       significance to jazz. Add one by dropping the file in audio/ and adding
       a line here with a label and a short sig paragraph. */
    listening: [
      { file: "audio/cannonball-adderley.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+autumn+leaves+somethin+else", label: "Cannonball Adderley",
        sig: "Cannonball Adderley was one of the most joyful, blues drenched alto players of the hard bop and soul jazz eras. He played on Miles Davis's Kind of Blue and then led hugely popular groups of his own, showing that sophisticated jazz could still groove and reach a wide audience. His warm, singing tone makes him a great model for phrasing a melody." },
      { file: "audio/bill-evans.mp3",
        link: "https://www.youtube.com/results?search_query=bill+evans+autumn+leaves", label: "Bill Evans",
        sig: "Bill Evans changed the sound of jazz piano with his lush, impressionistic voicings and a deep sense of touch and space. His trios treated the bass and drums as equal voices rather than just accompaniment, creating a conversational, interactive style that musicians still study. Listen for how much feeling he draws out of the harmony." },
      { file: "audio/keith-jarrett.mp3",
        link: "https://www.youtube.com/results?search_query=keith+jarrett+trio+autumn+leaves", label: "Keith Jarrett",
        sig: "Keith Jarrett is famous for improvising whole concerts at the piano, and for his Standards Trio, which reimagined the songbook for decades. His playing blends gospel, classical and folk with an intense, singing lyricism. He is a master of finding something fresh in a familiar tune every time he plays it." },
      { file: "audio/oscar-peterson.mp3",
        link: "https://www.youtube.com/results?search_query=oscar+peterson+autumn+leaves", label: "Oscar Peterson",
        sig: "Oscar Peterson was one of the most dazzling technicians in jazz history, with a powerful swing and a bluesy two handed virtuosity. He could play with breathtaking speed and precision while never losing the groove. He is a great example of how deep command of your instrument lets you say more." },
      { file: "audio/mccoy-tyner.mp3",
        link: "https://www.youtube.com/results?search_query=mccoy+tyner+autumn+leaves", label: "McCoy Tyner",
        sig: "McCoy Tyner was the pianist in John Coltrane's classic quartet and a giant of modal jazz. His thunderous left hand, ringing fourth based voicings and rolling momentum gave the music a powerful, spiritual drive. His harmonic approach reshaped how pianists think about voicings and is heard everywhere today." },
      { file: "audio/wynton-kelly.mp3",
        link: "https://www.youtube.com/results?search_query=wynton+kelly+autumn+leaves", label: "Wynton Kelly",
        sig: "Wynton Kelly was a hard bop pianist prized for his buoyant swing, crisp touch and irresistible bluesy comping. He played with Miles Davis and accompanied many of the greats, and musicians loved how he made everyone around him sound better. His solos are models of melodic, in the pocket playing." },
      { file: "audio/stan-getz.mp3",
        link: "https://www.youtube.com/results?search_query=stan+getz+autumn+leaves", label: "Stan Getz",
        sig: "Stan Getz was known as The Sound for his warm, breathy, beautiful tone on the tenor saxophone. He helped launch the bossa nova craze of the 1960s and was a supreme melodist who could make a simple line sing. His lyrical phrasing is a wonderful guide for playing a melody with feeling." },
      { file: "audio/getz-barron.mp3",
        link: "https://www.youtube.com/results?search_query=stan+getz+kenny+barron+autumn+leaves", label: "Stan Getz and Kenny Barron",
        sig: "This is a saxophone and piano duo recorded late in Stan Getz's life with the pianist Kenny Barron. Stripped back to two instruments, it shows how much music comes from deep listening and conversation between players. Kenny Barron is one of the most respected pianists and teachers in jazz, admired for his elegance and harmonic depth." },
      { file: "audio/wynton-marsalis.mp3",
        link: "https://www.youtube.com/results?search_query=wynton+marsalis+autumn+leaves", label: "Wynton Marsalis",
        sig: "Wynton Marsalis is a trumpet virtuoso and one of the most important figures in keeping the jazz tradition alive, both as a player and as the leader of Jazz at Lincoln Center. He champions the blues and swing roots of the music and has done enormous work in jazz education. His playing is precise, fiery and deeply rooted in history." },
      { file: "audio/chet-baker.mp3",
        link: "https://www.youtube.com/results?search_query=chet+baker+autumn+leaves", label: "Chet Baker",
        sig: "Chet Baker was a leading voice of the cool, West Coast jazz of the 1950s, with a soft, lyrical trumpet sound and an intimate, vulnerable singing style. He played and sang with little vibrato and great economy, letting the melody breathe. His understated approach is a lesson in saying a lot with a little." },
      { file: "audio/barney-kessel.m4a",
        link: "https://www.youtube.com/results?search_query=barney+kessel+autumn+leaves", label: "Barney Kessel",
        sig: "Barney Kessel was one of the finest bebop guitarists and a first call studio musician who played on countless famous recordings. He brought Charlie Parker's language to the guitar with a swinging, blues rich style. He is a key figure in the development of jazz guitar." },
      { file: "audio/joe-pass.mp3",
        link: "https://www.youtube.com/results?search_query=joe+pass+autumn+leaves", label: "Joe Pass",
        sig: "Joe Pass redefined solo jazz guitar with his album Virtuoso, playing melody, chords and bass lines all at once like a one man band. His command of harmony and his flowing lines set a standard guitarists still chase. He shows how complete a single instrument can sound in the right hands." },
      { file: "audio/sarah-vaughan.mp3",
        link: "https://www.youtube.com/results?search_query=sarah+vaughan+autumn+leaves", label: "Sarah Vaughan",
        sig: "Sarah Vaughan, nicknamed Sassy and The Divine One, had one of the richest and most flexible voices in jazz, with an operatic range and an improviser's harmonic imagination. She treated her voice like a horn, bending notes and reharmonising melodies with total command. She is one of the greatest of all jazz singers." },
      { file: "audio/frank-sinatra.mp3",
        link: "https://www.youtube.com/results?search_query=frank+sinatra+autumn+leaves", label: "Frank Sinatra",
        sig: "Frank Sinatra was the master of phrasing and storytelling in popular song, shaping how a lyric is delivered for generations of singers. Working with great jazz arrangers, he swung hard and treated each song as a small drama. Studying his timing and breath control teaches you how to make a melody speak." },
      { file: "audio/mcferrin-corea.mp3",
        link: "https://www.youtube.com/results?search_query=bobby+mcferrin+chick+corea+autumn+leaves", label: "Bobby McFerrin and Chick Corea",
        sig: "This pairs the astonishing vocal improviser Bobby McFerrin, who builds whole arrangements with just his voice, and the pianist and composer Chick Corea, a leading figure in jazz fusion and Latin jazz. Together they play with fearless, joyful spontaneity. It is a great example of two virtuosos taking creative risks in the moment." }
    ]
  },

  {
    id: "work-song",
    title: "Work Song",
    key: "F minor",
    tempo: "100 to 160",
    feel: "Hard bop swing",
    form: "16 bars, riff blues",
    shed: "Get the riff into your hands and sing it from memory, then solo one chorus using only the F blues scale. Land the E flat guide tone on the F7 bar every time it comes around.",
    playalong: {
      file: "audio/work-song-playalong.mp3",
      link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song",
      caption: "Play along with the Cannonball Adderley Quintet playing Nat Adderley's tune."
    },
    scores: {
      melody: [
        { id: "study-melody", label: "Melody", guidance: "melody" }
      ],
      solos: [
        { id: "solo-cannonball-adderley", label: "Cannonball Adderley solo", playalong: true },
        { id: "solo-nat-adderley", label: "Nat Adderley solo", playalong: true }
      ],
      samples: {
        "Alto Sax": "sample-alto-sax",
        "Clarinet": "sample-clarinet",
        "Bass": "sample-bass",
        "Piano": "sample-piano",
        "Trombone": "sample-trombone",
        "Trumpet": "sample-trumpet"
      },
      study: [
        { type: "chords", label: "Chords" },
        { type: "guidetones", label: "Guide tones" },
        { type: "chordscales", label: "Chord scales" },
        { type: "keycentres", label: "Key centres" }
      ],
      piano: [
        { id: "piano-1", label: "Right Hand Guide Tones" },
        { id: "piano-2", label: "Left Hand Guide Tones" },
        { id: "piano-3", label: "Guide Tones Over Root Notes" },
        { id: "piano-4", label: "Right Hand 3 Note Voicings" },
        { id: "piano-5", label: "Left Hand 3 Note Voicings" },
        { id: "piano-6", label: "3579 and 7935 Voicings" },
        { id: "piano-7", label: "3 Note Voicings Over Root Note" },
        { id: "piano-8", label: "5 Note Voicings" }
      ],
      bass: [
        { id: "bass-1", label: "Root Notes",
          desc: "The foundation. Play the root of each chord in crotchets, four to the bar. Work Song has so few chords that this level is really about sound and time: aim for a big, even tone and place every note squarely with the backing track. If a listener could write out the changes just from your roots, you have done the job." },
        { id: "bass-2", label: "2 Feel (Roots and Fifths)",
          desc: "The classic two feel: roots and fifths in minims, the sound of a band playing the head. The space is the point. Feel the bar in two, land the root on beat one, and let the fifth carry you across to the next change. Work Song's riff melody sits beautifully over a two feel, so lock in with the tune's hammer swing." },
        { id: "bass-3", label: "Two Feel Chromatic Approach",
          desc: "Still in two, but the end of the bar now walks into the next chord by step or semitone. The approach note is what makes a bass line feel inevitable: the ear hears where the harmony is going a beat before it arrives. Notice how every approach resolves onto the new root on beat one, especially into the C7 cadences." },
        { id: "bass-4", label: "Embellished Two Feel",
          desc: "A two feel with personality: skips, pickups and ghost notes that decorate the line without breaking the feel. This is how the great bassists make a simple feel groove hard. Keep the roots on beat one rock solid; the decoration is seasoning, not the meal." },
        { id: "bass-5", label: "Chord Tone Walking",
          desc: "Your first true walking line: four crotchets a bar built from chord tones, the root, third and fifth. The line now moves, but every note still spells the chord. Say the chord names out loud as you play; with only a handful of changes, Work Song is the ideal tune to learn walking on." },
        { id: "bass-6", label: "Diatonic Scales",
          desc: "Walking with scale steps: the line moves through F minor's scale, mostly by step. Stepwise motion is what makes a walking line sing rather than leap about, and the scale often delivers you to the next root exactly on time. Listen for how smooth this version sounds next to the chord tone walk." },
        { id: "bass-7", label: "Chromatic Approach",
          desc: "Full walking with chromatic approach notes: beat four aims a semitone above or below the next root. This is the single most important walking device in jazz. A note from outside the key, placed on the weak beat and resolved on the barline, is precisely what makes a line sound like jazz rather than an exercise." },
        { id: "bass-8", label: "Bebop Walk",
          desc: "The complete language: chord tones, scale steps and chromatic approaches mixed freely, four to the bar. This is the sound of Ray Brown and Sam Jones, and Ray Brown's own Work Song is on the Listen tab, so compare this line with the master's. Analyse it a bar at a time, name each device, then steal the moves." },
        { id: "bass-9", label: "Embellished Swing",
          desc: "A full bebop walk plus the expressive extras: triplet fills, skips and pickup figures. This is performance level playing, the line a professional would play on a bandstand. Learn it after the earlier levels feel easy, and use the ornaments sparingly, like accents in speech." },
        { id: "bass-10", label: "Bossa Nova",
          desc: "The Latin feel: a dotted crotchet plus quaver pattern on roots and fifths, played with straight quavers, never swung. Work Song becomes a completely different tune as a bossa, cooler and more hypnotic, which is a lesson in how much the bass line defines the feel. Keep the pattern soft and even, and resist the urge to walk." }
      ]
    },
    /* How to practise each concept. Shown at the top of each tab. Edit freely. */
    guidance: {
      "melody": "Work Song's melody is a riff: one short, punchy blues phrase, hammered out and answered across sixteen bars. Nat Adderley wrote it to echo the work songs of prison chain gangs, so play it with weight and attitude rather than polish. Learn it by ear from the recording before you read it; it sits comfortably in one register and repeats. Watch the articulation: short notes very short, accents landing together, and the space between phrases treated as part of the tune. When the riff feels effortless, lift the tempo and keep the swagger.",
      "solos": "Two brothers solo on this tune and they make a perfect study in contrast: Cannonball's alto overflows with bebop line, while Nat's cornet stays close to the blues, growling and singing. Loop one four bar phrase at a time with the A to B tool, sing it, find it by ear, then check the notation. Notice how both lean on the minor blues language, the flattened third and fifth, and how each builds a chorus from a single idea. The form is only sixteen bars, so count choruses as you listen; then steal one phrase from each brother and move it through the ii V cadences.",
      "chords": "Work Song is sixteen bars of F minor with one big splash of colour. Most of the form rocks between F minor and its cadence, G half diminished to C7, the minor ii V. The surprise is the F7 to B flat 7 move late in the form, where the home chord turns into a dominant and pushes towards the fourth, straight out of the blues. Arpeggiate each chord in time with the backing track and say the names aloud. Once root position is easy, start each arpeggio from its third or seventh, and treat the F7 bar as the emotional lean of the whole form.",
      "guidetones": "With so few chords, the guide tone line here is short and very learnable, which makes Work Song the perfect tune to master the skill on. Follow the thirds and sevenths from G half diminished through C7 back to F minor and hear the line pull downhill towards home. Play it from memory with the backing track, then improvise using only guide tones, two notes per chord. When the F7 arrives, listen for the E flat, the note that turns the home chord into a dominant. Decorate from there and you are already playing the changes.",
      "chordscales": "The scales for Work Song stay close to F minor, so your ear can do most of the work. F dorian covers the minor bars, the C7 takes the darker colours that resolve into minor, and the F blues scale works over almost everything, which is part of why this tune grooves so hard. Practise each scale in time, starting and stopping on chord tones rather than roots. Then spend a session on just the blues scale, placing its bent notes deliberately instead of running it. The aim is colour you choose, not a pattern you fall into.",
      "keycentres": "Unlike Autumn Leaves, which tours several keys, Work Song lives in one: F minor, with a brief lean towards B flat through the F7 bar. That makes it the ideal tune for thinking in key centres, because there is only one to feel deeply. Improvise whole choruses using just the parent scale and let your ear find the chords inside it. Mark the F7 as the single moment the centre tilts, and aim a phrase at it. When you can feel sixteen bars as one home with one journey away, you understand key centres.",
      "piano": "These are the same eight comping levels as Autumn Leaves, applied to Work Song's sixteen bars, in concert pitch and ordered simplest to fullest. Start with the guide tones in time with the backing track; with so few chords, the voice leading is easy to see and hear. Move down the list only when the current level feels easy. Work Song wants rhythmic comping, so once the notes are secure, practise punching the voicings in short, percussive hits that answer the melody's riff. Even non-pianists should read these: they show exactly what sits underneath your solo.",
      "listen": "Work Song is one of jazz's great travelling tunes, and this list shows how far one sixteen bar riff can go: the Adderley brothers' hard bop, a shouting big band, solo guitar, and Nina Simone singing Oscar Brown Junior's lyric. Listen for what survives every version: the hammer swing riff and the blues. Follow one recording all the way through counting choruses, then compare two versions back to back and name three differences, such as tempo, feel and who leads. Write what you notice in the box under each recording."
    },
    backing: [
      { file: "audio/work-song-backing-track-1.mp3", label: "Backing 1" },
      { file: "audio/work-song-backing-track-2.mp3", label: "Backing 2" }
    ],
    /* Listening examples: each has the artist's significance to jazz. */
    listening: [
      { file: "audio/work-song-work-song-cannonball-adderley.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song", label: "Cannonball Adderley",
        sig: "Cannonball's quintet, with his brother Nat on cornet, turned Work Song into a soul jazz anthem and one of the most loved live numbers in jazz. Nat wrote the tune for this band, and both brothers solo on it. Listen to the group shouting the riff together and how much of the excitement comes from the groove rather than from speed." },
      { file: "audio/work-song-work-song-cannonball-adderley-alt-version.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song+live", label: "Cannonball Adderley (alt version)",
        sig: "A second Adderley reading of the same tune, included so you can compare an artist with himself. Same band language, different night, different choices. Pick one chorus and list what changed: the tempo, the fills between phrases, where the solos peak. Nothing shows you what improvisation really means faster than two versions by the same players." },
      { file: "audio/work-song-work-song-count-basie-orchestra.mp3",
        link: "https://www.youtube.com/results?search_query=count+basie+orchestra+work+song", label: "Count Basie Orchestra",
        sig: "The Count Basie Orchestra was the definition of big band swing: riff based, blues soaked and rhythmically irresistible, which makes Work Song a natural fit. Hear how sixteen musicians phrase the riff as one instrument, and how much power lives in playing less, slightly later. Basie's rhythm section remains the model for time feel in any ensemble, including ours." },
      { file: "audio/work-song-work-song-joe-pass.mp3",
        link: "https://www.youtube.com/results?search_query=joe+pass+work+song", label: "Joe Pass",
        sig: "Joe Pass redefined solo jazz guitar, playing melody, chords and bass line at once. Hearing him carry Work Song alone proves how much of the tune lives in its riff and its changes rather than in any arrangement. Follow the bass notes moving under his melody; it is a one man masterclass in the harmony of this form." },
      { file: "audio/work-song-work-song-nina-simone.mp3",
        link: "https://www.youtube.com/results?search_query=nina+simone+work+song", label: "Nina Simone",
        sig: "Nina Simone sings Work Song with Oscar Brown Junior's lyric, which returns the tune to its source: the work songs of prisoners on chain gangs, music made to survive brutal labour. Her version is a reminder that this riff carries real history. Listen to her timing and storytelling, and how the band's groove serves the words rather than competing with them." },
      { file: "audio/work-song-work-song-ray-brown-all-stars.wav",
        link: "https://www.youtube.com/results?search_query=ray+brown+work+song", label: "Ray Brown All Stars",
        sig: "Ray Brown was one of the greatest bassists in jazz history, the anchor of the Oscar Peterson Trio and hundreds of records. A bass led Work Song shows how completely this tune belongs to the rhythm section; the riff is practically a bass line. Study his note length, his walking choices and the way the whole band rides his time." },
      { file: "audio/work-song-work-song-sammy-davis-and-count-basie.mp3",
        link: "https://www.youtube.com/results?search_query=sammy+davis+jr+count+basie+work+song", label: "Sammy Davis Jr and Count Basie",
        sig: "Sammy Davis Junior was one of the great all round entertainers, and paired with the Basie machine this becomes Work Song as pure swinging showbusiness. It is a lesson in delivery: diction, timing and playing to the room. Compare his phrasing of the lyric with Nina Simone's and notice how differently the same song can be told." },
      { file: "audio/work-song-work-song-wes-montgomery.mp3",
        link: "https://www.youtube.com/results?search_query=wes+montgomery+work+song", label: "Wes Montgomery",
        sig: "Wes Montgomery, the most influential jazz guitarist after Charlie Christian, played on Nat Adderley's original 1960 Work Song album, so his connection to this tune is family history. His trademark warm, thumb driven sound and singing octaves made the guitar phrase like a horn. Listen for how he builds a solo in stages: single lines, then octaves, then chords." }
    ]
  }
];
