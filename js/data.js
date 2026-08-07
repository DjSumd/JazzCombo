/* ============================================================
   THE SETLIST (structure). The tune kit manages this file.

   The WORDS (shed notes, guidance paragraphs, captions, bass
   explanations, listening sigs, corrected facts) live in
   js/words/<tune-id>.js, one small file per tune that the kit
   creates once and NEVER touches again. Anything set there
   overrides the matching field here. Edit words there, not here.

   To add a whole tune with scores and audio, put your MusicXML
   and audio in a folder laid out as described in
   tools/ADDING-A-TUNE.md, then double-click tools/Add Tune.bat.

   Structure the kit writes here:
     id        a short tag with no spaces (used in the web link)
     title     the tune name as students should see it
     key/tempo/feel/form   facts (the kit reads what it can from
               the music; correct them in the words file)
     playalong the recording offered above melody statements and
               reference solos that have playalong: true
     scores    which score files exist and their chip labels
     backing   backing tracks for the bottom player
     listening the Listen tab recordings and YouTube links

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
    shed: "",

    /* The recording offered above melody statements and reference solos
       marked playalong: true. File lives in audio/. */
    playalong: {
      file: "audio/cannonball-adderley.mp3",
      link: "https://www.youtube.com/results?search_query=cannonball+adderley+somethin+else+autumn+leaves",
      caption: "Play along with the recording."
    },

    /* Scores shown on the tune page. Ids are prefixes: the app appends the
       reader's transposition (-concert/-bb/-eb/-bass) to melody, solos and
       study ids, so those files must exist in all four. piano and bass ids
       are exact file names. Tabs appear only when their list has entries. */
    scores: {
      melody: [
        { id: "study-melody", label: "Melody", guidance: "melody" },
        { id: "melody-miles", label: "Miles Davis", guidance: "milesMelody", playalong: true }
      ],
      solos: [
        { id: "solo-cannonball", label: "Cannonball Adderley solo", playalong: true },
        { id: "solo-miles", label: "Miles Davis solo", playalong: true }
      ],
      samples: {
        "Trumpet":  "trumpet",
        "Alto Sax": "alto",
        "Clarinet": "clarinet",
        "Trombone": "trombone",
        "Piano":    "piano",
        "Bass":     "bass"
      },
      study: [
        { type: "chords",      label: "Chords" },
        { type: "guidetones",  label: "Guide tones" },
        { type: "chordscales", label: "Chord scales" },
        { type: "keycentres",  label: "Key centres" }
      ],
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
      bass: [
        { id: "bass-1", label: "Root Notes", desc: "" },
        { id: "bass-2", label: "2 Feel (root and fifth)", desc: "" },
        { id: "bass-3", label: "Chromatic Approach Two Feel", desc: "" },
        { id: "bass-4", label: "Embellished Two Feel", desc: "" },
        { id: "bass-5", label: "Chord Tone Walking", desc: "" },
        { id: "bass-6", label: "Diatonic Scales", desc: "" },
        { id: "bass-7", label: "Chromatic Approach", desc: "" },
        { id: "bass-8", label: "Bebop Walk", desc: "" },
        { id: "bass-9", label: "Embellished Swing", desc: "" },
        { id: "bass-10", label: "Bossa Nova", desc: "" }
      ]
    },

    /* Backing tracks for the sticky play-along player. Files live in audio/. */
    backing: [
      { file: "audio/rec-2.mp3", label: "Backing 1" },
      { file: "audio/rec-4.mp3", label: "Backing 2" }
    ],

    /* Listening examples. Files live in audio/. The sig paragraphs live in
       js/words/autumn-leaves.js. */
    listening: [
      { file: "audio/cannonball-adderley.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+autumn+leaves+somethin+else", label: "Cannonball Adderley", sig: "" },
      { file: "audio/bill-evans.mp3",
        link: "https://www.youtube.com/results?search_query=bill+evans+autumn+leaves", label: "Bill Evans", sig: "" },
      { file: "audio/keith-jarrett.mp3",
        link: "https://www.youtube.com/results?search_query=keith+jarrett+trio+autumn+leaves", label: "Keith Jarrett", sig: "" },
      { file: "audio/oscar-peterson.mp3",
        link: "https://www.youtube.com/results?search_query=oscar+peterson+autumn+leaves", label: "Oscar Peterson", sig: "" },
      { file: "audio/mccoy-tyner.mp3",
        link: "https://www.youtube.com/results?search_query=mccoy+tyner+autumn+leaves", label: "McCoy Tyner", sig: "" },
      { file: "audio/wynton-kelly.mp3",
        link: "https://www.youtube.com/results?search_query=wynton+kelly+autumn+leaves", label: "Wynton Kelly", sig: "" },
      { file: "audio/stan-getz.mp3",
        link: "https://www.youtube.com/results?search_query=stan+getz+autumn+leaves", label: "Stan Getz", sig: "" },
      { file: "audio/getz-barron.mp3",
        link: "https://www.youtube.com/results?search_query=stan+getz+kenny+barron+autumn+leaves", label: "Stan Getz and Kenny Barron", sig: "" },
      { file: "audio/wynton-marsalis.mp3",
        link: "https://www.youtube.com/results?search_query=wynton+marsalis+autumn+leaves", label: "Wynton Marsalis", sig: "" },
      { file: "audio/chet-baker.mp3",
        link: "https://www.youtube.com/results?search_query=chet+baker+autumn+leaves", label: "Chet Baker", sig: "" },
      { file: "audio/barney-kessel.m4a",
        link: "https://www.youtube.com/results?search_query=barney+kessel+autumn+leaves", label: "Barney Kessel", sig: "" },
      { file: "audio/joe-pass.mp3",
        link: "https://www.youtube.com/results?search_query=joe+pass+autumn+leaves", label: "Joe Pass", sig: "" },
      { file: "audio/sarah-vaughan.mp3",
        link: "https://www.youtube.com/results?search_query=sarah+vaughan+autumn+leaves", label: "Sarah Vaughan", sig: "" },
      { file: "audio/frank-sinatra.mp3",
        link: "https://www.youtube.com/results?search_query=frank+sinatra+autumn+leaves", label: "Frank Sinatra", sig: "" },
      { file: "audio/mcferrin-corea.mp3",
        link: "https://www.youtube.com/results?search_query=bobby+mcferrin+chick+corea+autumn+leaves", label: "Bobby McFerrin and Chick Corea", sig: "" }
    ]
  },

  {
    id: "work-song",
    title: "Work Song",
    key: "F minor",
    tempo: "100 to 160",
    feel: "Hard bop swing",
    form: "16 bars, riff blues",
    shed: "",
    playalong: {
      file: "audio/work-song-playalong.mp3",
      link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song",
      caption: "Play along with the recording."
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
        { id: "bass-1", label: "Root Notes", desc: "" },
        { id: "bass-2", label: "2 Feel (Roots and Fifths)", desc: "" },
        { id: "bass-3", label: "Two Feel Chromatic Approach", desc: "" },
        { id: "bass-4", label: "Embellished Two Feel", desc: "" },
        { id: "bass-5", label: "Chord Tone Walking", desc: "" },
        { id: "bass-6", label: "Diatonic Scales", desc: "" },
        { id: "bass-7", label: "Chromatic Approach", desc: "" },
        { id: "bass-8", label: "Bebop Walk", desc: "" },
        { id: "bass-9", label: "Embellished Swing", desc: "" },
        { id: "bass-10", label: "Bossa Nova", desc: "" }
      ]
    },
    backing: [
      { file: "audio/work-song-backing-track-1.mp3", label: "Backing 1" },
      { file: "audio/work-song-backing-track-2.mp3", label: "Backing 2" }
    ],
    /* Listening examples. The sig paragraphs live in js/words/work-song.js. */
    listening: [
      { file: "audio/work-song-work-song-cannonball-adderley.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song", label: "Cannonball Adderley", sig: "" },
      { file: "audio/work-song-work-song-cannonball-adderley-alt-version.mp3",
        link: "https://www.youtube.com/results?search_query=cannonball+adderley+work+song+live", label: "Cannonball Adderley (alt version)", sig: "" },
      { file: "audio/work-song-work-song-count-basie-orchestra.mp3",
        link: "https://www.youtube.com/results?search_query=count+basie+orchestra+work+song", label: "Count Basie Orchestra", sig: "" },
      { file: "audio/work-song-work-song-joe-pass.mp3",
        link: "https://www.youtube.com/results?search_query=joe+pass+work+song", label: "Joe Pass", sig: "" },
      { file: "audio/work-song-work-song-nina-simone.mp3",
        link: "https://www.youtube.com/results?search_query=nina+simone+work+song", label: "Nina Simone", sig: "" },
      { file: "audio/work-song-work-song-ray-brown-all-stars.wav",
        link: "https://www.youtube.com/results?search_query=ray+brown+work+song", label: "Ray Brown All Stars", sig: "" },
      { file: "audio/work-song-work-song-sammy-davis-and-count-basie.mp3",
        link: "https://www.youtube.com/results?search_query=sammy+davis+jr+count+basie+work+song", label: "Sammy Davis Jr and Count Basie", sig: "" },
      { file: "audio/work-song-work-song-wes-montgomery.mp3",
        link: "https://www.youtube.com/results?search_query=wes+montgomery+work+song", label: "Wes Montgomery", sig: "" }
    ]
  }
];
