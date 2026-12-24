/* «@kalit» koʻrinishidagi matnlarni tanlangan ona tiliga almashtiradi (tools/kurs/ilova.py) */
(function () {
  var A = window.TILBIL_TK || {}, B = window.TILBIL_TU || {}, yoq = window.TILBIL_YOQ = [];
  function bir(k) { var v = A[k] != null ? A[k] : B[k]; if (v == null) { yoq.push(k); return k; } return v; }
  function hal(o) {
    for (var k in o) {
      var v = o[k];
      if (typeof v === "string") { if (v.charAt(0) === "@" && v.length > 1) o[k] = v.slice(1).split(/\+(?=[a-z\d]+_)/).map(bir).join(" "); }
      else if (v && typeof v === "object") hal(v);
    }
  }
  hal(window.TILBIL_DATA); hal(window.TILBIL_SUHBAT); hal(window.TILBIL_QOLLANMA);
})();
