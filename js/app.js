/* App shell: a tiny router plus the setlist and tune views.
   Plain JavaScript so the page works when opened directly from a file. */

(function () {
  var app = document.getElementById("app");
  var nameButton = document.getElementById("name-button");

  /* The teacher's words live in js/words/<id>.js (window.WORDS), safely
     outside the machine-managed data.js. Fold them over each tune here.
     Fields still containing EDIT ME are skipped so students never see a
     half-written placeholder. */
  (function mergeWords() {
    function ok(v) { return v && String(v).indexOf("EDIT ME") === -1; }
    (window.TUNES || []).forEach(function (t) {
      var w = (window.WORDS || {})[t.id];
      if (!w) return;
      ["key", "tempo", "feel", "form", "shed", "listen"].forEach(function (k) {
        if (ok(w[k])) t[k] = w[k];
      });
      if (t.playalong && ok(w.playalongCaption)) t.playalong.caption = w.playalongCaption;
      if (w.guidance) {
        t.guidance = t.guidance || {};
        Object.keys(w.guidance).forEach(function (k) {
          if (ok(w.guidance[k])) t.guidance[k] = w.guidance[k];
        });
      }
      if (w.bass && t.scores && t.scores.bass) {
        t.scores.bass.forEach(function (b) { if (ok(w.bass[b.id])) b.desc = w.bass[b.id]; });
      }
      if (w.sigs && t.listening) {
        t.listening.forEach(function (li) { if (ok(w.sigs[li.file])) li.sig = w.sigs[li.file]; });
      }
    });
  })();

  var PLAY_ICON = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>';

  function tuneById(id) {
    for (var i = 0; i < window.TUNES.length; i++) {
      if (window.TUNES[i].id === id) return window.TUNES[i];
    }
    return null;
  }

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* ---- Name ---- */
  function refreshNameButton() {
    var name = window.Store.getName();
    nameButton.textContent = name ? name : "Set your name";
  }
  function promptName() {
    var next = window.prompt("What is your name? This is saved only on this device.", window.Store.getName());
    if (next !== null) { window.Store.setName(next); refreshNameButton(); render(); }
  }

  /* ---- Transposition helpers ---- */
  var READING_LABEL = { concert: "Concert", bb: "B flat", eb: "E flat", bass: "Bass clef" };

  /* What the chosen instrument reads. Instruments are global (the combo's),
     defined in data.js window.INSTRUMENTS. */
  function transpositionFor(instrument) {
    return (instrument && window.INSTRUMENTS && window.INSTRUMENTS[instrument]) || "concert";
  }

  /* If a recording is missing (the public site ships without audio):
     1. retry once from the class audio server, when it is configured and
        this device has been unlocked with the class password;
     2. otherwise swap the dead player for a friendly note with an unlock
        button and a streaming link. */
  function guardAudio(au, alsoHide, link) {
    var localSrc = au.getAttribute("src");
    au.addEventListener("error", function () {
      if (!au.dataset.triedRemote) {
        var remote = window.Store.remoteAudioUrl(localSrc);
        if (remote) {
          au.dataset.triedRemote = "1";
          au.src = remote;
          au.load();
          /* The student pressed play to get here; resume so the first
             press works instead of silently resetting the player. */
          au.play().catch(function () {});
          return;
        }
      }
      var p = document.createElement("p");
      p.className = "audio-missing";
      var unlocked = !!window.Store.getAudioKey();
      p.textContent = unlocked && au.dataset.triedRemote
        ? "This recording did not load. Check the class password, or tell your teacher; the file may have moved. "
        : "This recording is not included in this online copy. ";
      if (window.AUDIO_REMOTE) {
        var u = document.createElement("a");
        u.className = "audio-link";
        u.href = "#";
        u.textContent = unlocked ? "Re-enter class password" : "Unlock class audio";
        u.addEventListener("click", function (e) {
          e.preventDefault();
          var k = window.prompt("Enter the class audio password (ask your teacher):",
                                window.Store.getAudioKey());
          if (k !== null && k.trim()) {
            window.Store.setAudioKey(k);
            window.location.reload();
          }
        });
        p.appendChild(u);
        p.appendChild(document.createTextNode(" "));
      }
      if (link) {
        var a = document.createElement("a");
        a.className = "audio-link";
        a.href = link;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = "Listen on YouTube";
        p.appendChild(a);
      }
      if (!window.AUDIO_REMOTE && !link) {
        p.textContent += "Use the app on the school computers to hear it.";
      }
      au.replaceWith(p);
      if (alsoHide) alsoHide.hidden = true;
    });
  }

  /* A collapsible full lesson for a subject. The essays in js/lessons.js are
     shared between tunes; the per-tune paragraphs (window.LESSON_NOTES) are
     shown first under "On <tune>", so facts about a specific recording or
     form never leak onto the wrong tune. */
  function lessonHTML(key, t) {
    var L = window.LESSONS && window.LESSONS[key];
    if (!L) return "";
    var body = "";
    var notes = t && window.LESSON_NOTES && window.LESSON_NOTES[t.id] &&
                window.LESSON_NOTES[t.id][key];
    if (notes && notes.length) {
      body += '<div class="lesson-tune"><h4>On ' + esc(t.title) + "</h4>";
      notes.forEach(function (p) { body += "<p>" + esc(p) + "</p>"; });
      body += "</div>";
    }
    body += (L.intro ? '<p class="lesson-intro">' + esc(L.intro) + "</p>" : "");
    L.sections.forEach(function (s) {
      body += "<h4>" + esc(s.h) + "</h4>";
      s.ps.forEach(function (p) { body += "<p>" + esc(p) + "</p>"; });
    });
    return (
      '<details class="lesson">' +
        '<summary><span class="lesson-tag">Lesson</span><span class="lesson-title">' + esc(L.title) + "</span></summary>" +
        '<div class="lesson-body">' + body + "</div>" +
      "</details>"
    );
  }

  /* Score lists per tab, built from the tune's data alone. Ids in
     scores.melody / scores.solos / scores.study are prefixes: the reader's
     transposition is appended. An item with playalong: true gets the tune's
     play-along recording pinned above the score. */
  function melodyItems(t, instr) {
    var trans = transpositionFor(instr);
    var g = t.guidance || {};
    return (t.scores.melody || []).map(function (m) {
      return {
        id: m.id + "-" + trans, label: m.label,
        guide: (m.guidance && g[m.guidance]) || "",
        audio: m.playalong ? t.playalong : null, lesson: "melody"
      };
    });
  }
  function soloItems(t, instr) {
    var trans = transpositionFor(instr);
    var g = t.guidance || {};
    var list = [];
    var sid = instr && t.scores.samples && t.scores.samples[instr];
    if (sid) {
      list.push({ id: sid, label: "Sample solo", guide: g.solos, lesson: "solos" });
    }
    (t.scores.solos || []).forEach(function (r) {
      list.push({
        id: r.id + "-" + trans, label: r.label, guide: g.solos,
        audio: r.playalong ? t.playalong : null, lesson: "solos"
      });
    });
    return list;
  }
  /* Piano comping voicings, always concert pitch, independent of instrument. */
  function pianoItems(t) {
    var g = t.guidance || {};
    return (t.scores.piano || []).map(function (p) {
      return { id: p.id, label: p.label, guide: g.piano, lesson: "piano" };
    });
  }
  /* Walking bass variants, bass clef, independent of instrument. Each carries
     its own explanation of what the variant means. */
  function bassItems(t) {
    return (t.scores.bass || []).map(function (b) {
      return { id: b.id, label: b.label, guide: b.desc, lesson: "bass" };
    });
  }
  function theoryItems(t, instr) {
    var trans = transpositionFor(instr);
    var g = t.guidance || {};
    return (t.scores.study || []).map(function (s) {
      return { id: "study-" + s.type + "-" + trans, label: s.label, guide: g[s.type], lesson: s.type };
    });
  }

  function makeStatusSetter(el) {
    return function (state, message) {
      if (state === "loading") el.textContent = "Drawing the score. This can take a moment.";
      else if (state === "error") el.textContent = message || "That score could not be shown.";
      else el.textContent = "";
    };
  }

  /* ---- Setlist view ---- */
  function renderSetlist() {
    var name = window.Store.getName();
    var greeting = name
      ? '<p class="greeting">Welcome back, <span class="accent">' + esc(name) + "</span>.</p>"
      : '<p class="greeting">Welcome to the <span class="accent">Combo 2</span> practice room.</p>';

    var items = window.TUNES.map(function (t) {
      var worked = window.Store.isWorked(t.id) ? '<span class="worked-flag">Worked on</span>' : "";
      var metaBits = [t.key, t.feel, t.tempo ? t.tempo + " bpm" : ""]
        .filter(Boolean).map(esc).join(" &middot; ");
      return (
        '<li><a class="tune-card" href="#/tune/' + esc(t.id) + '">' +
          '<span class="play-dot">' + PLAY_ICON + "</span>" +
          '<span class="tune-meta-wrap">' +
            '<span class="title">' + esc(t.title) + "</span>" +
            (metaBits ? '<span class="meta">' + metaBits + "</span>" : "") +
            worked +
          "</span>" +
        "</a></li>"
      );
    }).join("");

    var notice = window.NOTICE
      ? '<div class="notice"><span class="tag">This week</span><p>' + esc(window.NOTICE) + "</p></div>"
      : "";

    app.innerHTML = greeting + notice +
      '<p class="kicker">Setlist</p><ul class="setlist">' + items + "</ul>" +
      '<p class="notes-export"><a href="#" id="export-notes">Download all my notes</a> so they are safe if this browser is ever cleared.</p>';
    document.getElementById("export-notes").addEventListener("click", function (e) {
      e.preventDefault(); downloadNotes();
    });
    window.Backing.hide();
  }

  /* Everything the student has written, as one text file on their device. */
  function downloadNotes() {
    var s = window.Store.dump();
    var lines = ["Combo 2 practice notes" +
      (s.name ? " - " + s.name : "") + " - " + new Date().toLocaleDateString()];
    (window.TUNES || []).forEach(function (t) {
      var tn = (s.tunes || {})[t.id] || {};
      var keyed = s.keyed || {};
      var body = [];
      if (tn.worked) body.push("Worked on: yes");
      if (tn.note) body.push("Note: " + tn.note);
      Object.keys(keyed).forEach(function (k) {
        if (k.indexOf(t.id + ":") === 0 && keyed[k]) {
          body.push(k.slice(t.id.length + 1) + ": " + keyed[k]);
        }
      });
      if (body.length) lines.push("", "== " + t.title + " ==", body.join("\n"));
    });
    var blob = new Blob([lines.join("\n") + "\n"], { type: "text/plain" });
    var aEl = document.createElement("a");
    aEl.href = URL.createObjectURL(blob);
    aEl.download = "combo2-notes.txt";
    document.body.appendChild(aEl);
    aEl.click();
    setTimeout(function () { URL.revokeObjectURL(aEl.href); aEl.remove(); }, 500);
  }

  /* ---- Tune view ---- */
  function stat(l, v) { return '<div class="stat"><span class="l">' + esc(l) + '</span><span class="v">' + esc(v) + "</span></div>"; }
  function seg(key, label, active) {
    return '<button type="button" class="seg' + (key === active ? " is-active" : "") + '" data-tab="' + key + '">' + esc(label) + "</button>";
  }

  /* Tabs a tune can show, in display order. Each appears only when the tune
     has content for it, and the first available one opens by default. */
  function tuneTabs(t) {
    var s = t.scores || {};
    var tabs = [];
    if ((s.melody || []).length) tabs.push({ key: "melody", label: "Melody" });
    if ((s.solos || []).length || (s.samples && Object.keys(s.samples).length)) tabs.push({ key: "solos", label: "Solos" });
    if ((s.study || []).length) tabs.push({ key: "theory", label: "Theory" });
    if ((s.piano || []).length) tabs.push({ key: "piano", label: "Piano" });
    if ((s.bass || []).length) tabs.push({ key: "bass", label: "Bass" });
    if ((t.listening || []).length) tabs.push({ key: "listen", label: "Listen" });
    return tabs;
  }

  function renderTune(id) {
    var t = tuneById(id);
    if (!t) { window.location.hash = "#/"; return; }
    var tabs = tuneTabs(t);
    var state = { tab: tabs.length ? tabs[0].key : "melody" };

    var pills = Object.keys(window.INSTRUMENTS || {}).map(function (inst) {
      var active = inst === window.Store.getInstrument() ? " is-active" : "";
      return '<button type="button" class="chip' + active + '" data-instrument="' + esc(inst) + '">' + esc(inst) + "</button>";
    }).join("");

    app.innerHTML =
      '<a class="back-link" href="#/">&larr; Setlist</a>' +
      '<section class="hero">' +
        "<h1>" + esc(t.title) + "</h1>" +
        '<div class="stats">' +
          (t.key ? stat("Key", t.key) : "") +
          (t.tempo ? stat("Tempo", t.tempo + " bpm") : "") +
          (t.feel ? stat("Feel", t.feel) : "") +
          (t.form ? stat("Form", t.form) : "") +
        "</div>" +
        (t.shed ? '<div class="shed"><span class="tag">Shed</span><p>' + esc(t.shed) + "</p></div>" : "") +
      "</section>" +
      '<div class="inst-bar">' +
        '<div class="row-label"><span>Your instrument</span><span class="reading" id="reading"></span></div>' +
        '<div class="chips" id="inst-pills">' + pills + "</div>" +
      "</div>" +
      '<nav class="segnav" id="segnav">' +
        tabs.map(function (tb) { return seg(tb.key, tb.label, state.tab); }).join("") +
      "</nav>" +
      '<div id="tab-content"></div>' +
      '<div class="practice-card">' +
        "<h2>Your practice</h2>" +
        '<label class="worked-toggle"><input type="checkbox" id="worked-toggle"' + (window.Store.isWorked(t.id) ? " checked" : "") + " /> I worked on this</label>" +
        '<textarea id="note" class="note-area" rows="3" placeholder="A private note to yourself, saved on this device.">' + esc(window.Store.getNote(t.id)) + "</textarea>" +
      "</div>";

    window.Backing.init(t);
    window.Backing.show();
    setupTune(t, state);
  }

  function setupTune(t, state) {
    var reading = document.getElementById("reading");
    var pills = document.getElementById("inst-pills");
    var content = document.getElementById("tab-content");

    function updateReading() {
      reading.textContent = "Reading: " + READING_LABEL[transpositionFor(window.Store.getInstrument())];
    }

    /* Render the current tab's content, with a notes box at the end. */
    function renderTab() {
      var instr = window.Store.getInstrument();
      if (state.tab === "melody") scoreTab(content, t, melodyItems(t, instr));
      else if (state.tab === "solos") scoreTab(content, t, soloItems(t, instr));
      else if (state.tab === "theory") scoreTab(content, t, theoryItems(t, instr));
      else if (state.tab === "piano") scoreTab(content, t, pianoItems(t));
      else if (state.tab === "bass") scoreTab(content, t, bassItems(t));
      else if (state.tab === "listen") renderListen(content, t);
      appendTabNotes(content, t, state.tab);
    }

    /* Instrument pills */
    pills.querySelectorAll("[data-instrument]").forEach(function (b) {
      b.addEventListener("click", function () {
        var already = b.classList.contains("is-active");
        pills.querySelectorAll(".chip").forEach(function (x) { x.classList.remove("is-active"); });
        window.Store.setInstrument(already ? "" : b.getAttribute("data-instrument"));
        if (!already) b.classList.add("is-active");
        updateReading();
        renderTab();
      });
    });

    /* Segmented nav */
    document.getElementById("segnav").querySelectorAll(".seg").forEach(function (b) {
      b.addEventListener("click", function () {
        if (state.tab === b.getAttribute("data-tab")) return;
        state.tab = b.getAttribute("data-tab");
        document.querySelectorAll(".segnav .seg").forEach(function (x) { x.classList.remove("is-active"); });
        b.classList.add("is-active");
        renderTab();
      });
    });

    /* Practice */
    document.getElementById("worked-toggle").addEventListener("change", function (e) { window.Store.setWorked(t.id, e.target.checked); });
    document.getElementById("note").addEventListener("input", function (e) { window.Store.setNote(t.id, e.target.value); });

    updateReading();
    renderTab();
  }

  /* A score tab: chips to pick a score, the practice guidance for the selected
     item, and the viewer. Auto-shows the first. */
  function scoreTab(container, t, list) {
    container.innerHTML =
      '<p class="panel-guide" id="st-guide"></p>' +
      '<div id="st-lesson"></div>' +
      '<div class="score-tabs" id="st-tabs"></div>' +
      '<div class="score-audio" id="st-audio" hidden></div>' +
      '<div class="score-status" id="st-status"></div>' +
      '<div class="score-stage" id="st-stage"><p class="score-hint">Loading...</p></div>';

    var guideEl = container.querySelector("#st-guide");
    var lessonEl = container.querySelector("#st-lesson");
    var tabs = container.querySelector("#st-tabs");
    var stage = container.querySelector("#st-stage");
    var audioSlot = container.querySelector("#st-audio");
    var setStatus = makeStatusSetter(container.querySelector("#st-status"));

    /* A play-along recording pinned above the score, with its own A to B loop
       so a student can hear the part while reading it. */
    function showAudio(item) {
      if (!item.audio) { audioSlot.hidden = true; audioSlot.innerHTML = ""; return; }
      audioSlot.hidden = false;
      audioSlot.innerHTML =
        '<span class="score-audio-cap">' + esc(item.audio.caption || "Play along") + "</span>" +
        '<audio class="score-audio-el" controls preload="none" src="' + esc(item.audio.file) + '"></audio>' +
        '<div data-ab></div>';
      var au = audioSlot.querySelector("audio");
      var slot = audioSlot.querySelector("[data-ab]");
      if (au && slot && window.ABLoop) slot.appendChild(window.ABLoop.attach(au));
      if (au) guardAudio(au, slot, item.audio && item.audio.link);
    }

    function show(item, button) {
      var cur = tabs.querySelector(".chip.is-active");
      if (cur) cur.classList.remove("is-active");
      if (button) button.classList.add("is-active");
      guideEl.textContent = item.guide || "";
      lessonEl.innerHTML = lessonHTML(item.lesson, t);
      showAudio(item);
      window.Scores.show(t.id, item.id, stage, setStatus,
        { title: t.title, label: item.label });
    }

    if (list.length > 1) {
      tabs.innerHTML = list.map(function (s, i) {
        return '<button type="button" class="chip" data-i="' + i + '">' + esc(s.label) + "</button>";
      }).join("");
      tabs.querySelectorAll("[data-i]").forEach(function (b) {
        b.addEventListener("click", function () { show(list[parseInt(b.getAttribute("data-i"), 10)], b); });
      });
      show(list[0], tabs.querySelector(".chip"));
    } else if (list.length === 1) {
      show(list[0], null);
    } else {
      stage.innerHTML = '<p class="score-hint">Nothing here yet.</p>';
    }
  }

  /* A notes box saved against a key. Appended to a tab. */
  function appendTabNotes(container, t, tabKey) {
    var key = t.id + ":tab:" + tabKey;
    var wrap = document.createElement("div");
    wrap.className = "notes-block";
    wrap.innerHTML =
      '<h3 class="notes-title">Your notes</h3>' +
      '<textarea class="note-area" rows="3" placeholder="Jot down what you are working on, ideas or questions for this tab."></textarea>';
    var ta = wrap.querySelector("textarea");
    ta.value = window.Store.getKeyedNote(key);
    ta.addEventListener("input", function () { window.Store.setKeyedNote(key, ta.value); });
    container.appendChild(wrap);
  }

  /* Listening tab: each recording has the artist's significance, a player, and
     a notes box for what the student enjoys or dislikes about that version. */
  function renderListen(container, t) {
    var g = (t.guidance && t.guidance.listen) || t.listen || "";
    var note = g ? '<p class="panel-guide">' + esc(g) + "</p>" : "";
    if (!t.listening || !t.listening.length) { container.innerHTML = note + '<p class="panel-hint">No recordings yet.</p>'; return; }
    var tip =
      '<p class="loop-tip"><b>Transcribe with the A to B loop.</b> Under any recording, play it and tap <b>A</b> at the start of a phrase you want to learn, then <b>B</b> at the end. That short slice repeats over and over, so you can work the notes out by ear one lick at a time. Tap <b>Clear</b> to listen normally again.</p>';
    var items = t.listening.map(function (x) {
      var key = t.id + ":audio:" + x.file;
      return (
        '<li class="listen-item">' +
          '<span class="listen-label">' + esc(x.label) + "</span>" +
          (x.sig ? '<p class="listen-sig">' + esc(x.sig) + "</p>" : "") +
          '<audio class="listen-audio" controls preload="none" src="' + esc(x.file) + '"></audio>' +
          '<div class="listen-ab" data-ab></div>' +
          '<span class="listen-note-label">What do you enjoy or dislike about this version?</span>' +
          '<textarea class="note-area listen-note" rows="2" data-key="' + esc(key) + '"></textarea>' +
        "</li>"
      );
    }).join("");
    container.innerHTML = note + lessonHTML("listen", t) + tip + '<ul class="listen-list">' + items + "</ul>";
    /* Attach an A to B loop to each recording's player. */
    container.querySelectorAll(".listen-item").forEach(function (li, i) {
      var au = li.querySelector(".listen-audio");
      var slot = li.querySelector("[data-ab]");
      if (au && slot && window.ABLoop) slot.appendChild(window.ABLoop.attach(au));
      if (au) guardAudio(au, slot, (t.listening[i] || {}).link);
    });
    container.querySelectorAll("textarea[data-key]").forEach(function (ta) {
      ta.value = window.Store.getKeyedNote(ta.getAttribute("data-key"));
      ta.addEventListener("input", function () { window.Store.setKeyedNote(ta.getAttribute("data-key"), ta.value); });
    });
  }

  /* ---- Router ---- */
  function render() {
    var hash = window.location.hash || "#/";
    var m = hash.match(/^#\/tune\/(.+)$/);
    if (m) renderTune(decodeURIComponent(m[1]));
    else renderSetlist();
    window.scrollTo(0, 0);
  }

  nameButton.addEventListener("click", promptName);
  window.addEventListener("hashchange", render);

  refreshNameButton();
  render();
})();
