/* Reusable A to B section loop + speed control for any <audio> element.
   Build a control row with ABLoop.attach(audioEl) and drop the returned
   element next to the player. Lets a student loop a few seconds of a
   recording and slow it down (pitch preserved) to transcribe a lick by ear.
   Each attached instance keeps its own A and B points and speed. */

window.ABLoop = (function () {
  var SPEEDS = [0.5, 0.75, 0.9, 1];

  function fmt(t) {
    if (!isFinite(t)) return "0:00";
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ":" + (s < 10 ? "0" : "") + s;
  }

  function attach(audio) {
    var a = null, b = null, rate = 1;

    try { audio.preservesPitch = true; audio.webkitPreservesPitch = true; } catch (e) {}

    var wrap = document.createElement("div");
    wrap.className = "abloop";
    wrap.innerHTML =
      '<span class="abloop-tag">Loop</span>' +
      '<button type="button" class="bk-mini ab-a">Set A</button>' +
      '<button type="button" class="bk-mini ab-b">Set B</button>' +
      '<button type="button" class="bk-mini bk-mini-ghost ab-clear">Clear</button>' +
      '<span class="bk-ab-readout ab-readout">off</span>' +
      '<span class="abloop-tag">Speed</span>' +
      SPEEDS.map(function (s) {
        return '<button type="button" class="bk-mini ab-sp' + (s === 1 ? " is-active" : "") +
               '" data-sp="' + s + '">' + Math.round(s * 100) + '%</button>';
      }).join("");

    wrap.querySelectorAll(".ab-sp").forEach(function (btn) {
      btn.addEventListener("click", function () {
        rate = parseFloat(btn.getAttribute("data-sp"));
        audio.playbackRate = rate;
        wrap.querySelectorAll(".ab-sp").forEach(function (x) { x.classList.remove("is-active"); });
        btn.classList.add("is-active");
      });
    });
    audio.addEventListener("play", function () { audio.playbackRate = rate; });

    var rd = wrap.querySelector(".ab-readout");
    function render() {
      var on = a != null && b != null && b > a;
      var parts = [];
      if (a != null) parts.push("A " + fmt(a));
      if (b != null) parts.push("B " + fmt(b));
      rd.textContent = parts.length ? parts.join("  to  ") : "off";
      rd.classList.toggle("is-active", on);
    }

    wrap.querySelector(".ab-a").addEventListener("click", function () {
      a = audio.currentTime || 0;
      if (b != null && b <= a) b = null; /* B must come after A */
      render();
    });
    wrap.querySelector(".ab-b").addEventListener("click", function () {
      var t = audio.currentTime || 0;
      if (a != null && t < a) { b = a; a = t; } /* tapped out of order: swap */
      else b = t;
      render();
    });
    wrap.querySelector(".ab-clear").addEventListener("click", function () {
      a = b = null;
      render();
    });

    function check() {
      if (a != null && b != null && b > a && audio.currentTime >= b) {
        audio.currentTime = a;
      }
    }
    audio.addEventListener("timeupdate", check);

    /* timeupdate only fires a few times a second, which overshoots the loop
       point audibly. While playing, check on a fine timer as well. */
    var tick = null;
    audio.addEventListener("play", function () {
      if (!tick) tick = setInterval(check, 40);
    });
    function stopTick() { if (tick) { clearInterval(tick); tick = null; } }
    audio.addEventListener("pause", stopTick);
    audio.addEventListener("ended", stopTick);

    render();
    return wrap;
  }

  return { attach: attach };
})();
