/* Persistent backing-track player. Lives in #backing-bar (outside the view
   that re-renders), so a track keeps playing while the student moves between
   resources. One audio element, switchable between the tune's backing tracks.

   The "Practice tools" drawer adds two study aids:
     - A to B loop: repeat a chosen slice of the track to drill one phrase.
     - Record: capture yourself playing along, then listen back. The mic and
       the backing track are mixed through Web Audio so the backing is on the
       recording even with headphones. Recording needs a secure context
       (the published https site), so it is switched off on a double-clicked file. */

window.Backing = (function () {
  var PLAY = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>';

  var bar, audio, playBtn, seek, timeEl, loopBtn, toolsBtn, drawer, trackEls = [];
  var tracks = [], current = -1, ready = false;
  var tune = null; /* the current tune: tempo seeds the metronome, key the drone */

  /* One shared AudioContext for the metronome and drone. */
  var actx = null;
  function ac() {
    var A = window.AudioContext || window.webkitAudioContext;
    if (!actx) actx = new A();
    if (actx.state === "suspended") actx.resume();
    return actx;
  }

  /* Parse "F minor" / "B flat major" to a drone frequency (octave 3). */
  function tonicInfo(key) {
    var m = /^([A-Ga-g])\s*(flat|sharp|b|#)?/.exec(key || "");
    if (!m) return null;
    var pc = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1].toUpperCase()];
    var name = m[1].toUpperCase();
    if (m[2]) {
      var flat = /^(flat|b)$/i.test(m[2]);
      pc += flat ? -1 : 1;
      name += flat ? " flat" : " sharp";
    }
    var midi = 12 * 4 + ((pc % 12) + 12) % 12; /* octave 3 */
    return { name: name, freq: 440 * Math.pow(2, (midi - 69) / 12) };
  }

  function defaultBpm() {
    var m = /\d+/.exec((tune && tune.tempo) || "");
    var n = m ? parseInt(m[0], 10) : 120;
    return Math.min(240, Math.max(40, n || 120));
  }

  /* A to B section loop, in seconds (null when not set). */
  var loopA = null, loopB = null;
  var abReadout, setABtn, setBBtn, clearABtn;

  /* Recording state. */
  var micStream, recorder, chunks = [];
  var recBtn, recPlayback, recStatus, recState = "idle";

  function fmt(t) {
    if (!isFinite(t)) return "0:00";
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function build() {
    var trackBtns = tracks.map(function (t, i) {
      return '<button type="button" class="bk-track" data-i="' + i + '">' + esc(t.label) + "</button>";
    }).join("");
    bar.innerHTML =
      '<div class="bk-drawer" id="bk-drawer" hidden>' +
        '<div class="bk-tool">' +
          '<div class="bk-tool-head">' +
            '<span class="bk-tool-title">Loop a section (A to B)</span>' +
            '<div class="bk-ab-btns">' +
              '<button type="button" class="bk-mini" id="bk-setA">Set A</button>' +
              '<button type="button" class="bk-mini" id="bk-setB">Set B</button>' +
              '<button type="button" class="bk-mini bk-mini-ghost" id="bk-clearAB">Clear</button>' +
              '<span class="bk-ab-readout" id="bk-ab-readout">off</span>' +
            "</div>" +
          "</div>" +
          '<p class="bk-note">Play the backing track, then tap <b>A</b> where you want the loop to start and <b>B</b> where it should finish. That slice repeats over and over, so you can drill one tricky phrase until it feels easy. Tap <b>Clear</b> to play the whole track again. Great for nailing a hard bar or a fast run.</p>' +
        "</div>" +
        '<div class="bk-tool">' +
          '<div class="bk-tool-head">' +
            '<span class="bk-tool-title">Record yourself</span>' +
            '<div class="bk-rec-btns">' +
              '<button type="button" class="bk-mini bk-rec" id="bk-rec">Record</button>' +
              '<span class="bk-rec-status" id="bk-rec-status"></span>' +
            "</div>" +
          "</div>" +
          '<p class="bk-note">Tap <b>Record</b>, then play along with the backing track through your <b>speakers</b> (not headphones) so the mic catches it too. Tap <b>Stop</b> and listen back. Hearing your own time, tone and note choices is the fastest way to spot what to work on. Tap <b>Save</b> to keep a copy, and send your best take to your teacher from your school email. Your recording stays on your device and is never uploaded by the app.</p>' +
          '<div class="bk-playback" id="bk-playback" hidden></div>' +
        "</div>" +
        '<div class="bk-tool">' +
          '<div class="bk-tool-head">' +
            '<span class="bk-tool-title">Slow it down</span>' +
            '<div class="bk-ab-btns" id="bk-speeds">' +
              '<button type="button" class="bk-mini bk-sp" data-sp="0.5">50%</button>' +
              '<button type="button" class="bk-mini bk-sp" data-sp="0.75">75%</button>' +
              '<button type="button" class="bk-mini bk-sp" data-sp="0.9">90%</button>' +
              '<button type="button" class="bk-mini bk-sp is-active" data-sp="1">100%</button>' +
            "</div>" +
          "</div>" +
          '<p class="bk-note">Slows the backing track without changing the pitch. Learn the form and the changes at 75%, then earn your way back to full speed. Every recording on the Listen tab has the same control.</p>' +
        "</div>" +
        '<div class="bk-tool">' +
          '<div class="bk-tool-head">' +
            '<span class="bk-tool-title">Metronome</span>' +
            '<div class="bk-ab-btns">' +
              '<button type="button" class="bk-mini bk-rec" id="bk-met-toggle">Start</button>' +
              '<button type="button" class="bk-mini" id="bk-met-down">&minus;5</button>' +
              '<span class="bk-ab-readout is-active" id="bk-met-bpm">120</span>' +
              '<button type="button" class="bk-mini" id="bk-met-up">+5</button>' +
              '<button type="button" class="bk-mini bk-mini-ghost" id="bk-met-tap">Tap tempo</button>' +
            "</div>" +
          "</div>" +
          '<p class="bk-note">Beat one is the high click. Start slower than you think you need, and only raise the tempo when a passage is clean three times in a row. Tap the <b>Tap tempo</b> button in time to set a tempo by feel.</p>' +
        "</div>" +
        '<div class="bk-tool">' +
          '<div class="bk-tool-head">' +
            '<span class="bk-tool-title">Drone</span>' +
            '<div class="bk-ab-btns">' +
              '<button type="button" class="bk-mini" id="bk-drone">Drone: off</button>' +
            "</div>" +
          "</div>" +
          '<p class="bk-note">A steady tonic note in this tune\'s key. Play long notes, scales and the melody against it and listen hard to the intonation: every interval you play makes a sound against the drone, and your ears learn what in tune actually feels like.</p>' +
        "</div>" +
      "</div>" +
      '<div class="backing-inner">' +
        '<button type="button" class="bk-play" id="bk-play" aria-label="Play backing track">' + PLAY + "</button>" +
        '<div class="bk-mid">' +
          '<div class="bk-toprow">' +
            '<span class="bk-eyebrow">Backing track</span>' +
            '<span class="bk-time" id="bk-time">0:00 / 0:00</span>' +
          "</div>" +
          '<input class="bk-seek" id="bk-seek" type="range" min="0" max="1000" value="0" aria-label="Seek" />' +
          '<div class="bk-tracks">' + trackBtns + "</div>" +
        "</div>" +
        '<div class="bk-right">' +
          '<button type="button" class="bk-tools" id="bk-tools" aria-pressed="false" aria-controls="bk-drawer">Practice tools</button>' +
          '<button type="button" class="bk-loop" id="bk-loop" aria-pressed="false">Loop</button>' +
        "</div>" +
      "</div>" +
      "<audio id=\"bk-audio\" preload=\"none\"></audio>";

    audio = bar.querySelector("#bk-audio");
    playBtn = bar.querySelector("#bk-play");
    seek = bar.querySelector("#bk-seek");
    timeEl = bar.querySelector("#bk-time");
    loopBtn = bar.querySelector("#bk-loop");
    toolsBtn = bar.querySelector("#bk-tools");
    drawer = bar.querySelector("#bk-drawer");
    trackEls = [].slice.call(bar.querySelectorAll(".bk-track"));
    abReadout = bar.querySelector("#bk-ab-readout");
    setABtn = bar.querySelector("#bk-setA");
    setBBtn = bar.querySelector("#bk-setB");
    clearABtn = bar.querySelector("#bk-clearAB");
    recBtn = bar.querySelector("#bk-rec");
    recPlayback = bar.querySelector("#bk-playback");
    recStatus = bar.querySelector("#bk-rec-status");

    playBtn.addEventListener("click", toggle);
    loopBtn.addEventListener("click", function () {
      audio.loop = !audio.loop;
      loopBtn.classList.toggle("is-active", audio.loop);
      loopBtn.setAttribute("aria-pressed", audio.loop ? "true" : "false");
    });
    toolsBtn.addEventListener("click", function () {
      var open = drawer.hidden;
      drawer.hidden = !open;
      toolsBtn.classList.toggle("is-active", open);
      toolsBtn.setAttribute("aria-pressed", open ? "true" : "false");
    });
    seek.addEventListener("input", function () {
      if (audio.duration) audio.currentTime = (seek.value / 1000) * audio.duration;
    });
    trackEls.forEach(function (b) {
      b.addEventListener("click", function () { select(parseInt(b.getAttribute("data-i"), 10), true); });
    });

    setABtn.addEventListener("click", function () { setLoopPoint("a"); });
    setBBtn.addEventListener("click", function () { setLoopPoint("b"); });
    clearABtn.addEventListener("click", clearLoop);
    recBtn.addEventListener("click", onRecordClick);
    setupRecordAvailability();

    /* Speed: slow the backing without changing pitch. */
    try { audio.preservesPitch = true; audio.webkitPreservesPitch = true; } catch (e) {}
    var rate = 1;
    bar.querySelectorAll(".bk-sp").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rate = parseFloat(btn.getAttribute("data-sp"));
        audio.playbackRate = rate;
        bar.querySelectorAll(".bk-sp").forEach(function (x) { x.classList.remove("is-active"); });
        btn.classList.add("is-active");
      });
    });
    audio.addEventListener("play", function () { audio.playbackRate = rate; });

    /* Metronome: Web Audio lookahead scheduler (accurate, unlike setInterval
       alone). Beat one clicks high, beats two to four low. */
    var met = { on: false, bpm: defaultBpm(), next: 0, beat: 0, timer: null };
    var metBtn = bar.querySelector("#bk-met-toggle");
    var metBpm = bar.querySelector("#bk-met-bpm");
    metBpm.textContent = met.bpm;
    function metSchedule() {
      var c = ac();
      while (met.next < c.currentTime + 0.12) {
        var o = c.createOscillator(), g = c.createGain();
        o.frequency.value = met.beat === 0 ? 1500 : 950;
        g.gain.setValueAtTime(met.beat === 0 ? 0.5 : 0.28, met.next);
        g.gain.exponentialRampToValueAtTime(0.001, met.next + 0.05);
        o.connect(g); g.connect(c.destination);
        o.start(met.next); o.stop(met.next + 0.06);
        met.beat = (met.beat + 1) % 4;
        met.next += 60 / met.bpm;
      }
    }
    function metStop() {
      met.on = false;
      if (met.timer) { clearInterval(met.timer); met.timer = null; }
      metBtn.textContent = "Start";
      metBtn.classList.remove("is-recording");
    }
    metBtn.addEventListener("click", function () {
      if (met.on) { metStop(); return; }
      met.on = true; met.beat = 0; met.next = ac().currentTime + 0.08;
      met.timer = setInterval(metSchedule, 25);
      metBtn.textContent = "Stop";
      metBtn.classList.add("is-recording");
    });
    function setBpm(n) { met.bpm = Math.min(240, Math.max(40, n)); metBpm.textContent = met.bpm; }
    bar.querySelector("#bk-met-down").addEventListener("click", function () { setBpm(met.bpm - 5); });
    bar.querySelector("#bk-met-up").addEventListener("click", function () { setBpm(met.bpm + 5); });
    var taps = [];
    bar.querySelector("#bk-met-tap").addEventListener("click", function () {
      var now = Date.now();
      taps = taps.filter(function (t) { return now - t < 3000; });
      taps.push(now);
      if (taps.length >= 2) {
        var span = (taps[taps.length - 1] - taps[0]) / (taps.length - 1);
        setBpm(Math.round(60000 / span));
      }
    });

    /* Drone: a soft tonic in the tune's key, for intonation practice. */
    var droneBtn = bar.querySelector("#bk-drone");
    var tonic = tonicInfo(tune && tune.key);
    var droneOsc = null, droneGain = null;
    if (!tonic) { droneBtn.disabled = true; droneBtn.classList.add("is-disabled"); }
    else { droneBtn.textContent = "Drone: " + tonic.name; }
    droneBtn.addEventListener("click", function () {
      if (!tonic) return;
      var c = ac();
      if (droneOsc) {
        droneGain.gain.linearRampToValueAtTime(0.0001, c.currentTime + 0.3);
        droneOsc.stop(c.currentTime + 0.35);
        droneOsc = null; droneGain = null;
        droneBtn.classList.remove("is-active");
        droneBtn.textContent = "Drone: " + tonic.name;
        return;
      }
      droneOsc = c.createOscillator(); droneGain = c.createGain();
      droneOsc.type = "triangle";
      droneOsc.frequency.value = tonic.freq;
      droneGain.gain.setValueAtTime(0.0001, c.currentTime);
      droneGain.gain.linearRampToValueAtTime(0.1, c.currentTime + 0.4);
      droneOsc.connect(droneGain); droneGain.connect(c.destination);
      droneOsc.start();
      droneBtn.classList.add("is-active");
      droneBtn.textContent = "Stop drone (" + tonic.name + ")";
    });

    audio.addEventListener("timeupdate", function () {
      if (audio.duration) seek.value = Math.round((audio.currentTime / audio.duration) * 1000);
      timeEl.textContent = fmt(audio.currentTime) + " / " + fmt(audio.duration);
      /* A to B loop: jump back to A when we reach B. */
      if (loopA != null && loopB != null && loopB > loopA && audio.currentTime >= loopB) {
        audio.currentTime = loopA;
      }
    });
    audio.addEventListener("play", function () { playBtn.innerHTML = PAUSE; });
    audio.addEventListener("pause", function () { playBtn.innerHTML = PLAY; });
    audio.addEventListener("ended", function () { playBtn.innerHTML = PLAY; });
    audio.addEventListener("loadedmetadata", function () {
      timeEl.textContent = fmt(audio.currentTime) + " / " + fmt(audio.duration);
    });
    audio.addEventListener("error", function () {
      /* Try the class audio server once per track before giving up. */
      if (!audio.dataset.triedRemote && current >= 0) {
        var remote = window.Store && window.Store.remoteAudioUrl(tracks[current].file);
        if (remote) {
          audio.dataset.triedRemote = "1";
          audio.src = remote;
          audio.load();
          audio.play().catch(function () {});
          return;
        }
      }
      playBtn.innerHTML = PLAY;
      timeEl.textContent = "Not included in this online copy";
    });

    /* Fine-grained A to B check while playing: timeupdate alone only fires a
       few times a second, which overshoots the loop point audibly. */
    var abTick = null;
    audio.addEventListener("play", function () {
      if (abTick) return;
      abTick = setInterval(function () {
        if (loopA != null && loopB != null && loopB > loopA && audio.currentTime >= loopB) {
          audio.currentTime = loopA;
        }
      }, 40);
    });
    function stopTick() { if (abTick) { clearInterval(abTick); abTick = null; } }
    audio.addEventListener("pause", stopTick);
    audio.addEventListener("ended", stopTick);
  }

  function select(i, autoplay) {
    if (i === current) { if (autoplay) toggle(); return; }
    current = i;
    trackEls.forEach(function (b, j) { b.classList.toggle("is-active", j === i); });
    delete audio.dataset.triedRemote;
    audio.src = tracks[i].file;
    seek.value = 0;
    timeEl.textContent = "0:00 / 0:00";
    clearLoop(); /* a loop set on one track makes no sense on another */
    if (autoplay) audio.play().catch(function () { /* user gesture issues, ignore */ });
  }

  function toggle() {
    if (current < 0) { select(0, true); return; }
    if (audio.paused) audio.play().catch(function () {}); else audio.pause();
  }

  /* ---------- A to B section loop ---------- */

  function renderAB() {
    var on = loopA != null && loopB != null && loopB > loopA;
    var parts = [];
    if (loopA != null) parts.push("A " + fmt(loopA));
    if (loopB != null) parts.push("B " + fmt(loopB));
    abReadout.textContent = parts.length ? parts.join("  to  ") : "off";
    abReadout.classList.toggle("is-active", on);
  }

  function setLoopPoint(which) {
    if (current < 0) { select(0, false); }
    var t = audio.currentTime || 0;
    if (which === "a") {
      loopA = t;
      if (loopB != null && loopB <= loopA) loopB = null; /* B must come after A */
    } else {
      if (loopA != null && t < loopA) { loopB = loopA; loopA = t; } /* tapped out of order: swap */
      else loopB = t;
    }
    renderAB();
  }

  function clearLoop() {
    loopA = loopB = null;
    if (abReadout) renderAB();
  }

  /* ---------- Record yourself ---------- */

  function canRecord() {
    return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia &&
              window.MediaRecorder);
  }

  function setupRecordAvailability() {
    if (canRecord()) return;
    recBtn.disabled = true;
    recBtn.classList.add("is-disabled");
    recStatus.textContent = "Recording works on the published web link, not from a file.";
  }

  function onRecordClick() {
    if (recState === "recording") { stopRecording(); return; }
    if (!canRecord()) return;
    startRecording();
  }

  function startRecording() {
    recState = "arming";
    recStatus.textContent = "Allow the microphone to start.";
    /* Start the backing playing now (normal output, always audible). */
    if (current < 0) select(0, true);
    else if (audio.paused) audio.play().catch(function () {});
    /* Turn OFF the browser's voice-call processing. echoCancellation would strip
       the backing track out (it treats the speakers as echo); noiseSuppression
       and autoGainControl distort a sustained instrument tone. With these off the
       mic captures your instrument cleanly plus the backing from the speakers. */
    var constraints = { audio: {
      echoCancellation: false, noiseSuppression: false, autoGainControl: false
    } };
    navigator.mediaDevices.getUserMedia(constraints).then(onMicStream).catch(function () {
      /* Some browsers reject the constraint object; retry with a plain request. */
      navigator.mediaDevices.getUserMedia({ audio: true }).then(onMicStream).catch(function () {
        recState = "idle";
        recStatus.textContent = "No microphone access. Check your browser's permission.";
      });
    });
  }

  function onMicStream(stream) {
    micStream = stream;
    chunks = [];
    recorder = new MediaRecorder(micStream);
    recorder.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
    recorder.onstop = onRecorderStop;
    recorder.start();
    recState = "recording";
    recBtn.textContent = "Stop";
    recBtn.classList.add("is-recording");
    recStatus.textContent = "Recording. Play along, then tap Stop.";
  }

  function stopRecording() {
    if (recorder && recorder.state !== "inactive") recorder.stop();
    audio.pause();
  }

  function onRecorderStop() {
    recState = "idle";
    recBtn.textContent = "Record";
    recBtn.classList.remove("is-recording");
    if (micStream) { micStream.getTracks().forEach(function (t) { t.stop(); }); micStream = null; }
    if (!chunks.length) { recStatus.textContent = "Nothing recorded. Try again."; return; }
    var mime = recorder.mimeType || "audio/webm";
    var blob = new Blob(chunks, { type: mime });
    var url = URL.createObjectURL(blob);
    var ext = mime.indexOf("mp4") >= 0 ? "m4a" : (mime.indexOf("ogg") >= 0 ? "ogg" : "webm");
    var fname = "combo-practice-" + new Date().toISOString().slice(0, 10) + "." + ext;
    recStatus.textContent = "Have a listen.";
    recPlayback.hidden = false;
    recPlayback.innerHTML =
      '<audio controls src="' + url + '"></audio>' +
      '<a class="bk-mini" id="bk-rec-save" href="' + url + '" download="' + fname + '">Save</a>' +
      '<button type="button" class="bk-mini bk-mini-ghost" id="bk-rec-clear">Delete</button>';
    recPlayback.querySelector("#bk-rec-clear").addEventListener("click", function () {
      URL.revokeObjectURL(url);
      recPlayback.hidden = true;
      recPlayback.innerHTML = "";
      recStatus.textContent = "";
    });
  }

  return {
    /* Call with the tune whenever a tune page opens. Rebuilds the bar when
       the tune changes so the metronome tempo and drone key follow it. */
    init: function (t) {
      bar = document.getElementById("backing-bar");
      tune = t || {};
      tracks = (tune && tune.backing) || [];
      if (!bar || !tracks.length) { if (bar) bar.hidden = true; return; }
      if (ready !== tune.id) { current = -1; clearLoop(); build(); ready = tune.id; }
    },
    show: function () { if (bar && tracks.length) bar.hidden = false; },
    hide: function () { if (bar) bar.hidden = true; }
  };
})();
