/* Fills the two side strips with the jazz photos, split across the sides and
   repeated so they fill tall screens. Decoration only; shows on wide screens. */

(function () {
  var COUNT = 15; /* assets/images/jazz-01.jpg .. jazz-15.jpg */
  var left = document.getElementById("decor-left");
  var right = document.getElementById("decor-right");
  if (!left || !right) return;

  var imgs = [];
  for (var i = 1; i <= COUNT; i++) {
    imgs.push("jazz-" + (i < 10 ? "0" : "") + i + ".jpg");
  }

  function tag(src) { return '<img src="assets/images/' + src + '" alt="" loading="lazy">'; }
  function fill(el, list) {
    var html = "";
    for (var r = 0; r < 2; r++) {            /* repeat to fill height */
      for (var j = 0; j < list.length; j++) html += tag(list[j]);
    }
    el.innerHTML = html;
  }

  var l = [], rt = [];
  for (var k = 0; k < imgs.length; k++) { (k % 2 ? rt : l).push(imgs[k]); }
  fill(left, l);
  fill(right, rt);
})();
