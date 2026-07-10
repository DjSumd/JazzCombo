/* Local storage. Everything lives on this one device, in this browser.
   Nothing is sent anywhere. There is no account and no server. */

window.Store = (function () {
  var KEY = "combo2.v1";

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function save(state) {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {
      /* Storage might be full or blocked. The app still runs for this session. */
    }
  }

  return {
    getName: function () {
      return load().name || "";
    },
    setName: function (name) {
      var s = load();
      s.name = (name || "").trim();
      save(s);
    },
    getInstrument: function () {
      return load().instrument || "";
    },
    setInstrument: function (instrument) {
      var s = load();
      s.instrument = instrument || "";
      save(s);
    },
    isWorked: function (tuneId) {
      var t = load().tunes || {};
      return !!(t[tuneId] && t[tuneId].worked);
    },
    setWorked: function (tuneId, worked) {
      var s = load();
      s.tunes = s.tunes || {};
      s.tunes[tuneId] = s.tunes[tuneId] || {};
      s.tunes[tuneId].worked = !!worked;
      save(s);
    },
    getNote: function (tuneId) {
      var t = load().tunes || {};
      return (t[tuneId] && t[tuneId].note) || "";
    },
    /* Free-text notes stored against any key (per-tab notes, per-recording notes). */
    getKeyedNote: function (key) {
      return (load().keyed || {})[key] || "";
    },
    setKeyedNote: function (key, value) {
      var s = load();
      s.keyed = s.keyed || {};
      s.keyed[key] = value || "";
      save(s);
    },
    /* Everything saved on this device, for the notes download. */
    dump: function () {
      return load();
    },
    setNote: function (tuneId, note) {
      var s = load();
      s.tunes = s.tunes || {};
      s.tunes[tuneId] = s.tunes[tuneId] || {};
      s.tunes[tuneId].note = note || "";
      save(s);
    }
  };
})();
