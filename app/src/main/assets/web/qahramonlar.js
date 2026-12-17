/* TilBil qahramonlari — yuzsiz (koʻz, burun, ogʻiz yoʻq), loydan yasalgandek 3D uslub */
(function () {
  var Q = {
    aziz:    { nishon: "book-open", nr: "#2F8F6A", nom: "Aziz", ar: "عَزِيز", rol: "Ustoz", tavsif: "Tajribali oʻqituvchi. Doʻppisini hech qachon unutmaydi va har bir savolga sabr bilan javob beradi.", teri: "#E8B48E", soch: "#2F241D", kiyim: "#2F8F6A", bosh: "doppi", soqol: "#2F241D", fon: "#DDF4EA" },
    sardor:  { nishon: "volleyball", nr: "#2F7DE1", nom: "Sardor", ar: "سَرْدَار", rol: "Talaba", tavsif: "Futbolni yaxshi koʻradigan quvnoq talaba. Doim shoshib yuradi, lekin darsga kechikmaydi.", teri: "#F0C3A1", soch: "#1C1C22", kiyim: "#2F7DE1", soch_t: "qisqa", hudi: true, fon: "#E1EEFD" },
    jasur:   { nishon: "laptop", nr: "#F2793A", nom: "Jasur", ar: "جَاسُور", rol: "Dasturchi", tavsif: "Koʻzoynakli, kitob va kompyuterni sevadigan yigit. Har narsani «nega?» deb soʻraydi.", teri: "#C68B66", soch: "#4A3020", kiyim: "#F2793A", soch_t: "jingalak", kozoynak: true, fon: "#FDEADF" },
    madina:  { nishon: "pencil", nr: "#7A4FD6", nom: "Madina", ar: "مَدِينَة", rol: "Talaba qiz", tavsif: "Tirishqoq talaba. Daftarida har bir yangi soʻz chiroyli xat bilan yozilgan.", teri: "#F0C3A1", romol: "#B57BEA", kiyim: "#7A4FD6", fon: "#F0E6FC" },
    zarina:  { nishon: "chef-hat", nr: "#C9306F", fartuk: true, nom: "Zarina", ar: "زَرِينَة", rol: "Oshpaz", tavsif: "Mehmondoʻst va xushchaqchaq. Uning palovini hamma maqtaydi.", teri: "#E8B48E", romol: "#EE6AA7", kiyim: "#C9306F", fon: "#FCE4EF" },
    nilufar: { nishon: "map-pin", nr: "#E08A0B", sumka: true, nom: "Nilufar", ar: "نِيلُوفَر", rol: "Sayyoh", tavsif: "Sayohatni sevadi. Xaritasiz ham yoʻlni topa oladi.", teri: "#D69C77", romol: "#F5B82E", kiyim: "#E08A0B", fon: "#FDF1DA" },
    shifokor:{ nishon: "stethoscope", nr: "#0B7285", nom: "Shifokor", ar: "الطَّبِيبُ", rol: "Shifokor", tavsif: "Oq xalatli mehribon doktor. Har doim «Sogʻliq — eng katta boylik» deydi.", teri: "#E8B48E", soch: "#8E8E8E", kiyim: "#F4F7F8", soch_t: "qisqa", soqol: "#8E8E8E", xalat: true, fon: "#E1F2F4" },
    sindarov:{ nom: "Sindarov", ar: "سِنْدَارُوف", rol: "Shaxmatchi", tavsif: "Yosh shaxmatchi. Har bir yurishni oldindan oʻylaydi, oʻyinda ham, hayotda ham.", teri: "#ECBD99", soch: "#151518", kiyim: "#20242B", soch_t: "taralgan", shaxmat: true, fon: "#ECEFF3" }
  };
  function och(hex, k) { // rangni ochish (k>0) yoki toʻqlashtirish (k<0)
    var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    function f(c) { return Math.max(0, Math.min(255, Math.round(k > 0 ? c + (255 - c) * k : c * (1 + k)))); }
    return "rgb(" + f(r) + "," + f(g) + "," + f(b) + ")";
  }
  function grad(id, rang) {
    return '<radialGradient id="' + id + '" cx="35%" cy="28%" r="80%"><stop offset="0" stop-color="' + och(rang, .35) + '"/><stop offset=".55" stop-color="' + rang + '"/><stop offset="1" stop-color="' + och(rang, -.28) + '"/></radialGradient>';
  }
  function qahramonSvg(k, fonsiz, nishonsiz) {
    var c = Q[k] || Q.aziz, id = "q" + k;
    var d = '<defs>' + grad(id + "t", c.teri) + grad(id + "k", c.kiyim) + (c.soch ? grad(id + "s", c.soch) : "") + (c.romol ? grad(id + "r", c.romol) : "") +
      '<radialGradient id="' + id + 'f" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="' + c.fon + '"/></radialGradient>' +
      (c.shaxmat ? '<pattern id="' + id + 'p" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="12" height="12" fill="#2A2F38"/><rect width="6" height="6" fill="#E9ECEF"/><rect x="6" y="6" width="6" height="6" fill="#E9ECEF"/></pattern>' : "") +
      '<clipPath id="' + id + 'c"><circle cx="50" cy="50" r="50"/></clipPath></defs>';
    var s = fonsiz ? "" : '<circle cx="50" cy="50" r="50" fill="url(#' + id + 'f)"/>';
    // gavda
    var tana = '<path d="M12 104 C12 78 28 68 50 68 C72 68 88 78 88 104Z" fill="url(#' + id + 'k)"/>';
    if (c.shaxmat) tana += '<path d="M12 104 C12 78 28 68 50 68 C72 68 88 78 88 104Z" fill="url(#' + id + 'p)" opacity=".9"/>' +
      '<path d="M38 70 Q50 80 62 70 L60 68 Q50 75 40 68Z" fill="#20242B"/>';
    if (c.xalat) tana += '<path d="M44 69 L50 92 L56 69" fill="none" stroke="#C9D3D8" stroke-width="2"/><path d="M40 70 L50 100 L60 70" fill="#4FA3B5" opacity=".9"/>' +
      '<path d="M36 72 C34 84 40 90 46 88" fill="none" stroke="#2D3A40" stroke-width="2.6" stroke-linecap="round"/><circle cx="46.5" cy="88" r="3" fill="#B8C4CA"/>';
    if (c.hudi) tana += '<path d="M33 71 Q50 86 67 71" fill="none" stroke="' + och(c.kiyim, -.25) + '" stroke-width="5" stroke-linecap="round"/>' +
      '<path d="M45 80 V93 M55 80 V93" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><circle cx="45" cy="94" r="2" fill="#fff"/><circle cx="55" cy="94" r="2" fill="#fff"/>';
    var boyin = '<path d="M43 58 H57 V71 Q50 76 43 71Z" fill="' + och(c.teri, -.15) + '"/>';
    var bosh = "", orqa = "";
    if (c.romol) {
      // roʻmol: yuz atrofini oʻrab, yelkagacha tushadi
      orqa = '<path d="M50 14 C30 14 24 32 25 48 C26 62 30 72 22 84 C36 90 64 90 78 84 C70 72 74 62 75 48 C76 32 70 14 50 14Z" fill="url(#' + id + 'r)"/>';
      bosh = '<ellipse cx="50" cy="45" rx="15" ry="18" fill="url(#' + id + 't)"/>' +
        '<path d="M33 40 C34 26 42 21 50 21 C58 21 66 26 67 40 C62 31 56 29 50 29 C44 29 38 31 33 40Z" fill="url(#' + id + 'r)"/>' +
        '<path d="M36 58 Q50 70 64 58 Q60 66 50 68 Q40 66 36 58Z" fill="' + och(c.romol, -.18) + '"/>';
    } else {
      var quloq = '<ellipse cx="32.5" cy="45" rx="4" ry="5.5" fill="' + och(c.teri, -.08) + '"/><ellipse cx="67.5" cy="45" rx="4" ry="5.5" fill="' + och(c.teri, -.08) + '"/>';
      bosh = quloq + '<ellipse cx="50" cy="43" rx="17" ry="20" fill="url(#' + id + 't)"/>';
      if (c.soqol) bosh += '<path d="M33.5 44 C34 58 41 65 50 65 C59 65 66 58 66.5 44 C64 52 60 55 50 55 C40 55 36 52 33.5 44Z" fill="url(#' + id + 's)"/>';
      if (c.bosh === "doppi") {
        bosh += '<path d="M33 31 C33 22 40 18 50 18 C60 18 67 22 67 31 Z" fill="#1E2328"/><path d="M33 31 H67 V34 H33Z" fill="#14181C"/>' +
          '<path d="M40 22 q2 3 0 6 M50 19.5 q2 3.5 0 7 M60 22 q-2 3 0 6" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
          '<path d="M33.5 34 Q35 38 34 42 M66.5 34 Q65 38 66 42" stroke="url(#' + id + 's)" stroke-width="3" fill="none"/>';
      } else if (c.soch_t === "jingalak") {
        var dd = [[36, 30], [42, 24], [50, 22], [58, 24], [64, 30], [33, 37], [67, 37], [46, 27], [54, 27]];
        bosh += dd.map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6.5" fill="url(#' + id + 's)"/>'; }).join("");
      } else if (c.soch_t === "taralgan") {
        bosh += '<path d="M32.5 42 C31 26 40 19 51 19 C62 19 69 26 67.5 40 C64 32 60 30 52 30 C46 30 40 26 38 31 C35 33 34 37 32.5 42Z" fill="url(#' + id + 's)"/>' +
          '<path d="M38 31 C44 24 56 23 63 29" stroke="' + och(c.soch, .25) + '" stroke-width="1.5" fill="none" opacity=".6"/>';
      } else {
        bosh += '<path d="M32.5 40 C32 27 40 21 50 21 C60 21 68 27 67.5 40 C65 33 62 31 56 31 C50 31 44 33 40 31 C36 33 34 36 32.5 40Z" fill="url(#' + id + 's)"/>';
      }
      if (c.kozoynak) bosh += '<g fill="rgba(255,255,255,.35)" stroke="#2B2B30" stroke-width="2"><rect x="36" y="38" width="12" height="9" rx="4"/><rect x="52" y="38" width="12" height="9" rx="4"/></g><path d="M48 42 H52" stroke="#2B2B30" stroke-width="2"/>';
    }
    if (c.fartuk) tana += '<path d="M38 74 H62 L64 104 H36Z" fill="#FFF7F0"/><path d="M38 74 Q50 70 62 74" stroke="#F3D9C8" stroke-width="2" fill="none"/>';
    if (c.sumka) tana += '<path d="M33 72 C31 84 32 94 34 104 M67 72 C69 84 68 94 66 104" stroke="#7A4A14" stroke-width="4" fill="none" stroke-linecap="round"/>';
    var ic = !nishonsiz && c.nishon && window.IKON && window.IKON[c.nishon];
    var nishon = ic ? '<g transform="translate(70 70)"><circle r="12" fill="' + c.nr + '" stroke="#fff" stroke-width="2"/><g transform="translate(-7.5 -7.5) scale(.625)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">' + ic + '</g></g>' :
      !nishonsiz && c.shaxmat ? '<g transform="translate(70 70)"><circle r="12" fill="#FFC800" stroke="#fff" stroke-width="2"/>' +
      '<path d="M-5 7 H5 V5 H3 V-1 H5 V-6 H3 V-4 H1 V-6 H-1 V-4 H-3 V-6 H-5 V-1 H-3 V5 H-5Z" fill="#20242B"/></g>' : "";
    return '<svg viewBox="0 0 100 100" class="qahramon-svg" aria-hidden="true">' + d + s + '<g clip-path="url(#' + id + 'c)">' + orqa + tana + boyin + bosh + '</g>' + nishon + '</svg>';
  }
  window.TILBIL_QAHRAMON = Q;
  window.qahramonSvg = qahramonSvg;
})();
