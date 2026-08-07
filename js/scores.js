/* Loads a wrapped MusicXML score on demand and renders it as notation
   using OpenSheetMusicDisplay. No fetch is used, so this works from a
   double-clicked file as well as when served. */

window.Scores = (function () {
  var loading = {}; /* path -> array of pending callbacks, to avoid double loads */
  var SCORE_V = "13"; /* bump when score files are regenerated, to bust caches */

  function scorePath(tuneId, scoreId) {
    return "js/scores/" + tuneId + "/" + scoreId + ".js";
  }

  function cached(tuneId, scoreId) {
    return window.SCORES && window.SCORES[tuneId] && window.SCORES[tuneId][scoreId];
  }

  /* Calls done(error, xmlString). */
  function load(tuneId, scoreId, done) {
    var hit = cached(tuneId, scoreId);
    if (hit) { done(null, hit); return; }

    var path = scorePath(tuneId, scoreId);
    if (loading[path]) { loading[path].push(done); return; }
    loading[path] = [done];

    var script = document.createElement("script");
    script.src = path + "?v=" + SCORE_V;
    script.onload = function () {
      var xml = cached(tuneId, scoreId);
      var cbs = loading[path]; delete loading[path];
      cbs.forEach(function (cb) {
        xml ? cb(null, xml) : cb(new Error("Score loaded but was empty."));
      });
    };
    script.onerror = function () {
      var cbs = loading[path]; delete loading[path];
      cbs.forEach(function (cb) { cb(new Error("Could not load that score.")); });
    };
    document.head.appendChild(script);
  }

  /* Engrave at one of these widths so the file's 4-bars-per-system layout
     holds, then scale the finished SVG down to fit narrower panels (phones).
     Sparse sheets fit 4 bars at 760; dense solos and the fullest piano voicings
     need the wider fallbacks. The widest is a last resort so 4 bars still hold. */
  var WIDTHS = [760, 1500, 2200];

  /* The tune kit ships the pickup verdict with each score (SCORES_META),
     derived from the break layout baked into the file itself. Trust it when
     present: re-deriving it here from the XML disagreed with the baked
     layout for some files, which made the 4-bar check unwinnable and the
     score render at the widest last-resort width (tiny on phones). */
  function shippedAnac(tuneId, scoreId) {
    var m = window.SCORES_META && window.SCORES_META[tuneId] &&
            window.SCORES_META[tuneId][scoreId];
    return (m && typeof m.anac === "boolean") ? m.anac : null;
  }

  /* Fallback for scores without a shipped verdict: true if the first
     measure is a pickup (anacrusis), so its system has 5 bars, not 4. */
  function hasAnacrusis(xml) {
    try {
      var doc = new DOMParser().parseFromString(xml, "application/xml");
      var part = doc.querySelector("part");
      var m1 = part && part.querySelector("measure");
      var divEl = doc.querySelector("divisions");
      var beatsEl = doc.querySelector("beats");
      var btEl = doc.querySelector("beat-type");
      if (!m1 || !divEl || !beatsEl || !btEl) return false;
      var div = parseInt(divEl.textContent, 10);
      var beats = parseInt(beatsEl.textContent, 10);
      var bt = parseInt(btEl.textContent, 10);
      if (!div || !beats || !bt) return false;
      var full = div * beats * 4 / bt;
      var notes = m1.getElementsByTagName("note");
      /* A pickup is sometimes written as a full first bar that starts with a
         hidden rest (e.g. a beat-4 anacrusis). Treat that as an anacrusis too. */
      if (notes.length && notes[0].getElementsByTagName("rest").length &&
          notes[0].getAttribute("print-object") === "no") {
        return true;
      }
      /* Or as a full first bar of leading rests (at least a beat) followed
         only by pickup notes. */
      var sum = 0, lead = 0, sawNote = false, restAfterNote = false;
      for (var i = 0; i < notes.length; i++) {
        if (notes[i].getElementsByTagName("chord").length) continue; /* stacked note, no time */
        var d = notes[i].getElementsByTagName("duration")[0];
        var q = d ? (parseInt(d.textContent, 10) || 0) : 0;
        sum += q;
        if (notes[i].getElementsByTagName("rest").length) {
          if (sawNote) restAfterNote = true; else lead += q;
        } else {
          sawNote = true;
        }
      }
      if (sawNote && !restAfterNote && lead >= div) return true;
      return sum > 0 && sum < full - 1;
    } catch (e) { return false; }
  }

  /* Every system except the last should hold 4 bars (5 on the first if there
     is an anacrusis). If not, the engraving was too narrow and bars wrapped.
     One graphical measure spans all staves, so this counts bars directly. */
  function isFourBar(counts, anac) {
    if (!counts.length) return false;
    var start = 0;
    if (anac) { if (counts[0] !== 5) return false; start = 1; }
    for (var i = start; i < counts.length - 1; i++) {
      if (counts[i] !== 4) return false;
    }
    return true;
  }

  function makeResponsive(canvas) {
    var svgs = canvas.querySelectorAll("svg");
    for (var i = 0; i < svgs.length; i++) {
      var svg = svgs[i];
      var w = parseFloat(svg.getAttribute("width")) || WIDTHS[WIDTHS.length - 1];
      var h = parseFloat(svg.getAttribute("height")) || 0;
      if (!svg.getAttribute("viewBox")) svg.setAttribute("viewBox", "0 0 " + w + " " + h);
      svg.setAttribute("preserveAspectRatio", "xMinYMin meet");
      svg.removeAttribute("height");
      svg.style.width = "100%";
      svg.style.height = "auto";
      svg.style.maxWidth = w + "px";
    }
    canvas.style.width = "";
  }

  function escText(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  /* Zoom (for dense scores that scale down small) and print controls,
     added above every rendered score. */
  function addControls(container, canvas, meta) {
    var svg = canvas.querySelector("svg");
    if (!svg) return;
    var natW = parseFloat(svg.style.maxWidth) || 0;
    var bar = document.createElement("div");
    bar.className = "score-actions";
    var zoomed = false;

    if (natW > container.clientWidth + 80) {
      var zb = document.createElement("button");
      zb.type = "button"; zb.className = "score-act"; zb.textContent = "Zoom in";
      zb.addEventListener("click", function () {
        zoomed = !zoomed;
        svg.style.width = zoomed ? natW + "px" : "100%";
        zb.textContent = zoomed ? "Fit to screen" : "Zoom in";
      });
      bar.appendChild(zb);
    }

    var pb = document.createElement("button");
    pb.type = "button"; pb.className = "score-act"; pb.textContent = "Print";
    pb.addEventListener("click", function () {
      var w = window.open("", "_blank");
      if (!w) return;
      var heading = escText((meta && meta.title) || "") +
        ((meta && meta.label) ? " - " + escText(meta.label) : "");
      w.document.write(
        "<html><head><title>" + heading + "</title>" +
        "<style>body{font-family:Georgia,serif;margin:20px}h3{font-weight:normal;margin:0 0 12px}svg{width:100%;height:auto}</style>" +
        "</head><body><h3>" + heading + "</h3>" + svg.outerHTML + "</body></html>");
      w.document.close();
      w.focus();
      setTimeout(function () { w.print(); }, 300);
    });
    bar.appendChild(pb);

    container.insertBefore(bar, canvas);
  }

  /* Finished renders, kept so switching tabs and chips is instant. */
  var renderedCache = {};

  /* Loads then renders into container. Returns nothing; uses callbacks for state. */
  function show(tuneId, scoreId, container, onState, meta) {
    onState && onState("loading");
    container.innerHTML = "";

    var cacheKey = tuneId + "/" + scoreId;
    if (renderedCache[cacheKey]) {
      var cachedCanvas = document.createElement("div");
      cachedCanvas.innerHTML = renderedCache[cacheKey];
      container.appendChild(cachedCanvas);
      addControls(container, cachedCanvas, meta);
      onState && onState("ready");
      return;
    }

    load(tuneId, scoreId, function (err, xml) {
      if (err) { onState && onState("error", err.message); return; }

      var sa = shippedAnac(tuneId, scoreId);
      var anac = (sa === null) ? hasAnacrusis(xml) : sa;
      var canvas = document.createElement("div");
      container.appendChild(canvas);

      /* Try the narrow width first; widen only if bars wrapped below 4. */
      function attempt(i) {
        canvas.innerHTML = "";
        canvas.style.width = WIDTHS[i] + "px";
        var osmd = new opensheetmusicdisplay.OpenSheetMusicDisplay(canvas, {
          autoResize: false,
          backend: "svg",
          drawTitle: false,
          drawPartNames: false,
          drawComposer: false,
          drawLyricist: false,
          drawMeasureNumbers: false,
          /* Honour the file's system breaks (4 bars, 5 with anacrusis). */
          newSystemFromXML: true,
          newPageFromXML: false
        });
        osmd.load(xml).then(function () {
          osmd.render();
          var counts = [];
          try {
            counts = osmd.GraphicSheet.MusicPages[0].MusicSystems.map(function (s) {
              return s.GraphicalMeasures.length;
            });
          } catch (e) { /* leave counts empty */ }
          if (isFourBar(counts, anac) || i >= WIDTHS.length - 1) {
            makeResponsive(canvas);
            renderedCache[cacheKey] = canvas.innerHTML;
            addControls(container, canvas, meta);
            onState && onState("ready");
          } else {
            attempt(i + 1);
          }
        }).catch(function (e) {
          onState && onState("error", "That score could not be drawn.");
          /* eslint-disable no-console */
          if (window.console) console.error(e);
        });
      }
      attempt(0);
    });
  }

  return { load: load, show: show };
})();
