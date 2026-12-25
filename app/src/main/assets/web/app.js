(function () {
  "use strict";

  var KURS = window.TILBIL_KURS || "ar";   // oʻrganilayotgan til
  var EN = KURS !== "ar";                  // arabchadan boshqa hamma kurs (umumiy motor)
  var RTL = KURS === "ar" || KURS === "fa";
  var JIM = EN && KURS !== "en";           // hali ovozi yoʻq kurs
  var AUDIO = !EN ? "audio/" : KURS === "en" ? "en/audio/" : "kurs/" + KURS + "/audio/";
  var D = window.TILBIL_DATA;
  var ITEM = {};
  D.items.forEach(function (it) { ITEM[it.id] = it; });
  // Ovozi bormi? (arabcha: hammasi; boshqa kurslarda «o» belgisi bor bandlar)
  function ovBor(id) { return !EN || !!(ITEM[id] && ITEM[id].o); }
  // Boʻsh joysiz yoziladigan tillar (xitoy, yapon): gap -> tayyor soʻzlar
  var SOZ_MAP = {};
  D.items.forEach(function (it) { if (it.soz) SOZ_MAP[it.ar] = it.soz; });
  ((window.TILBIL_SUHBAT || {}).mavzular || []).forEach(function (m) { m.suhbatlar.forEach(function (s) { s.qatorlar.forEach(function (q) { if (q.soz) SOZ_MAP[q.ar] = q.soz; }); }); });

  var MAX_YURAK = 5;
  var YURAK_DAQIQA = 30;           // har 30 daqiqada 1 yurak tiklanadi
  function kalitNomi(k) { return k === "ar" ? "tilbil_v1" : "tilbil_" + k + "_v1"; }
  var KALIT = kalitNomi(KURS);
  // Kurslar oʻrtasida umumiy sozlamalar (til, mavzu, ovoz va h.k.)
  var UMUMIY = ["til", "alifbo", "ovoz", "qora", "rang", "effekt", "titroq", "yumshoq", "eslatma", "eslatmaVaqt", "eslatmaSorildi", "maqsad",
    "xp", "seriya", "oxirgiKun", "xpKun", "elmas", "muzlatgich", "muzKunlar", "yurak", "yurakVaqt", "tatil", "rozet", "avatar"]; // seriya, XP, olmos — hamma kurslar uchun bitta
  var ONA2 = window.TILBIL_ONA2 || {}; // qoʻshimcha ona tillari (kurs/nomlar.js)
  function kursgaOt(k, til) {
    try {
      var bu = JSON.parse(localStorage.getItem(KALIT) || "{}"), kal = kalitNomi(k);
      var u = JSON.parse(localStorage.getItem(kal) || "null") || {};
      UMUMIY.forEach(function (x) { if (bu[x] != null) u[x] = bu[x]; });
      if (til) u.til = til;
      localStorage.setItem(kal, JSON.stringify(u));
      localStorage.setItem("tilbil_kurs", k);
    } catch (e) {}
    location.reload();
  }

  // ---------- Holat ----------
  var S = yukla();
  if (EN && window.TILBIL_TIL) S.til = window.TILBIL_TIL;
  function yangiHolat() {
    return { kirgan: false, anaTil: "uz", oTil: "ar", alifbo: "lotin", ovoz: true,
      xp: 0, seriya: 0, oxirgiKun: "", yurak: MAX_YURAK, yurakVaqt: Date.now(),
      tugagan: {}, organilgan: {}, darsSoni: 0, qora: false, rang: "yashil",
      maqsad: 20, xpKun: {}, effekt: true, titroq: true, yumshoq: false,
      elmas: 20, muzlatgich: 0, rozet: {}, vazifa: null, muzKunlar: [] };
  }
  function yukla() {
    var h = yangiHolat();
    try {
      var s = JSON.parse(localStorage.getItem(KALIT) || "null");
      if (s) for (var k in s) h[k] = s[k];
    } catch (e) {}
    return h;
  }
  function saqla() {
    try { localStorage.setItem(KALIT, JSON.stringify(S)); } catch (e) {}
    try { // eslatma va bosh ekran vidjeti uchun qisqa holat
      if (window.Android && Android.holat) Android.holat(JSON.stringify({ seriya: (S.oxirgiKun === bugun() || S.oxirgiKun === kecha()) ? S.seriya : 0,
        oxirgiKun: S.oxirgiKun, xp: (S.xpKun || {})[bugun()] || 0, maqsad: S.maqsad || 20, tatil: !!(S.tatil && S.tatil.oxiri), til: ["kk", "ky", "tg"].indexOf(S.til) >= 0 ? "ru" : ONA2[S.til] ? "en" : S.til || "uz" }));
    } catch (e) {}
  }

  function bugun(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
  }
  function kecha() { var d = new Date(); d.setDate(d.getDate() - 1); return bugun(d); }
  function bugungiXp() { return (S.xpKun || {})[bugun()] || 0; }
  function xpQosh(n) {
    var oldin = bugungiXp();
    S.xp += n; S.xpKun = S.xpKun || {}; S.xpKun[bugun()] = oldin + n; hisob("xp", n);
    var kunlar = Object.keys(S.xpKun).sort(function (x, y) { return sanaOb(x) - sanaOb(y); }); while (kunlar.length > 90) delete S.xpKun[kunlar.shift()];
    return oldin < S.maqsad && oldin + n >= S.maqsad; // maqsad hozir bajarildimi
  }
  function maqsadHalqa(kichik) {
    var r = 15, c = 2 * Math.PI * r, f = Math.min(1, bugungiXp() / (S.maqsad || 20));
    return '<svg class="halqa' + (kichik ? " kichik" : "") + '" viewBox="0 0 36 36"><circle cx="18" cy="18" r="' + r + '" class="iz"/>' +
      '<circle cx="18" cy="18" r="' + r + '" class="tola" stroke-dasharray="' + (c * f).toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
  }
  function joriySeriya() {
    return (S.oxirgiKun === bugun() || S.oxirgiKun === kecha()) ? S.seriya : 0;
  }
  function yurakTikla() {
    if (S.yurak >= MAX_YURAK) { S.yurakVaqt = Date.now(); return; }
    var oraliq = YURAK_DAQIQA * 60000;
    var n = Math.floor((Date.now() - S.yurakVaqt) / oraliq);
    if (n > 0) {
      S.yurak = Math.min(MAX_YURAK, S.yurak + n);
      S.yurakVaqt += n * oraliq;
      if (S.yurak >= MAX_YURAK) S.yurakVaqt = Date.now();
      saqla();
    }
  }
  function keyingiYurakDaqiqa() {
    return Math.max(1, Math.ceil((S.yurakVaqt + YURAK_DAQIQA * 60000 - Date.now()) / 60000));
  }

  // ---------- Lotin -> Kirill ----------
  var KIR1 = { a: "а", b: "б", d: "д", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м",
    n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з",
    "ʼ": "ъ", "’": "ъ" };
  var KIR2 = { "oʻ": "ў", "o'": "ў", "o‘": "ў", "gʻ": "ғ", "g'": "ғ", "g‘": "ғ",
    sh: "ш", ch: "ч", yo: "ё", yu: "ю", ya: "я", ye: "е" };
  function kirill(s) {
    var out = "", i = 0, oldingi = " ";
    while (i < s.length) {
      var c2 = s.substr(i, 2), l2 = c2.toLowerCase(), c = s[i], l = c.toLowerCase(), r = null, n = 1;
      if (KIR2[l2]) { r = KIR2[l2]; n = 2; }
      else if (l === "e") { r = /[a-zʻʼ'‘’]/i.test(oldingi) ? "е" : "э"; }
      else if (KIR1[l]) { r = KIR1[l]; }
      if (r === null) { out += c; }
      else {
        var katta = c !== l;
        if (katta) {
          var keyin = s[i + n] || "";
          var hammasiKatta = keyin && keyin !== keyin.toLowerCase();
          r = hammasiKatta ? r.toUpperCase() : r.charAt(0).toUpperCase() + r.slice(1);
        }
        out += r;
      }
      oldingi = s[i + n - 1];
      i += n;
    }
    return out;
  }
  // Interfeys tili: uz (lotin/kirill), en, ru. Tarjimalar tarjima.js da (kalit — oʻzbekcha matn)
  var TR = window.TILBIL_TARJIMA || {};
  var EN_MATN = {
    "Suhbatni tinglang, soʻng mashqni 60% dan yuqori bajaring — keyingi dars ochiladi.": JIM ? "Suhbatni oʻqing, soʻng mashqni 60% dan yuqori bajaring — keyingi dars ochiladi." : "Suhbatni tinglang, soʻng mashqni 60% dan yuqori bajaring — keyingi dars ochiladi.",
    "Tinglang, qarang va takrorlang. Har bir gapni bosib eshiting.": JIM ? "Oʻqing va mashq qiling. Soʻzni bossangiz, tarjimasi chiqadi." : "Tinglang, qarang va takrorlang. Har bir gapni bosib eshiting.",
    "Arab tilida qanday boʻladi?": "Bu qanday aytiladi?", "Arab tiliga tarjima qiling": "Gapni tuzing",
    "TilBil ilovasida arab tilini oʻrganyapman!": "TilBil ilovasida til oʻrganyapman!", "TilBil'da arab tili darsini tugatdim!": "TilBil'da darsni tugatdim!",
    "Navbat sizda: shu maʼnoni arabcha ayting": "Navbat sizda: shu maʼnoni oʻzingiz ayting" };
  function t(s) {
    if (EN && EN_MATN[s]) s = EN_MATN[s];
    if (S.til && S.til !== "uz") {
      var l = TR[S.til], z = S.til === "kk" || S.til === "ky" || S.til === "tg" ? TR.ru : ONA2[S.til] ? TR.en : null; if (!(l || z) || s == null) return s; l = l || {};
      if (l[s] != null) return l[s];
      var q = String(s), tr = q.trim();
      if (tr !== q && l[tr] != null) return q.replace(tr, l[tr]);
      if (z) { if (z[s] != null) return z[s]; if (tr !== q && z[tr] != null) return q.replace(tr, z[tr]); } // hali tarjima qilinmagan yozuv — ruscha
      return s;
    }
    return S.alifbo === "kirill" ? kirill(s) : s;
  }
  // Arabcha soʻz oʻqilishi (transliteratsiya): ruslar uchun kirillcha
  var TART = { en: { dars: "Lesson", suhbat: "Dialogue", "boʻlim": "Section", daraja: "Level" }, ru: { dars: "Урок", suhbat: "Диалог", "boʻlim": "Раздел", daraja: "Уровень" },
    tr: { dars: "Ders", suhbat: "Diyalog", "boʻlim": "Bölüm", daraja: "Seviye" },
    kk: { dars: "сабақ", suhbat: "диалог", "boʻlim": "бөлім", daraja: "деңгей" }, ky: { dars: "сабак", suhbat: "диалог", "boʻlim": "бөлүм", daraja: "деңгээл" }, tg: { dars: "Дарси", suhbat: "Муколамаи", "boʻlim": "Боби", daraja: "Сатҳи" } };
  function tart(n, s) { if (ONA2[S.til]) return ONA2[S.til].tart[["dars", "suhbat", "boʻlim", "daraja"].indexOf(s)].replace("{n}", n); if (S.til === "tr") return n + ". " + TART.tr[s]; if (S.til === "en" || S.til === "ru" || S.til === "tg") return TART[S.til][s] + " " + n; if (TART[S.til]) return n + "-" + TART[S.til][s]; return n + "-" + t(s); }
  function oqT(s) {
    if (EN) return s || "";
    if (S.til === "ru") return rusOq(s || "");
    if (S.til === "tr") return turkOq(s || "");
    if (S.til === "en") return s || "";
    if (S.til === "kk" || S.til === "ky" || S.til === "tg") return ortaOq(s || "", S.til);
    if (ONA2[S.til]) return lotinOq(s || "", S.til);
    return t(s || "");
  }
  // Yevropa tillari uchun arabcha oʻqilishi: gʻ, x, sh, j ni oʻsha til odatiga moslash
  function lotinOq(s, til) {
    var H = { es: { "gʻ": "gh", x: "j", j: "dj" }, pt: { "gʻ": "gh", sh: "ch", x: "kh", j: "dj", v: "w" }, fr: { "gʻ": "gh", sh: "ch", x: "kh", j: "dj", u: "ou", v: "w" }, de: { "gʻ": "gh", sh: "sch", x: "ch", j: "dsch", y: "j", v: "w" },
      pl: { "gʻ": "gh", sh: "sz", x: "ch", j: "dż", y: "j", v: "ł", w: "ł" } }[til] || { "gʻ": "gh", x: "kh", v: "w" };
    return String(s).replace(/gʻ|sh|[a-z]/gi, function (c) { var y = H[c.toLowerCase()]; return y == null ? c : c.charAt(0) === c.charAt(0).toLowerCase() ? y : y.charAt(0).toUpperCase() + y.slice(1); }).replace(/ououu?/g, "ouu");
  }
  // oʻqilishi turkcha harflar bilan: sh→ş, j→c, gʻ→ğ, x→ḫ, q→ḳ
  function turkOq(s) {
    return String(s).replace(/sh/g, "ş").replace(/Sh/g, "Ş").replace(/gʻ/g, "ğ").replace(/Gʻ/g, "Ğ").replace(/j/g, "c").replace(/J/g, "C")
      .replace(/x/g, "ḫ").replace(/X/g, "Ḫ").replace(/q/g, "ḳ").replace(/Q/g, "Ḳ");
  }
  // qozoq, qirgʻiz, tojik harflari bilan
  function ortaOq(s, til) {
    var H = { kk: { "gʻ": "ғ", q: "қ", h: "һ", j: "ж" }, ky: { "gʻ": "г", q: "к", h: "h", j: "ж" }, tg: { "gʻ": "ғ", q: "қ", h: "ҳ", j: "ҷ" } }[til];
    s = String(s).replace(/sh/g, "ш").replace(/Sh/g, "Ш");
    for (var k in H) s = s.split(k).join(H[k]).split(k.charAt(0).toUpperCase() + k.slice(1)).join(H[k].toUpperCase());
    return rusOq(s).replace(/h/g, "h");
  }
  function rusOq(s) {
    s = String(s).replace(/(^|[\s-])al-/g, "$1аль-").replace(/gʻ/g, "г").replace(/sh/g, "ш").replace(/ya/g, "я").replace(/yu/g, "ю").replace(/yaa/g, "яа");
    var M = { a: "а", b: "б", d: "д", e: "э", f: "ф", g: "г", h: "х", i: "и", j: "дж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "к", r: "р", s: "с", t: "т", u: "у", v: "в", w: "в", x: "х", y: "й", z: "з", "ʼ": "ʼ" };
    return s.replace(/[A-Za-z]/g, function (c) { var k = M[c.toLowerCase()]; if (!k) return c; return c === c.toUpperCase() ? k.toUpperCase() : k; });
  }

  // ---------- Yordamchilar ----------
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function aralash(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var x = a[i]; a[i] = a[j]; a[j] = x; } return a; }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  var app = document.getElementById("app");
  var modalRoot = document.getElementById("modal-root");

  // ---------- Ovoz ----------
  var audio = null;
  function oyna(id, sekin) {
    if (!S.ovoz || !ovBor(id)) return;
    if (EN) id = ITEM[id].o;
    try {
      if (audio) audio.pause();
      var vt = S.ovozTanlov && S.ovozTanlov[id], VR = window.TILBIL_VARIANT || {};
      if (vt && !(VR[id] && VR[id].indexOf(vt) >= 0)) vt = null;
      audio = new Audio(vt ? AUDIO + "v/" + id + "." + vt + ".mp3" : AUDIO + id + ".mp3");
      if (sekin) { audio.playbackRate = 0.7; audio.preservesPitch = true; }
      audio.play().catch(function () {});
    } catch (e) {}
  }
  function sekinQosh(id) {
    var k = $("#k"); if (!k || $("#ks")) return;
    var b = el('<button class="sekin-tugma" id="ks" aria-label="Sekin">' + ik("gauge") + '<span>0.7×</span></button>');
    k.insertAdjacentElement("afterend", b);
    b.onclick = function () { oyna(id, true); };
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#maqsad-b")) maqsadOyna(); });
  function titrat(naqsh) { if (S.titroq && navigator.vibrate) try { navigator.vibrate(naqsh); } catch (e) {} }
  // Effekt tovushlari: fayl emas, WebAudio bilan yaratiladi
  function nota(f, boshi, davom, tur, baland) {
    var o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + boshi;
    o.type = tur || "sine"; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(baland || 0.18, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + davom);
    o.connect(g); g.connect(actx.destination); o.start(t0); o.stop(t0 + davom + 0.02);
  }
  function effekt(nom) {
    if (!S.effekt) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (nom === "togri") { nota(784, 0, 0.16); nota(1175, 0.09, 0.28); }
      else if (nom === "xato") { nota(196, 0, 0.22, "triangle", 0.22); nota(165, 0.1, 0.28, "triangle", 0.2); }
      else if (nom === "kombo") { [784, 988, 1175, 1568].forEach(function (f, i) { nota(f, i * 0.07, 0.2, "sine", 0.14); }); }
      else if (nom === "yakun") { [523, 659, 784, 1047].forEach(function (f, i) { nota(f, i * 0.12, 0.35, "sine", 0.16); }); nota(1319, 0.5, 0.6, "sine", 0.12); }
      else if (nom === "maqsad") { [659, 784, 988, 1319, 1568].forEach(function (f, i) { nota(f, i * 0.1, 0.4, "sine", 0.14); }); }
    } catch (e) {}
  }
  var actx = null;
  function signal(togri) {
    effekt(togri ? "togri" : "xato");
    titrat(togri ? 25 : [60, 50, 60]);
  }


  // ---------- Dars tartibi ----------
  var DARSLAR = []; // tekis ro'yxat: {u, d, kalit}
  D.units.forEach(function (u, ui) {
    u.darslar.forEach(function (_, di) { DARSLAR.push({ u: ui, d: di, kalit: u.id + "-" + di }); });
  });
  // Eski foydalanuvchilar: alifbo boʻlimlari qoʻshilishidan oldin boshlagan boʻlsa, alifbo oʻtilgan hisoblanadi
  if (S.kirgan && S.boshDaraja == null && Object.keys(S.tugagan).length) {
    S.boshDaraja = 1;
    DARSLAR.forEach(function (x) { if (String(D.units[x.u].id).charAt(0) === "h") S.tugagan[x.kalit] = true; });
    saqla();
  }
  function bolimNomi(ui) {
    var u = D.units[ui];
    if (String(u.id).charAt(0) === "h") return t("Alifbo");
    if (String(u.id).charAt(0) === "r") return t("Boshlangʻich");
    if (/^y\d/.test(String(u.id))) return t("Yozuv va talaffuz");
    var n = 0; for (var k = 0; k <= ui; k++) if (!/^[hry]/.test(String(D.units[k].id))) n++;
    return tart(n, "boʻlim");
  }
  function cefrBelgi(c) { return c ? '<span class="cefr" data-c="' + c + '">' + c + '</span>' : ""; }
  function cefrUlash(root) {
    $$(".cefr", root).forEach(function (b) {
      b.onclick = function (e) {
        e.stopPropagation();
        var c = b.getAttribute("data-c");
        xabar("target", t("Daraja: ") + c, t((D.cefr || {})[c] || "") + "<br><br><small>" + t("Daraja Yevropa tillar standarti (CEFR) boʻyicha: A1–A2 boshlangʻich, B1–B2 oʻrta.") + "</small>");
      };
    });
  }
  function joriyIndeks() {
    for (var i = 0; i < DARSLAR.length; i++) if (!S.tugagan[DARSLAR[i].kalit]) return i;
    return DARSLAR.length;
  }
  // ===== Darajani oʻzgartirish (yuqoriga test bilan, pastga — shu joydan qayta) =====
  var DARAJALAR = [["0", "Pre-A1", "sprout", "Harflar va oʻqish"], ["A1", "A1", "a-large-small", "Birinchi soʻz va gaplar"], ["A2", "A2", "message-circle", "Kundalik suhbatlar"],
    ["B1", "B1", "messages-square", "Erkin suhbat va matnlar"], ["B2+", "B2", "graduation-cap", "Munozara va murakkab mavzular"]];
  function drGuruh(c) { c = String(c || ""); return c.indexOf("Pre") === 0 ? "0" : c.indexOf("A1") === 0 ? "A1" : c.indexOf("A2") === 0 ? "A2" : c.indexOf("B1") === 0 ? "B1" : "B2+"; }
  function drNomi(g) { return g === "0" ? "Pre-A1" : document.documentElement.dir === "rtl" ? g + "\u200E" : g; }
  function darajaBoshi(g) { for (var k = 0; k < DARSLAR.length; k++) if (drGuruh(D.units[DARSLAR[k].u].cefr) === g) return k; return -1; }
  function joriyDaraja() { var j = joriyIndeks(); return j >= DARSLAR.length ? "B2+" : drGuruh(D.units[DARSLAR[j].u].cefr); }
  function darajaOzgartir(g) {
    var k = darajaBoshi(g), j = joriyIndeks(); if (k < 0) return;
    if (k > j) return xabar("rocket", t("{n} darajasiga oʻtasizmi?").replace("{n}", drNomi(g)),
      t("Oldingi darslarni bilishingizni qisqa test bilan tekshiramiz: 12 ta savol, 3 ta xatogacha mumkin. Muvaffaqiyatli boʻlsa, shu darajadan boshlaysiz."),
      [[t("Testni boshlash"), "kok", function () { sakrashTesti(k); }], [t("Faqat koʻrish"), "oq", null]]);
    if (drGuruh(D.units[DARSLAR[Math.min(j, DARSLAR.length - 1)].u].cefr) === g && k <= j)
      return xabar("map-pin", t("Siz hozir shu darajadasiz"), t("Xaritadagi joriy darsdan davom eting."));
    xabar("undo-2", t("{n} darajasidan qayta boshlaysizmi?").replace("{n}", drNomi(g)),
      t("Shu darajadagi va undan keyingi darslar qaytadan ochiladi. XP, olmos, seriya va yutuqlaringiz saqlanadi."),
      [[t("Ha, shu yerdan boshlash"), "kok", function () { pastgaTush(k); }], [t("Bekor qilish"), "oq", null]]);
  }
  function pastgaTush(k) {
    S.darsMax = Math.max(S.darsMax || 0, Object.keys(S.tugagan).length);
    for (var kk = k; kk < DARSLAR.length; kk++) delete S.tugagan[DARSLAR[kk].kalit];
    S.qiyinKetma = 0; saqla(); L = null; sahifa = "xarita"; chiz.birinchi = false; chiz();
  }
  function darajaOyna() {
    var jd = joriyDaraja();
    var p = el('<div class="parda"><div class="varaq daraja-oyna"><h3>' + ik("signal") + ' ' + t("Darajamni oʻzgartirish") + '</h3><p class="izoh-matn">' +
      t("Yuqoriroq darajaga qisqa test orqali oʻtasiz. Pastroq darajani tanlasangiz, oʻsha joydan qayta boshlaysiz.") + '</p>' +
      DARAJALAR.filter(function (x) { return darajaBoshi(x[0]) >= 0; }).map(function (x) {
        return '<button class="tanlov daraja-tanlov' + (x[0] === jd ? " tanlangan" : "") + '" data-dg="' + x[0] + '"><span class="bayroq">' + ik(x[2]) + '</span><span>' + x[1] +
          (x[0] === jd ? ' · ' + t("hozirgi") : "") + '<small>' + t(x[3]) + '</small></span></button>';
      }).join("") + '<button class="tugma oq" id="dg-yop">' + t("Yopish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $$("[data-dg]", p).forEach(function (b) { b.onclick = function () { yopModal(); darajaOzgartir(b.getAttribute("data-dg")); }; });
    $("#dg-yop", p).onclick = yopModal;
    orqaga = function () { yopModal(); return true; };
  }


  // ================= Oʻyin tizimi: elmas, vazifalar, seriya himoyasi, yutuqlar =================
  function sanaOb(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function kunQosh(s, n) { var d = sanaOb(s); d.setDate(d.getDate() + n); return bugun(d); }
  function kunFarq(a, b) { return Math.round((sanaOb(b) - sanaOb(a)) / 864e5); }
  // Ilova ochilganda: oʻtkazib yuborilgan kunlarni tekshirish (taʼtil, muzlatgich, yoʻqotilgan seriya)
  function seriyaTekshir() {
    if (!S.oxirgiKun || S.seriya <= 0) return;
    var b = bugun(), farq = kunFarq(S.oxirgiKun, b);
    if (farq <= 1) return;
    var otkazilgan = [];
    for (var k = 1; k < farq; k++) otkazilgan.push(kunQosh(S.oxirgiKun, k));
    var tatil = S.tatil && S.tatil.boshi ? S.tatil : null;
    var qoplanmagan = otkazilgan.filter(function (d) { return !(tatil && kunFarq(tatil.boshi, d) >= 0 && kunFarq(d, tatil.oxiri) >= 0); });
    if (qoplanmagan.length <= (S.muzlatgich || 0)) {
      S.muzlatgich -= qoplanmagan.length;
      S.muzKunlar = (S.muzKunlar || []).concat(qoplanmagan).slice(-30);
      S.oxirgiKun = kecha();
      if (qoplanmagan.length) S.muzXabar = qoplanmagan.length;
    } else {
      S.yoqotilgan = { seriya: S.seriya, muddat: kunQosh(b, 2) }; S.yoqotilganKorildi = false;
      S.seriya = 0;
    }
    if (tatil && kunFarq(tatil.oxiri, b) > 0) S.tatil = null;
    saqla();
  }
  function seriyaUzayt() {
    var b = bugun(), eski = joriySeriya();
    if (S.oxirgiKun !== b) { S.seriya = S.oxirgiKun === kecha() ? S.seriya + 1 : 1; S.oxirgiKun = b; }
    if (S.yoqotilgan && S.seriya > 1) S.yoqotilgan = null;
    hisob("kun", 0);
    return S.seriya > eski ? S.seriya : 0;
  }
  function tatilFaol() { return S.tatil && S.tatil.boshi && kunFarq(S.tatil.boshi, bugun()) >= 0 && kunFarq(bugun(), S.tatil.oxiri) >= 0; }

  // Kunlik hisoblagichlar
  function hisob(kalit, n) {
    var b = bugun();
    if (!S.kunHisob || S.kunHisob.sana !== b) S.kunHisob = { sana: b, xp: 0, dars: 0, suhbat: 0, kombo: 0, takror: 0, aniq: 0, hatosiz: 0 };
    if (kalit !== "kun") S.kunHisob[kalit] = (S.kunHisob[kalit] || 0) + n;
    if (kalit !== "kun") vazifaTekshir();
  }
  var SH0 = !!(window.TILBIL_SUHBAT && window.TILBIL_SUHBAT.mavzular.length); // suhbatlar bormi
  var VAZIFA_TURLARI = [
    ["xp", [20, 30, 40], "{n} XP toʻplang", "zap"],
    ["dars", [1, 2, 3], "{n} ta dars tugating", "book-open"],
    ["suhbat", [1], "1 ta suhbat mashqini bajaring", "message-circle"],
    ["kombo", [1, 2], "{n} marta 5 ta ketma-ket toʻgʻri javob bering", "flame"],
    ["takror", [1], "1 ta takrorlash darsini bajaring", "repeat"],
    ["aniq", [1, 2], "{n} ta darsni 90% dan yuqori aniqlik bilan tugating", "target"],
    ["hatosiz", [1], "1 ta darsni xatosiz tugating", "badge-check"]
  ];
  if (!SH0) VAZIFA_TURLARI = VAZIFA_TURLARI.filter(function (v) { return v[0] !== "suhbat"; }); // ingliz kursida hozircha suhbat yoʻq
  function vazifalar() {
    var b = bugun();
    if (!S.vazifa || S.vazifa.sana !== b) {
      var urug = 0; for (var i = 0; i < b.length; i++) urug = (urug * 31 + b.charCodeAt(i)) % 100003;
      var tur = VAZIFA_TURLARI.slice(), tanlangan = [];
      tanlangan.push(tur.shift()); // XP vazifasi har kuni
      while (tanlangan.length < 3) { urug = (urug * 7919 + 13) % 100003; tanlangan.push(tur.splice(urug % tur.length, 1)[0]); }
      S.vazifa = { sana: b, royxat: tanlangan.map(function (v, k) {
        var n = v[0] === "xp" ? Math.max(v[1][0], Math.min(S.maqsad || 20, 50)) : v[1][(urug + k) % v[1].length];
        return { tur: v[0], n: n, ochildi: false };
      }), bonus: false };
      saqla();
    }
    return S.vazifa;
  }
  function vazifaHolat(v) {
    var h = (S.kunHisob && S.kunHisob.sana === bugun()) ? (S.kunHisob[v.tur] || 0) : 0;
    return Math.min(h, v.n);
  }
  function vazifaTekshir() {
    var V = vazifalar(), yangi = 0;
    V.royxat.forEach(function (v) { if (!v.tayyor && vazifaHolat(v) >= v.n) { v.tayyor = true; yangi++; } });
    if (yangi) S.vazifaBelgi = true;
  }
  function vazifaMatn(v) {
    var tur = VAZIFA_TURLARI.filter(function (x) { return x[0] === v.tur; })[0];
    return { matn: t(tur[2]).replace("{n}", v.n), ikon: tur[3] };
  }
  function sandiqOch(qiymat, sabab) {
    S.elmas = (S.elmas || 0) + qiymat; saqla();
    effekt("kombo"); titrat([20, 40, 20]);
    xabar("gift", t("Sandiq ochildi!"), '<b class="elmas-katta">' + ik("gem") + " +" + qiymat + '</b><br>' + sabab);
  }

  // Yutuqlar (rozetlar)
  var ROZETLAR = [
    ["seriya", [3, 7, 30, 100, 365], "{n} kunlik seriya", "flame"],
    ["soz", [25, 100, 250, 500], "{n} ta soʻz va ibora", "a-large-small"],
    ["dars", [10, 25, 49], "{n} ta dars", "book-open"],
    ["suhbat", [1, 10, 30, 60], "{n} ta suhbat", "message-circle"],
    ["xp", [100, 500, 1000, 5000], "{n} XP", "zap"],
    ["hatosiz", [1, 10, 30], "{n} ta xatosiz dars", "badge-check"],
    ["afsona", [1, 5, 15], "{n} ta afsonaviy boʻlim", "crown"]
  ];
  if (!SH0) ROZETLAR = ROZETLAR.filter(function (r) { return r[0] !== "suhbat"; });
  function rozetQiymat(tur) {
    if (tur === "seriya") return Math.max(S.seriya || 0, S.engUzunSeriya || 0);
    if (tur === "soz") return Object.keys(S.organilgan).length;
    if (tur === "dars") return Math.max(Object.keys(S.tugagan).length, S.darsMax || 0);
    if (tur === "suhbat") return Object.keys(S.suhbatMashq || {}).filter(function (k) { return S.suhbatMashq[k] >= 60; }).length;
    if (tur === "xp") return S.xp;
    if (tur === "hatosiz") return S.hatosizJami || 0;
    if (tur === "afsona") return Object.keys(S.afsona || {}).length;
    return 0;
  }
  function rozetlarTekshir() {
    S.engUzunSeriya = Math.max(S.engUzunSeriya || 0, S.seriya || 0);
    var yangi = [];
    ROZETLAR.forEach(function (r) {
      var q = rozetQiymat(r[0]);
      r[1].forEach(function (n, daraja) {
        var id = r[0] + n;
        if (q >= n && !S.rozet[id]) { S.rozet[id] = bugun(); yangi.push([r, n, daraja]); }
      });
    });
    var mukofot = 0; yangi.forEach(function (y) { mukofot += 10 * (y[2] + 1); });
    if (mukofot) { S.elmas = (S.elmas || 0) + mukofot; saqla(); }
    return { yangi: yangi, mukofot: mukofot };
  }
  function rozetHtml(r) {
    if (!r || !r.yangi.length) return "";
    return '<div class="yangi-rozet">' + r.yangi.map(function (y) {
      return '<div class="yr"><span class="rozet-ikon d' + y[2] + '">' + ik(y[0][3]) + '</span><b>' + t(y[0][2]).replace("{n}", y[1]) + '</b></div>';
    }).join("") + '<small>' + t("Yangi yutuq!") + " " + ik("gem") + " +" + r.mukofot + '</small></div>';
  }
  var SERIYA_BOSQICH = [3, 7, 14, 30, 50, 100, 150, 200, 365, 500, 1000];

  // Doʻkon
  var DOKON = [
    ["muz", "snowflake", "Seriya muzlatgichi", "Bir kun dars qilmasangiz ham seriya saqlanadi. Eng koʻpi 2 ta.", 50],
    ["yurak", "heart", "Yuraklarni toʻldirish", "Barcha yuraklar darhol tiklanadi.", 30],
    ["tikla", "flame", "Seriyani tiklash", "Yaqinda yoʻqotilgan seriyangizni qaytaradi.", 100]
  ];
  function dokonOyna() {
    var tiklaBor = S.yoqotilgan && kunFarq(bugun(), S.yoqotilgan.muddat) >= 0;
    var html = '<div class="parda"><div class="varaq"><h3>' + ik("gem") + ' ' + t("Doʻkon") + '</h3><p class="elmas-holat">' + t("Sizda") + ' <b>' + (S.elmas || 0) + '</b> ' + t("elmas") +
      '. ' + t("Elmas darslar, vazifalar va yutuqlar uchun beriladi. Pulga sotilmaydi.") + '</p>';
    DOKON.forEach(function (d) {
      var holat = "", ochiq = true;
      if (d[0] === "muz") { holat = (S.muzlatgich || 0) + "/2"; ochiq = (S.muzlatgich || 0) < 2; }
      if (d[0] === "yurak") { holat = S.yurak + "/" + MAX_YURAK; ochiq = S.yurak < MAX_YURAK; }
      if (d[0] === "tikla") { ochiq = !!tiklaBor; holat = tiklaBor ? S.yoqotilgan.seriya + " " + t("kun") : t("kerak emas"); }
      html += '<div class="dokon-qator"><span class="dk-ikon dk-' + d[0] + '">' + ik(d[1]) + '</span><div><b>' + t(d[2]) + ' <small>' + holat + '</small></b><small>' + t(d[3]) + '</small></div>' +
        '<button class="dk-sotib" data-d="' + d[0] + '"' + (ochiq && (S.elmas || 0) >= d[4] ? "" : " disabled") + '>' + ik("gem") + ' ' + d[4] + '</button></div>';
    });
    html += '<button class="tugma oq" id="dk-yop">' + t("Yopish") + '</button></div></div>';
    var p = el(html); modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $("#dk-yop", p).onclick = function () { yopModal(); chiz(); };
    $$(".dk-sotib", p).forEach(function (b) {
      b.onclick = function () {
        var d = DOKON.filter(function (x) { return x[0] === b.getAttribute("data-d"); })[0];
        if ((S.elmas || 0) < d[4]) return;
        S.elmas -= d[4];
        if (d[0] === "muz") S.muzlatgich = Math.min(2, (S.muzlatgich || 0) + 1);
        if (d[0] === "yurak") S.yurak = MAX_YURAK;
        if (d[0] === "tikla") { S.seriya = S.yoqotilgan.seriya; S.oxirgiKun = kecha(); S.yoqotilgan = null; }
        saqla(); effekt("togri"); titrat(30); dokonOyna();
      };
    });
    orqaga = function () { yopModal(); chiz(); return true; };
  }
  document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("#elmas-b")) dokonOyna(); });

  // Taʼtil rejimi
  function tatilOyna() {
    var faol = tatilFaol();
    var p = el('<div class="parda"><div class="varaq"><div class="xabar-ikon">' + ik("umbrella") + '</div><h3>' + t("Dam olish rejimi") + '</h3><p>' +
      (faol ? t("Dam olish rejimi yoqilgan: ") + S.tatil.oxiri + t(" gacha seriyangiz muzlatilgan.") :
        t("Safar yoki band kunlarda seriyangizni muzlatib qoʻying. Bu kunlarda dars qilmasangiz ham seriya yoʻqolmaydi.")) + '</p>' +
      (faol ? '<button class="tugma qizil" id="tt-och">' + t("Rejimni oʻchirish") + '</button>' :
        '<div class="tatil-kunlar">' + [1, 3, 7, 14].map(function (n) { return '<button class="tanlov" data-n="' + n + '">' + n + " " + t("kun") + '</button>'; }).join("") + '</div>') +
      '<button class="tugma oq" id="tt-yop">' + t("Yopish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    $("#tt-yop", p).onclick = function () { yopModal(); chiz(); };
    if ($("#tt-och", p)) $("#tt-och", p).onclick = function () { S.tatil = null; saqla(); yopModal(); chiz(); };
    $$("[data-n]", p).forEach(function (b) {
      b.onclick = function () { var n = +b.getAttribute("data-n"); S.tatil = { boshi: bugun(), oxiri: kunQosh(bugun(), n - 1) }; saqla(); yopModal(); chiz(); };
    });
    orqaga = function () { yopModal(); return true; };
  }

  // Vazifalar sahifasi
  function vazifaEkran() {
    var V = vazifalar(); S.vazifaBelgi = false; saqla();
    var html = '<div class="ekran">' + yuqoriPanel() + '<div class="sahifa vz-sahifa"><h2>' + t("Kunlik vazifalar") + '</h2>' +
      '<p class="izoh-matn">' + t("Har kuni yangi 3 ta vazifa. Bajaring va sandiqni oching!") + '</p><div class="vazifa-royxat">';
    V.royxat.forEach(function (v, i) {
      var vm = vazifaMatn(v), h = vazifaHolat(v), tayyor = h >= v.n;
      html += '<div class="vazifa' + (tayyor ? " tayyor" : "") + '"><span class="vz-ikon">' + ik(vm.ikon) + '</span><div class="vz-matn"><b>' + esc(vm.matn) + '</b>' +
        '<div class="vz-bar"><i style="width:' + Math.round(100 * h / v.n) + '%"></i><span>' + '\u200E' + h + " / " + v.n + '</span></div></div>' +
        (v.ochildi ? '<span class="vz-sandiq ochilgan">' + ik("check") + '</span>' :
          '<button class="vz-sandiq' + (tayyor ? " tayyor" : "") + '" data-v="' + i + '"' + (tayyor ? "" : " disabled") + '>' + ik("gift") + '</button>') + '</div>';
    });
    var hammasi = V.royxat.every(function (v) { return v.ochildi; });
    html += '</div>' + (hammasi && !V.bonus ? '<button class="tugma" id="bonus">' + ik("gift") + ' ' + t("Katta sandiqni ochish") + '</button>' :
      '<div class="bonus-izoh">' + ik("gift") + ' ' + (V.bonus ? t("Bugungi katta sandiq ochildi. Ertaga yana keling!") : t("Uchala vazifani bajarsangiz — katta sandiq va seriya muzlatgichi")) + '</div>');
    // seriya va himoya
    html += '<h3 class="bolim-sarlavha">' + t("Seriya himoyasi") + '</h3><div class="himoya">' +
      '<button class="himoya-k" id="dk-b"><span class="hk-ikon muz">' + ik("snowflake") + '</span><span class="hk-matn"><b>' + (S.muzlatgich || 0) + '/2</b><small>' + t("Muzlatgich") + '</small></span></button>' +
      '<button class="himoya-k" id="tt-b"><span class="hk-ikon tatil">' + ik("umbrella") + '</span><span class="hk-matn"><b>' + (tatilFaol() ? t("Yoqiq") : t("Oʻchiq")) + '</b><small>' + t("Dam olish") + '</small></span></button>' +
      '<button class="himoya-k" id="dk-b2"><span class="hk-ikon elmas">' + ik("gem") + '</span><span class="hk-matn"><b>' + (S.elmas || 0) + '</b><small>' + t("Doʻkon") + '</small></span></button></div>';
    // yutuqlar
    html += '<h3 class="bolim-sarlavha">' + t("Yutuqlar") + '</h3><div class="rozetlar">';
    ROZETLAR.forEach(function (r) {
      var q = rozetQiymat(r[0]), daraja = -1; r[1].forEach(function (n, d) { if (q >= n) daraja = d; });
      var keyingi = r[1][Math.min(daraja + 1, r[1].length - 1)], toliq = daraja === r[1].length - 1;
      html += '<div class="rozet' + (daraja < 0 ? " yopiq" : "") + '"><span class="rozet-ikon d' + Math.max(daraja, 0) + '">' + ik(r[3]) + '</span>' +
        '<b>' + t(r[2]).replace("{n}", toliq ? r[1][daraja] : keyingi) + '</b><div class="vz-bar kichik"><i style="width:' + Math.min(100, Math.round(100 * q / keyingi)) + '%"></i></div>' +
        '<small>' + (toliq ? t("Toʻliq!") : Math.min(q, keyingi) + "/" + keyingi) + '</small></div>';
    });
    html += '</div></div>' + menyu() + '</div>';
    app.innerHTML = html; menyuUlash();
    $$(".vz-sandiq[data-v]").forEach(function (b) {
      b.onclick = function () {
        var v = V.royxat[+b.getAttribute("data-v")]; if (v.ochildi || vazifaHolat(v) < v.n) return;
        v.ochildi = true; saqla(); sandiqOch(10 + Math.floor(Math.random() * 16), esc(vazifaMatn(v).matn));
        vazifaEkran();
      };
    });
    if ($("#bonus")) $("#bonus").onclick = function () {
      V.bonus = true; S.muzlatgich = Math.min(2, (S.muzlatgich || 0) + 1); saqla();
      sandiqOch(30, t("Uchala vazifa bajarildi! Qoʻshimcha: 1 ta seriya muzlatgichi."));
      vazifaEkran();
    };
    $("#dk-b").onclick = dokonOyna; $("#dk-b2").onclick = dokonOyna; $("#tt-b").onclick = tatilOyna;
  }


  // ================= Aralikli takrorlash (SRS) va xatolar =================
  var SRS_ORALIQ = [0, 1, 3, 7, 14, 30];
  function srsQayd(id, ok) {
    if (!ITEM[id]) return;
    S.srs = S.srs || {};
    var r = S.srs[id] || { g: 0, n: bugun(), x: 0 };
    if (ok) { r.g = Math.min(5, r.g + 1); r.n = kunQosh(bugun(), SRS_ORALIQ[r.g]); }
    else { r.g = Math.max(0, r.g - 2); r.n = bugun(); r.x = (r.x || 0) + 1;
      S.xatolar = (S.xatolar || []).filter(function (x) { return x !== id; }); S.xatolar.push(id); if (S.xatolar.length > 60) S.xatolar.shift(); }
    S.srs[id] = r;
    if (ok && L && L.rejim === "xato") { L.tuzatildi = L.tuzatildi || {}; L.tuzatildi[id] = true; }
  }
  function sozKuchi(id) { var r = (S.srs || {})[id]; return r ? r.g : (S.organilgan[id] ? 1 : 0); }
  function muddatiKelgan() {
    var b = bugun();
    return Object.keys(S.organilgan).filter(function (id) {
      if (!ITEM[id]) return false;
      var r = (S.srs || {})[id];
      return !r || kunFarq(r.n, b) >= 0;
    }).sort(function (x, y) { return sozKuchi(x) - sozKuchi(y); });
  }
  function kuchBelgi(g) { var h = '<span class="kuch" title="' + g + '/5">'; for (var k = 1; k <= 5; k++) h += '<i class="' + (k <= g ? "on" : "") + '"></i>'; return h + '</span>'; }


  // ================= Soʻzga bosib tarjima (glossariy) =================
  function arNorm(s) {
    if (EN) return enNorm(s);
    return (s || "").replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[؟،.!?«»:؛"']/g, "").trim();
  }
  var GLOSS = null;
  function glossQur() {
    GLOSS = {};
    D.items.forEach(function (it) {
      if (it.id.slice(0, 2) === "h_") return;
      var s = sozlar(it.ar);
      if (s.length === 1) { var k = arNorm(s[0]); if (!GLOSS[k]) GLOSS[k] = it; }
    });
    (D.items).forEach(function (it) { // ikki soʻzli iboralarning birinchi soʻzi ham (masalan "sabaah al-xayr")
      var s = sozlar(it.ar); if (s.length === 2) { var k = arNorm(s[0]) + " " + arNorm(s[1]); GLOSS[k] = GLOSS[k] || it; }
    });
  }
  var QOSHIMCHA = { "كما": "ikkalangizning", "كم": "sizning/sizlarning", "هما": "ikkalasining", "هم": "ularning", "ها": "uning (ayol)", "نا": "bizning", "ك": "sizning", "ه": "uning", "ي": "mening" };
  var OLDQOSH = { "و": "va", "ف": "va / soʻng", "ب": "bilan / -da", "ل": "uchun / -ga", "ك": "kabi", "ال": "aniqlik artikli" };
  var LUG = !EN && window.TILBIL_LUG || null;
  function lugTop(x) { var i = LUG ? LUG.k[x] : null; if (i == null) return null; var m = LUG.m[i], h = {}; ["uz", "tr", "ru", "en", "kk", "ky", "tg"].forEach(function (l, k) { h[l] = m[k]; }); var L2 = window.TILBIL_LUGT; if (L2) h[L2.t] = L2.m[i]; return { ar: "", oq: "", h: h }; }
  // harakatga qarab farqlanadigan soʻzlar: مِن/مَن, كَتَب/كُتُب
  function lugHarakat(w) {
    var x = w.replace(/[؟،.!?«»:؛"']/g, "").replace(/[\u064B-\u0652]+$/, ""), r = lugTop(x), old = [], m;
    if (!r && (m = /^([وف])َ/.exec(x)) && (r = lugTop(x.slice(2)))) old = [m[1]];
    if (!r && (m = /^([لب])ِ/.exec(x)) && (r = lugTop(x.slice(2)))) old = [m[1]];
    if (!r && (m = /^(?:ال|الْ)(?=[\u0621-\u064A])/.exec(x)) && (r = lugTop(x.slice(m[0].length).replace(/^(.)\u0651/, "$1")))) old = ["ال"];
    return r && { it: r, old: old, ort: null };
  }
  var HSOZ = {}; if (!EN) (window.TILBIL_HIKOYA || []).forEach(function (h) { h.soz.forEach(function (x) { var k = arNorm(x.ar.split(" ")[0]); if (k !== "علي" && !HSOZ[k]) HSOZ[k] = { ar: x.ar, oq: x.oq, h: x.t }; }); });
  var HOCHIQ = false; // hikoya ochiqmi: shunda hikoya lugʻati asosiy, boshqa joyda faqat yordamchi
  var HGLOSS = {}; // ochiq hikoyaning soʻzlari (birinchi qaraladi)
  function glossTop(w) {
    if (!GLOSS) glossQur();
    var n = arNorm(w);
    function sina(x, old, ort) { var l = HOCHIQ && (HGLOSS[x] || lugTop(x) || HSOZ[x]); if (l) return { it: l, old: old, ort: ort }; return GLOSS[x] ? { it: GLOSS[x], old: old, ort: ort } : null; }
    var r = (HOCHIQ || /^[وف]?َ?(م[َِ]ن|كَتَب|كُت[ُِ]ب)[\u064B-\u0652]*[؟،.!:؛»]*$/.test(w)) && lugHarakat(w) || sina(n, [], null) || (!EN && lugTop(n) ? { it: lugTop(n), old: [], ort: null } : null); if (r) return r;
    if (!EN && /ًا[؟،.!:؛»]*$/.test(w) && (r = sina(n.slice(0, -1), [], null) || (/^[وف]/.test(n) && sina(n.slice(1, -1), [n.charAt(0)], null)))) return r; // tanvin alifi
    if (KURS !== "en" && EN) return null;
    if (EN) { // books → book, it's → it is
      var en = [n.replace(/'s$/, ""), n.replace(/es$/, ""), n.replace(/s$/, ""), n.replace(/ies$/, "y")];
      for (var e = 0; e < en.length; e++) if (en[e] !== n && (r = sina(en[e], [], null))) return r;
      return null;
    }
    var bosh = [[n, []]];
    ["و", "ف"].forEach(function (p) { if ((n.length > 3 || HOCHIQ && n.length === 3 && lugTop(n.slice(1))) && n.indexOf(p) === 0) bosh.push([n.slice(1), [p]]); });
    bosh.slice().forEach(function (b) {
      var x = b[0];
      if (x.indexOf("ال") === 0 && x.length > 3) bosh.push([x.slice(2), b[1].concat(["ال"])]);
      ["ب", "ل", "ك"].forEach(function (p) {
        if (x.indexOf(p + "ال") === 0 && x.length > 4) bosh.push([x.slice(3), b[1].concat([p, "ال"])]);
        else if (p === "ل" && x.indexOf("لل") === 0 && x.length > 3) bosh.push([x.slice(2), b[1].concat(["ل", "ال"])]);
        else if (x.indexOf(p) === 0 && x.length > 3) bosh.push([x.slice(1), b[1].concat([p])]);
      });
    });
    for (var i = 0; i < bosh.length; i++) {
      r = sina(bosh[i][0], bosh[i][1], null); if (r) return r;
      var x = bosh[i][0];
      var ql = ["كما", "هما", "كم", "هم", "ها", "نا", "ك", "ه", "ي"];
      for (var k = 0; k < ql.length; k++) {
        var s = ql[k];
        if (x.length > s.length + (HOCHIQ && (lugTop(x.slice(0, -s.length)) || HSOZ[x.slice(0, -s.length)]) ? 1 : 2) && x.slice(-s.length) === s) {
          var o = x.slice(0, -s.length);
          r = sina(o, bosh[i][1], s) || sina(o.replace(/ت$/, "ه"), bosh[i][1], s); if (r) return r;
        }
      }
    }
    return null;
  }
  function harakatsiz(s) { return s.replace(/[\u064B-\u0652]/g, ""); }
  function sozlarniOra(ar) {
    if (S.harakatsiz && !EN) ar = harakatsiz(ar);
    if (SOZ_MAP[ar]) { // xitoy/yapon: soʻz chegaralari tayyor
      var j0 = 0, h0 = ""; SOZ_MAP[ar].forEach(function (w) { var p = ar.indexOf(w, j0); if (p < 0) return; h0 += ar.slice(j0, p) + '<span class="gsoz">' + w + '</span>'; j0 = p + w.length; }); return h0 + ar.slice(j0);
    }
    return ar.split(/(\s+)/).map(function (w) { return /\S/.test(w) ? '<span class="gsoz">' + w + '</span>' : w; }).join("");
  }
  function glossKorsat(span) {
    $$(".gloss").forEach(function (g) { g.remove(); });
    var r = glossTop(span.textContent), html;
    if (r) {
      var qism = r.old.map(function (p) { return '<i>' + p + "ـ " + t(OLDQOSH[p]) + '</i>'; }).join("") + (r.ort ? '<i>ـ' + r.ort + " " + t(QOSHIMCHA[r.ort]) + '</i>' : "");
      html = '<div class="gloss"><b class="ar">' + (r.it.ar || span.textContent.replace(/[؟،.!:؛«»]/g, "")) + '</b><span>' + esc(r.it.h ? hTil(r.it.h) : t(r.it.uz)) + '</span><small>' + esc(oqT(r.it.oq)) + '</small>' + (qism ? '<div class="qism">' + qism + '</div>' : "") + '</div>';
    } else {
      var qator = span.closest(".mt-gap, .hk-s, .qator, .oqish-matn"), uz = qator && $(".uz", qator);
      if (!uz) return;
      html = '<div class="gloss"><small>' + t("Gap tarjimasi:") + '</small><span>' + esc(uz.textContent) + '</span></div>';
    }
    var g = el(html);
    document.body.appendChild(g);
    var rr = span.getBoundingClientRect(), gw = g.offsetWidth;
    g.style.left = Math.max(8, Math.min(window.innerWidth - gw - 8, rr.left + rr.width / 2 - gw / 2)) + "px";
    g.style.top = Math.max(window.scrollY + 8, rr.top + window.scrollY - g.offsetHeight - 8) + "px";
    setTimeout(function () { g.remove(); }, 4000);
  }
  document.addEventListener("click", function (e) {
    var s = e.target.closest && e.target.closest(".gsoz");
    if (s) glossKorsat(s); else $$(".gloss").forEach(function (g) { g.remove(); });
  }, true);


  // ================= Qoʻllanma (grammatika), afsonaviy sinov =================
  var QL = window.TILBIL_QOLLANMA || {};
  function qollanmaOyna(kalit) {
    var q = QL[kalit]; if (!q) return;
    var html = '<div class="parda"><div class="varaq qollanma"><div class="ql-bosh"><span class="ql-ikon">' + ik("book-open-text") + '</span><div><small>' + t("Qoʻllanma") + '</small><h3>' + esc(t(q.sarlavha)) + '</h3></div></div>';
    if (q.harflar) {
      html += '<div class="hj-sarlavha">' + ik("table") + ' ' + t("Harflar jadvali") + '</div><div class="hj-royxat">' + q.harflar.map(function (h) {
        return '<div class="hj-karta"><div class="hj-ust"><div class="hj-harf ar">' + h.ar + '</div><div class="hj-matn"><b>' + esc(t(h.nom)) + '</b><small>' + esc(t(h.tovush)) + '</small></div>' +
          '<button class="ql-karnay" data-id="' + h.id + '">' + ik("volume-2") + '</button></div><div class="hj-shakl">' +
          h.shakl.map(function (f, k) { return '<div><span class="ar">' + f + '</span><small>' + t(SHAKL_NOM[k]) + '</small></div>'; }).join("") + '</div>' +
          (h.misol ? '<button class="hj-misol" data-id="' + h.misol.id + '">' + ik("volume-1") + '<span class="ar">' + h.misol.ar + '</span><small>' + esc(t(h.misol.uz)) + '</small></button>' : "") + '</div>';
      }).join("") + '</div><div class="hj-sarlavha">' + ik("lightbulb") + ' ' + t("Qoidalar") + '</div>';
    }
    q.qoidalar.forEach(function (r, i) {
      html += '<div class="ql-qoida">' + (r.nom ? '<b><i>' + (i + 1) + '</i>' + esc(t(r.nom)) + '</b>' : "") + '<p>' + esc(t(r.izoh)) + '</p>' +
        r.misollar.map(function (m) {
          return '<div class="ql-misol">' + (m.id && ovBor(m.id) ? '<button class="ql-karnay" data-id="' + m.id + '">' + ik("volume-2") + '</button>' : '<span class="ql-bosh-joy"></span>') +
            '<div><div class="ar">' + m.ar + '</div><small>' + esc(t(m.uz)) + '</small></div></div>';
        }).join("") + '</div>';
    });
    html += '<button class="tugma" id="ql-yop">' + t("Tushunarli") + '</button></div></div>';
    var p = el(html); modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $$(".ql-karnay,.hj-misol", p).forEach(function (b) { b.onclick = function () { oyna(b.getAttribute("data-id")); }; });
    $("#ql-yop", p).onclick = function () { yopModal(); };
    var eski = orqaga; orqaga = function () { yopModal(); orqaga = eski; return true; };
  }
  function unitKalit(id) { // item qaysi boʻlimga tegishli
    for (var k = 0; k < D.units.length; k++) if ([].concat.apply([], D.units[k].darslar).indexOf(id) >= 0) return String(D.units[k].id);
    return null;
  }
  function unitTugadi(ui) { var u = D.units[ui]; return u.darslar.every(function (_, di) { return S.tugagan[u.id + "-" + di]; }); }
  function afsonaTaklif(ui) {
    var u = D.units[ui], bor = (S.afsona || {})[u.id];
    if (!unitTugadi(ui)) return xabar("lock", t("Afsonaviy sinov yopiq"), t("Avval «") + esc(t(u.nom)) + t("» boʻlimining barcha darslarini tugating."));
    xabar("crown", t("Afsonaviy sinov") + " — " + esc(t(u.nom)),
      t("15 ta qiyin savol, tanishtiruv va maslahatsiz. 2 ta xato qilsangiz, sinov tugaydi. Yurak sarflanmaydi.") + (bor ? "<br><br>" + ik("crown") + " " + t("Bu boʻlim allaqachon afsonaviy!") : "<br><br>" + t("Mukofot: 40 XP, 30 elmas va oltin boʻlim.")),
      [[t("Boshlash"), "binafsha", function () { afsonaBoshla(ui); }], [t("Keyinroq"), "oq", null]]);
  }
  function afsonaBoshla(ui) {
    var u = D.units[ui], ids = [].concat.apply([], u.darslar), harf = String(u.id).charAt(0) === "h";
    var m = aralash(ids.concat(aralash(ids))).slice(0, 15).map(function (id) {
      var tur = harf ? (Math.random() < 0.5 ? "tingla" : "uz2ar") : ["uz2ar", "tingla", "tartib", "ar2uz"][Math.floor(Math.random() * 4)];
      if (tur === "tartib" && !kopSozli(ITEM[id])) tur = "uz2ar";
      return { tur: tur, id: id };
    });
    L = { i: -1, afsona: ui, navbat: tayyorla(m, ids), jami: m.length, bajarildi: 0, xato: 0, javob: null };
    mashqChiz();
  }

  // ================= Zaxira nusxa (ilovalar orasida koʻchirish) =================
  function zaxiraOyna() {
    var kod = "TILBIL1:" + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
    var p = el('<div class="parda"><div class="varaq"><div class="xabar-ikon">' + ik("refresh-cw") + '</div><h3>' + t("Zaxira nusxa") + '</h3><p>' +
      t("Taraqqiyotingiz internetsiz, faqat shu telefonda saqlanadi. Yangi telefonga oʻtsangiz, quyidagi kodni saqlab qoʻying (masalan, Telegramdagi «Saqlangan xabarlar»ga yuboring).") + '</p>' +
      '<button class="tugma" id="zx-ulash">' + ik("arrow-right") + ' ' + t("Kodni ulashish / nusxalash") + '</button>' +
      '<textarea id="zx-matn" placeholder="' + t("Tiklash uchun kodni shu yerga joylang") + '"></textarea>' +
      '<button class="tugma kok" id="zx-tikla">' + t("Taraqqiyotni tiklash") + '</button><button class="tugma oq" id="zx-yop">' + t("Yopish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    $("#zx-yop", p).onclick = function () { yopModal(); };
    $("#zx-ulash", p).onclick = function () {
      if (window.Android && Android.ulash) return Android.ulash(kod, "TilBil zaxira nusxa");
      try { navigator.clipboard.writeText(kod); xabar("check", t("Nusxalandi"), t("Kod nusxalandi. Uni xavfsiz joyga saqlang.")); } catch (e) {}
    };
    $("#zx-tikla", p).onclick = function () {
      var m = ($("#zx-matn", p).value || "").trim();
      try {
        if (m.indexOf("TILBIL1:") !== 0) throw 0;
        var yangi = JSON.parse(decodeURIComponent(escape(atob(m.slice(8)))));
        if (!yangi || typeof yangi !== "object" || !("xp" in yangi)) throw 0;
        xabar("triangle-alert", t("Tiklansinmi?"), t("Hozirgi taraqqiyot oʻrniga kod ichidagisi yoziladi: ") + yangi.xp + " XP, " + Object.keys(yangi.tugagan || {}).length + t(" ta dars."),
          [[t("Ha, tiklash"), "kok", function () { S = yukla(); for (var k in yangi) S[k] = yangi[k]; S.kirgan = true; saqla(); sahifa = "xarita"; chiz(); }], [t("Bekor qilish"), "oq", null]]);
      } catch (e) { xabar("circle-x", t("Kod notoʻgʻri"), t("Kodni toʻliq va oʻzgartirmasdan joylang.")); }
    };
    orqaga = function () { yopModal(); return true; };
  }

  // ---------- Ekranlar ----------
  var sahifa = "xarita";
  var orqaga = null; // Android orqaga tugmasi uchun

  var RANGLAR = { yashil: "#FFC20E", zumrad: "#20B486", kok: "#1CB0F6", binafsha: "#A560E8", olov: "#FF9600" };
  function mavzuQoy() {
    var b = document.body;
    b.classList.toggle("qora", !!S.qora); b.classList.toggle("kurs-en", !RTL); b.classList.toggle("ovozsiz", JIM); b.classList.add("k-" + KURS);
    Object.keys(RANGLAR).forEach(function (r) { b.classList.toggle("rang-" + r, S.rang === r && r !== "yashil"); }); b.classList.toggle("ari", ariMavzu());
    document.documentElement.classList.toggle("qora", !!S.qora);
    try { if (window.Android && Android.ranglar) Android.ranglar(S.qora ? "#131F24" : "#FFFFFF", !!S.qora); } catch (e) {}
  }
  function tilYon(til) { var h = document.documentElement; h.lang = til; h.dir = til === "fa" || til === "ar" ? "rtl" : "ltr"; }
  function chiz() {
    mavzuQoy();
    seriyaTekshir();
    yurakTikla();
    modalRoot.innerHTML = "";
    tilYon(S.til || "uz");
    if (!S.kirgan) return kirishEkran(0);
    if (S.muzXabar) { var nm = S.muzXabar; S.muzXabar = 0; saqla(); setTimeout(function () { xabar("snowflake", t("Seriya saqlandi!"), nm + t(" kun dars qilmadingiz, lekin seriya muzlatgichi seriyangizni saqlab qoldi.")); }, 300); }
    else if (S.yoqotilgan && !S.yoqotilganKorildi && kunFarq(bugun(), S.yoqotilgan.muddat) >= 0) { S.yoqotilganKorildi = true; saqla();
      setTimeout(function () { xabar("heart-crack", t("Seriya uzildi"), S.yoqotilgan.seriya + t(" kunlik seriyangiz uzildi. 2 kun ichida 100 elmasga qaytarib olishingiz mumkin."),
        [[t("Doʻkonga oʻtish"), "kok", dokonOyna], [t("Keyinroq"), "oq", null]]); }, 300); }
    if (window.Android && !S.eslatmaSorildi && !S.eslatma && sahifa === "xarita" && Object.keys(S.tugagan).length >= 1) return eslatmaEkran(function () { chiz(); });
    if (sahifa === "lugat") return lugatEkran();
    if (sahifa === "suhbat") return suhbatEkran();
    if (sahifa === "vazifa") return vazifaEkran();
    if (sahifa === "mashq") return mashqBolim();
    if (sahifa === "profil") return profilEkran();
    return xaritaEkran();
  }

  function yuqoriPanel() {
    var s = joriySeriya();
    return '<div class="yuqori">' +
      '<button class="stat elmas" id="elmas-b">' + ik("gem") + ' ' + (S.elmas || 0) + '</button>' +
      '<div class="stat olov' + (S.oxirgiKun === bugun() ? "" : " xira") + '">' + ik("flame") + ' ' + s + '</div>' +
      '<button class="stat xp maqsad-tugma" id="maqsad-b">' + maqsadHalqa() + '<span>' + bugungiXp() + '<small>/' + S.maqsad + '</small></span></button>' +
      '<div class="stat yurak">' + ik("heart") + ' ' + S.yurak + '</div></div>';
  }
  function menyu() {
    var m = [["xarita", "house", "Darslar"], ["suhbat", "message-circle", "Suhbat"], ["mashq", "dumbbell", "Mashq"], ["vazifa", "list-checks", "Vazifa"], ["lugat", "book-open", "Lugʻat"], ["profil", "chart-column", "Profil"]];
    if (!SH0) m = m.filter(function (x) { return x[0] !== "suhbat"; });
    return '<nav class="menyu">' + m.map(function (x) {
      var nuqta = x[0] === "vazifa" && (S.vazifaBelgi || (S.vazifa && S.vazifa.sana === bugun() && S.vazifa.royxat.some(function (v) { return v.tayyor && !v.ochildi; })));
      return '<button data-s="' + x[0] + '" class="' + (sahifa === x[0] ? "faol" : "") + '"><span>' + ik(x[1]) + (nuqta ? '<i class="nuqta"></i>' : "") + '</span>' + t(x[2]) + '</button>';
    }).join("") + '</nav>';
  }
  function menyuUlash() {
    $$(".menyu button").forEach(function (b) {
      b.onclick = function () { sahifa = b.getAttribute("data-s"); chiz(); window.scrollTo(0, 0); };
    });
    orqaga = sahifa !== "xarita" ? function () { sahifa = "xarita"; chiz(); return true; } : null;
  }

  // --- Kirish (onboarding) ---
  function tilQoy(til) {
    S.til = til; if (til !== "uz") S.alifbo = "lotin"; saqla();
    tilYon(til);
  }
  // Ona tillari: [kod, oʻz nomi, «Men … bilaman», «Oʻrganaman»]
  var ONA = [["uz", "Oʻzbekcha", "Mening tilim", "Nimani oʻrganasiz?"], ["ru", "Русский", "Мой язык", "Что будете изучать?"], ["tr", "Türkçe", "Ana dilim", "Ne öğreneceksiniz?"], ["en", "English", "I speak", "What will you learn?"],
    ["kk", "Қазақша", "Менің тілім", "Не үйренесіз?"], ["ky", "Кыргызча", "Менин тилим", "Эмнени үйрөнөсүз?"], ["tg", "Тоҷикӣ", "Забони ман", "Чиро меомӯзед?"]].concat(Object.keys(ONA2).map(function (k) { return [k].concat(ONA2[k].ona); }));
  // Oʻrganiladigan tillar: kod -> [belgi, nomlari (uz, ru, tr, en, kk, ky, tg)]
  var TILLAR = { ar: ["ع", "Arab tili", "Арабский", "Arapça", "Arabic", "Араб тілі", "Араб тили", "Арабӣ"], en: ["Aa", "Ingliz tili", "Английский", "İngilizce", "English", "Ағылшын тілі", "Англис тили", "Англисӣ"],
    tr: ["Ğğ", "Turk tili", "Турецкий", "Türkçe", "Turkish", "Түрік тілі", "Түрк тили", "Туркӣ"], ru: ["Яя", "Rus tili", "Русский", "Rusça", "Russian", "Орыс тілі", "Орус тили", "Русӣ"],
    ko: ["한", "Koreys tili", "Корейский", "Korece", "Korean", "Корей тілі", "Корей тили", "Кореягӣ"], de: ["ß", "Nemis tili", "Немецкий", "Almanca", "German", "Неміс тілі", "Немис тили", "Олмонӣ"],
    fr: ["Çç", "Fransuz tili", "Французский", "Fransızca", "French", "Француз тілі", "Француз тили", "Фаронсавӣ"], es: ["Ññ", "Ispan tili", "Испанский", "İspanyolca", "Spanish", "Испан тілі", "Испан тили", "Испанӣ"],
    it: ["Èè", "Italyan tili", "Итальянский", "İtalyanca", "Italian", "Итальян тілі", "Италиян тили", "Итолиёӣ"], pt: ["Ãã", "Portugal tili", "Португальский", "Portekizce", "Portuguese", "Португал тілі", "Португал тили", "Португалӣ"],
    zh: ["中", "Xitoy tili", "Китайский", "Çince", "Chinese", "Қытай тілі", "Кытай тили", "Чинӣ"], ja: ["あ", "Yapon tili", "Японский", "Japonca", "Japanese", "Жапон тілі", "Жапон тили", "Ҷопонӣ"],
    uz: ["Oʻ", "Oʻzbek tili", "Узбекский", "Özbekçe", "Uzbek", "Өзбек тілі", "Өзбек тили", "Ӯзбекӣ"], pl: ["Łł", "Polyak tili", "Польский", "Lehçe", "Polish", "Поляк тілі", "Поляк тили", "Полякӣ"],
    fa: ["پ", "Fors tili", "Персидский", "Farsça", "Persian", "Парсы тілі", "Фарс тили", "Форсӣ"], hi: ["अ", "Hind tili", "Хинди", "Hintçe", "Hindi", "Хинди тілі", "Хинди тили", "Ҳиндӣ"] };
  function onaIdx(til) { for (var k = 0; k < ONA.length; k++) if (ONA[k][0] === til) return k; return 0; }
  function kursNomi(k, til) { if (ONA2[til]) return ONA2[til].kurs[k]; var i = [0, 1, 2, 3, 4, 5, 6][onaIdx(til || "uz")]; var n = TILLAR[k][1 + i]; return (til || "uz") === "uz" ? (S.alifbo === "kirill" ? kirill(n) : n) : n; }
  function kursBor(k, til) { return window.TILBIL_OCHIQ.indexOf(k) >= 0 && k !== til; }
  var tanOna = null; // tanlash oynasida vaqtincha belgilangan ona tili
  function kursKartalar() {
    var til = tanOna || S.til || "uz", o = ONA[onaIdx(til)];
    return '<div class="kurs-tanlov k2"><div class="k2-sarl">' + o[2] + '</div><div class="k2-ona">' + ONA.map(function (x) { return '<button data-ona="' + x[0] + '" class="' + (x[0] === til ? "on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>' +
      '<div class="k2-sarl">' + o[3] + '</div><div class="k2-til">' + Object.keys(TILLAR).filter(function (k) { return kursBor(k, til); }).map(function (k) {
        var on = KURS === k && (S.til || "uz") === til;
        return '<button class="kurs-karta' + (on ? " on" : "") + '" data-kurs="' + k + '" data-til="' + til + '"><span class="kurs-kod">' + TILLAR[k][0] + '</span><b>' + kursNomi(k, til) + '</b></button>'; }).join("") + '</div></div>';
  }
  function kursKartaUlash(keyin) {
    $$("[data-ona]").forEach(function (b) { b.onclick = function () { tanOna = b.getAttribute("data-ona"); var y = el(kursKartalar()); $(".kurs-tanlov").replaceWith(y); kursKartaUlash(keyin); }; });
    $$(".kurs-karta").forEach(function (b) { b.onclick = function () {
      var k = b.getAttribute("data-kurs"), til = b.getAttribute("data-til");
      if (k !== KURS || ((EN || ["uz", "ru", "tr", "en"].indexOf(til) < 0) && til !== S.til)) return kursgaOt(k, til);
      tanOna = null;
      tilQoy(til); keyin();
    }; });
  }
  function kurslarOyna() {
    tanOna = null;
    var p = el('<div class="parda"><div class="varaq kurslar-oyna"><h3>' + t("Kursni tanlang") + '</h3><small>' + t("Har bir kursda taraqqiyot alohida saqlanadi.") + '</small>' + kursKartalar() + '</div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    kursKartaUlash(function () { yopModal(); chiz(); });
    orqaga = function () { yopModal(); return true; };
  }
  function kirishEkran(q) {
    var bosh2 = S.til === "uz" ? 3 : 0;
    var oldingiQ = q === 3 ? 0 : q === 4 ? bosh2 : q === 5 ? (EN ? bosh2 : 4) : q - 1;
    orqaga = q > 0 ? function () { kirishEkran(oldingiQ); return true; } : null;
    var tugmaMatn = t("Davom etish"), html;
    if (q === 0) {
      if (!S.til) S.til = "uz";
      html = '<div class="ekran kirish"><div class="logo-katta">' + LOGO_SVG +
        '<div class="nom">TilBil</div><p>' + t("Tillarni oʻyin orqali, internetsiz oʻrganing!") + '</p></div>' +
        // Kurs tanlash: har bir karta oʻz tilida yozilgan — «qaysi tilda oʻrganaman → nimani oʻrganaman»
        kursKartalar() +
        '<button class="tugma" id="keyingi">' + t("Boshlash") + '</button></div>';
    } else if (q === 1) {
      html = '<div class="ekran"><div class="kirish"><div class="qadamlar"><i class="on"></i><i></i><i></i><i></i></div>' +
        '<h1>' + t("Ona tilingiz qaysi?") + '</h1>' +
        tanlov("uz", "UZ", "Oʻzbekcha", true, S.anaTil === "uz") +
        tanlov("tr", "TR", "Türkçe", false) + tanlov("en", "EN", "English", false) +
        '</div><div class="pastki"><button class="tugma" id="keyingi">' + tugmaMatn + '</button></div></div>';
    } else if (q === 2) {
      html = '<div class="ekran"><div class="kirish"><div class="qadamlar"><i class="on"></i><i class="on"></i><i></i><i></i></div>' +
        '<h1>' + t("Qaysi tilni oʻrganmoqchisiz?") + '</h1>' +
        tanlov("ar", '<span class="ar">ع</span>', "Arab tili", true, S.oTil === "ar") +
        tanlov("tr", "TR", "Turk tili", false) + tanlov("en", "EN", "Ingliz tili", false) +
        '</div><div class="pastki"><button class="tugma" id="keyingi">' + tugmaMatn + '</button></div></div>';
    } else if (q === 5) {
      html = '<div class="ekran"><div class="kirish"><div class="qadamlar"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div>' +
        '<h1>' + t("Kunlik maqsadingiz qanday?") + '</h1>' + maqsadTanlovlar() +
        '</div><div class="pastki"><button class="tugma" id="keyingi">' + tugmaMatn + '</button></div></div>';
    } else if (q === 4) {
      html = '<div class="ekran"><div class="kirish"><div class="qadamlar"><i class="on"></i><i class="on"></i><i class="on"></i><i class="on"></i></div>' +
        '<h1>' + t("Arab tilini qanchalik bilasiz?") + '</h1>' +
        [["0", "sprout", "Umuman bilmayman", "Harflardan boshlaymiz (Pre-A1)"],
         ["1", "a-large-small", "Harflarni bilaman, oʻqiy olaman", "Birinchi soʻzlardan boshlaymiz (A1)"],
         ["2", "message-circle", "Oddiy soʻz va gaplarni bilaman", "Qisqa test, keyin A1+ dan davom etamiz"],
         ["3", "messages-square", "Suhbatlasha olaman", "Qisqa test, keyin suhbatlarga (A2) oʻtamiz"]].map(function (x) {
          return '<button class="tanlov daraja-tanlov' + (String(S.boshDaraja) === x[0] ? " tanlangan" : "") + '" data-d="' + x[0] + '"><span class="bayroq">' + ik(x[1]) + '</span><span>' +
            t(x[2]) + '<small>' + t(x[3]) + '</small></span></button>';
        }).join("") +
        '</div><div class="pastki"><button class="tugma" id="keyingi">' + tugmaMatn + '</button></div></div>';
    } else {
      html = '<div class="ekran"><div class="kirish"><div class="qadamlar"><i class="on"></i><i class="on"></i><i class="on"></i><i></i></div>' +
        '<h1>' + t("Qaysi alifboda yozilsin?") + '</h1>' +
        '<button class="tanlov' + (S.alifbo === "lotin" ? " tanlangan" : "") + '" data-a="lotin"><span class="bayroq">Aa</span>Lotin (Oʻzbekcha)</button>' +
        '<button class="tanlov' + (S.alifbo === "kirill" ? " tanlangan" : "") + '" data-a="kirill"><span class="bayroq">Аа</span>Кирилл (Ўзбекча)</button>' +
        '</div><div class="pastki"><button class="tugma" id="keyingi">' + tugmaMatn + '</button></div></div>';
    }
    if (q === 6) return eslatmaEkran(function () { darajaQoy(S.boshDaraja); }, function () { kirishEkran(5); });
    app.innerHTML = html;
    kursKartaUlash(function () { kirishEkran(0); });
    $$(".tanlov[data-a]").forEach(function (b) {
      b.onclick = function () { S.alifbo = b.getAttribute("data-a"); saqla(); kirishEkran(3); };
    });
    $$(".tanlov[data-d]").forEach(function (b) {
      b.onclick = function () { S.boshDaraja = +b.getAttribute("data-d"); saqla(); kirishEkran(4); };
    });
    $$(".tanlov[data-m]").forEach(function (b) {
      b.onclick = function () { S.maqsad = +b.getAttribute("data-m"); saqla(); kirishEkran(5); };
    });
    $$(".tanlov.yopiq").forEach(function (b) {
      b.onclick = function () { xabar("hourglass", t("Tez kunda!"), t("Bu til hozircha tayyorlanmoqda. Hozircha Oʻzbekcha → Arabcha mavjud.")); };
    });
    $("#keyingi").onclick = function () {
      if (EN && q !== 6) S.boshDaraja = 0; // ingliz kursi: hozircha A1 dan boshlanadi
      if (q === 0 || q === 2) return kirishEkran(S.til === "uz" ? 3 : EN ? 5 : 4);
      if (q === 3) return kirishEkran(EN ? 5 : 4);
      if (q < 4) return kirishEkran(q + 1);
      if (S.boshDaraja == null) return xabar("mouse-pointer-click", t("Bittasini tanlang"), t("Darajangizni tanlang, shunga qarab darslarni moslaymiz."));
      if (q === 4) return kirishEkran(5);
      if (q === 5) return kirishEkran(6);
      darajaQoy(S.boshDaraja);
    };
  }
  // ===== Eslatma soʻrash ekrani (telefon koʻrinishida bildirishnoma namunasi) =====
  var ESLATMA_MATN = [["Dars vaqti!", "Bugun 5 daqiqa ajrating, bir nechta yangi soʻz oʻrganamiz."],
    ["Doska tayyor!", "Qani, bitta dars — bir nechta yangi soʻz. Atigi 5 daqiqa!"],
    ["Seriyangizni saqlang!", "Bugungi darsni hali qilmadingiz. Atigi 5 daqiqa kifoya."]];
  function eslatmaEkran(davomi, ortga) {
    var v = (S.eslatmaVaqt || "19:00").split(":"), daq = (+v[0]) * 60 + (+v[1] || 0);
    var nm = ESLATMA_MATN[Math.floor(Math.random() * ESLATMA_MATN.length)];
    function vaqt() { return ("0" + Math.floor(daq / 60)).slice(-2) + ":" + ("0" + daq % 60).slice(-2); }
    app.innerHTML = '<div class="ekran eslatma-ekran"><div class="es-bosh">' + (ortga ? '<button class="yop" id="es-ortga">' + ik("chevron-left") + '</button>' : '<span></span>') +
      '<div class="es-chiziq"><i></i></div></div>' +
      '<h1>' + t("Darsni eslatib turaylikmi?") + '</h1><p class="es-izoh">' + t("Soatni tanlang, aynan shu paytda eslatamiz.") + '</p>' +
      '<div class="es-telefon"><div class="es-kamera"></div><div class="es-soat" id="es-s1">' + vaqt() + '</div>' +
        '<div class="es-bildirish"><div class="es-ikon">' + LOGO_SVG + '</div><div class="es-bm"><div class="es-bq"><b>TilBil</b><small>' + t("hozir") + '</small></div>' +
        '<strong>' + esc(t(nm[0])) + '</strong><span>' + esc(t(nm[1])) + '</span></div></div></div>' +
      '<div class="es-past"><div class="es-tanlov"><button class="es-pm" id="es-minus">' + ik("minus") + '</button><b id="es-s2">' + vaqt() + '</b><button class="es-pm" id="es-plus">' + ik("plus") + '</button></div>' +
      '<button class="tugma" id="es-ha"></button><button class="havola-kichik es-keyin" id="es-keyin">' + t("Keyinroq") + '</button></div></div>';
    function yangila() { $("#es-s1").textContent = $("#es-s2").textContent = vaqt(); $("#es-ha").textContent = vaqt() + " " + t("da eslating").toUpperCase(); }
    yangila();
    $("#es-minus").onclick = function () { daq = (daq - 30 + 1440) % 1440; yangila(); };
    $("#es-plus").onclick = function () { daq = (daq + 30) % 1440; yangila(); };
    $("#es-ha").onclick = function () {
      S.eslatma = true; S.eslatmaVaqt = vaqt(); S.eslatmaSorildi = true; saqla();
      try { if (window.Android && Android.eslatma) Android.eslatma(true, Math.floor(daq / 60), daq % 60); } catch (e) {}
      davomi();
    };
    $("#es-keyin").onclick = function () { S.eslatmaSorildi = true; saqla(); davomi(); };
    if (ortga) $("#es-ortga").onclick = ortga;
    orqaga = ortga ? function () { ortga(); return true; } : function () { S.eslatmaSorildi = true; saqla(); davomi(); return true; };
  }
  var MAQSADLAR = [[10, "Yengil", "5 daqiqa"], [20, "Oddiy", "10 daqiqa"], [30, "Jiddiy", "15 daqiqa"], [50, "Kuchli", "20+ daqiqa"]];
  function maqsadTanlovlar() {
    return MAQSADLAR.map(function (m) {
      return '<button class="tanlov maqsad-tanlov' + (S.maqsad === m[0] ? " tanlangan" : "") + '" data-m="' + m[0] + '"><span class="bayroq">' + ik("target") + '</span><span>' +
        t(m[1]) + '<small>' + t(m[2]) + " · " + m[0] + ' XP</small></span></button>';
    }).join("");
  }
  function maqsadOyna() {
    var p = el('<div class="parda"><div class="varaq"><div class="maqsad-katta">' + maqsadHalqa() + '<b>' + bugungiXp() + '/' + S.maqsad + '</b></div>' +
      '<h3>' + t("Kunlik maqsad") + '</h3><p>' + (bugungiXp() >= S.maqsad ? t("Bugungi maqsad bajarildi! Ajoyib.") : t("Bugun yana ") + (S.maqsad - bugungiXp()) + t(" XP toʻplang.")) +
      '</p>' + maqsadTanlovlar() + haftaGrafik() + '<button class="tugma oq" id="yop-m">' + t("Yopish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $$("[data-m]", p).forEach(function (b) { b.onclick = function () { S.maqsad = +b.getAttribute("data-m"); saqla(); yopModal(); chiz(); maqsadOyna(); }; });
    $("#yop-m", p).onclick = function () { yopModal(); };
    orqaga = function () { yopModal(); return true; };
  }
  function haftaGrafik() {
    var kunlar = ["Ya", "Du", "Se", "Ch", "Pa", "Ju", "Sh"], h = '<div class="hafta">', eng = S.maqsad;
    var qator = [];
    for (var k = 6; k >= 0; k--) { var d = new Date(Date.now() - k * 864e5); var kalit = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); qator.push([kunlar[d.getDay()], (S.xpKun || {})[kalit] || 0]); }
    qator.forEach(function (q) { eng = Math.max(eng, q[1]); });
    qator.forEach(function (q, i) {
      h += '<div class="kun' + (i === 6 ? " bugun" : "") + '"><div class="ustun"><i style="height:' + Math.round(100 * q[1] / eng) + '%" class="' + (q[1] >= S.maqsad ? "toldi" : "") + '"></i></div><small>' + t(q[0]) + '</small></div>';
    });
    return h + '</div>';
  }
  function birinchiDars(unitId) {
    for (var k = 0; k < DARSLAR.length; k++) if (String(D.units[DARSLAR[k].u].id) === String(unitId)) return k;
    return DARSLAR.length;
  }
  function darajaQoy(dj) {
    S.kirgan = true;
    if (dj >= 1) DARSLAR.forEach(function (x) {
      if (String(D.units[x.u].id).charAt(0) === "h") {
        S.tugagan[x.kalit] = true;
        D.units[x.u].darslar[x.d].forEach(function (id) { S.organilgan[id] = true; });
      }
    });
    saqla(); sahifa = "xarita"; chiz();
    if (dj >= 2) {
      var maqsad = dj === 2 ? birinchiDars(6) : birinchiDars("A2");
      xabar("notebook-pen", t("Darajani aniqlash testi"), t("12 ta savol. 3 ta xato qilsangiz, test tugaydi va oʻzingizga mos joydan boshlaysiz."),
        [[t("Testni boshlash"), "kok", function () { sakrashTesti(maqsad); }],
         [t("Keyinroq"), "oq", null]]);
    }
  }
  function tanlov(kod, bayroq, nom, ochiq, tanlangan) {
    return '<button class="tanlov' + (ochiq ? "" : " yopiq") + (tanlangan ? " tanlangan" : "") + '">' +
      '<span class="bayroq">' + bayroq + '</span>' + t(nom) +
      (ochiq ? "" : '<span class="yorliq">' + t("Tez kunda") + '</span>') + '</button>';
  }

  // --- Xarita ---
  var OFSET = [0, -60, -85, -60, 0, 60, 85, 60];
  function darsNomi(d) {
    var l = D.units[d.u].darslar[d.d], u = D.units[d.u];
    if (String(u.id).charAt(0) === "h") {
      return l.map(function (id) { return ITEM[id].ar; }).filter(function (x) { return x.length <= 2; }).slice(0, 4).join(" ") ||
        l.slice(0, 3).map(function (id) { return ITEM[id].ar; }).join(" ");
    }
    var n = t(ITEM[l[0]].uz);
    return n.length > 26 ? n.slice(0, 24) + "…" : n;
  }
  function yulduzlar(k) {
    var n = (S.yulduz || {})[k] || 0, h = "";
    for (var j = 1; j <= 3; j++) h += '<i class="' + (j <= n ? "on" : "") + '">' + ik("star") + '</i>';
    return '<div class="yulduz">' + h + '</div>';
  }
  var ARI = [0, 46, 92, 46, 0, -46, -92, -46]; // asalari uyasi zigzagi
  // tor ekranlarda (360px va kichik) zigzag biroz qisqaradi, yorliqlar ekrandan chiqmasin
  (function () { var w = Math.min(window.innerWidth || 400, screen.width || 400); if (w < 400) { var k = Math.max(0.6, (w - 130) / 270); ARI = ARI.map(function (x) { return Math.round(x * k); }); } })();
  // Duolingo kabi: har boʻlim oxirida mavzuga mos suhbat (hikoya) tuguni
  var BOLIM_SUHBAT = { "1": ["s1"], "2": ["s2", "s5"], "3": ["s4"], "4": ["s8"], "5": ["s15"], "6": ["s7", "s6"],
    "7": ["s10", "s11"], "8": ["s3"], "9": ["s9"], "10": ["s12", "s13", "s14"] };
  if (EN) BOLIM_SUHBAT = D.bolimSuhbat || {};
  var SUHBAT_BOLIM = [["A2", "Suhbatlar", "#E58A00"], ["A2+", "Suhbatlar", "#D9480F"], ["B1", "Safar va ish", "#1C7ED6"],
    ["B1+", "Hayot va jamiyat", "#0B7285"], ["B2", "Munozara", "#7048E8"], ["B2+", "Erkin fikr", "#AE3EC9"]];
  function mavzuIdx(id) { for (var k = 0; k < SH.mavzular.length; k++) if (SH.mavzular[k].id === id) return k; return -1; }
  function suhbatBitdi(id) { return (S.suhbatMashq || {})[id] >= 60 || !!(S.suhbatOtildi || {})[id]; }
  var ASAL = ["#FFC20E", "#F5A300", "#E89200"];
  function ariMavzu() { return !S.rang || S.rang === "yashil"; }
  function yolQur() {
    var bolimlar = [], k = 0;
    var ishlatilgan = {}; for (var b in BOLIM_SUHBAT) BOLIM_SUHBAT[b].forEach(function (id) { ishlatilgan[id] = 1; });
    D.units.forEach(function (u, ui) {
      var q = [], bosh = k, dm = u.darsMavzu || [];
      k += u.darslar.length;
      // mavzusiz (asosiy) darslar
      u.darslar.forEach(function (_, di) { if (!dm[di]) q.push({ tur: "d", i: bosh + di }); });
      // har bir suhbat oldidan uning soʻz darslari
      var mavzular = (BOLIM_SUHBAT[String(u.id)] || []).slice();
      if (u.sozlar) SH.mavzular.forEach(function (m) { if (m.cefr === u.cefr && mavzular.indexOf(m.id) < 0) mavzular.push(m.id); });
      mavzular.forEach(function (id) {
        ishlatilgan[id] = 1;
        u.darslar.forEach(function (_, di) { if (dm[di] === id) q.push({ tur: "d", i: bosh + di }); });
        var mi = mavzuIdx(id); if (mi >= 0) q.push({ tur: "s", m: mi });
      });
      maxsusQosh(q, u);
      q.push({ tur: "a", ui: ui });
      bolimlar.push({ nom: u.nom, cefr: u.cefr, rang: u.rang, raqam: bolimNomi(ui), qadam: q, kalit: String(u.id) });
    });
    SUHBAT_BOLIM.forEach(function (sb) {
      var q = [];
      var sn = 0;
      SH.mavzular.forEach(function (m, mi) {
        if (m.cefr !== sb[0] || ishlatilgan[m.id]) return;
        q.push({ tur: "s", m: mi });
        if (++sn % 3 === 0) q.push({ tur: "x", x: "radio", kalit: sb[0] + ":radio" + sn, m: mi }); // har 3 suhbatdan keyin radio
      });
      if (q.length) bolimlar.push({ nom: sb[1], cefr: sb[0], rang: sb[2], raqam: t("Suhbatlar"), qadam: q, kalit: sb[0] });
    });
    var tekis = [];
    // Arı mavzusi (standart sariq): boʻlimlar asal ranglarida; boshqa mavzuda — oʻz rang-barang ranglari
    if (ariMavzu()) bolimlar.forEach(function (bo, bi) { bo.rang = ASAL[bi % ASAL.length]; });
    bolimlar.forEach(function (bo, bi) { bo.qadam.forEach(function (q) { q.b = bi; q.n = tekis.length; tekis.push(q); }); });
    // maxsus tugun keyingi dars tugagan boʻlsa (eski foydalanuvchilar) — oʻtilgan hisoblanadi
    var keyingiD = null;
    for (var j = tekis.length - 1; j >= 0; j--) {
      if (tekis[j].tur === "d") keyingiD = tekis[j].i;
      else if (tekis[j].tur === "x" || tekis[j].tur === "k") tekis[j].keyingi = keyingiD;
    }
    return { bolimlar: bolimlar, tekis: tekis };
  }
  var MAXSUS = {
    mik: { ikon: "mic", nom: "Talaffuz mashqi", izoh: "Soʻzlarni eshiting va oʻzingiz aytib koʻring" },
    tingla: { ikon: "headphones", nom: "Tinglash mashqi", izoh: "Faqat quloq bilan: eshiting va toping" },
    takror: { ikon: "dumbbell", nom: "Takrorlash", izoh: "Boʻlim soʻzlarini mustahkamlang" },
    sapan: { ikon: "target", nom: "Sapan oʻyini", izoh: "Soʻzni eshiting va sapan bilan toʻgʻri taxtachaga otib tegizing" },
    radio: { ikon: "radio", nom: "TilBil radio", izoh: "Yozuvsiz, faqat quloq bilan tinglang — keyin savollar boʻladi" }
  };
  function maxsusQosh(q, u) {
    var harf = String(u.id).charAt(0) === "h";
    function sozlarGacha(k) {
      var r = [];
      for (var j = 0; j < k; j++) if (q[j].tur === "d") { var dd = DARSLAR[q[j].i]; r = r.concat(D.units[dd.u].darslar[dd.d]); }
      return r;
    }
    var hammasi = sozlarGacha(q.length);
    if (harf) {
      q.push({ tur: "x", x: "sapan", kalit: u.id + ":sapan", ids: hammasi });
      q.push({ tur: "x", x: "mik", kalit: u.id + ":mik", ids: hammasi });
      q.push({ tur: "k", kalit: u.id + ":k" });
      return;
    }
    var oxirgiS = -1; q.forEach(function (x, k) { if (x.tur === "s") oxirgiS = k; });
    var ovozli = hammasi.length && hammasi.every(ovBor);
    if (oxirgiS >= 0 && !EN) q.splice(oxirgiS + 1, 0, { tur: "x", x: "radio", kalit: u.id + ":radio", m: q[oxirgiS].m });
    var n = q.length, i1 = Math.max(1, Math.floor(n * 0.35)), i2 = Math.max(i1 + 1, Math.floor(n * 0.65));
    var mik = { tur: "x", x: "mik", kalit: u.id + ":mik", ids: sozlarGacha(i1) };
    var sapan = { tur: "x", x: "sapan", kalit: u.id + ":sapan", ids: sozlarGacha(i2) };
    q.splice(i2, 0, sapan, { tur: "k", kalit: u.id + ":k" });
    if (ovozli) q.splice(i1, 0, mik);
    if (ovozli) q.push({ tur: "x", x: "tingla", kalit: u.id + ":tingla", ids: hammasi });
    q.push({ tur: "x", x: "takror", kalit: u.id + ":takror", ids: hammasi });
  }
  function maxsusBitdi(q) { return !!(S.maxsus || {})[q.kalit] || (q.keyingi != null && !!S.tugagan[DARSLAR[q.keyingi].kalit]); }
  function maxsusBoshla(q) {
    var ids = (q.ids || []).filter(function (id) { return ITEM[id]; });
    if (!ids.length) return xabar("info", t("Hali soʻz yoʻq"), t("Avval bu boʻlimdagi darslarni oʻting."));
    var tanlov = aralash(ids), m;
    if (q.x === "mik") {
      m = tanlov.filter(ovBor).slice(0, 6).map(function (id) { return { tur: "talaffuz", id: id }; });
    } else if (q.x === "tingla") {
      m = tanlov.slice(0, 10).map(function (id) {
        var tur = !S.ovoz ? "ar2uz" : (Math.random() < 0.3 && id.slice(0, 2) !== "h_" && yozsaBoladi(ITEM[id])) ? "yoz" : "tingla";
        return { tur: tur, id: id };
      });
    } else {
      m = tanlov.slice(0, 12).map(function (id) {
        var r = Math.random(), tur = r < 0.25 ? "ar2uz" : r < 0.5 ? "uz2ar" : r < 0.7 ? "tingla" : r < 0.85 ? "yoz" : "tartib";
        if (tur === "tartib" && !kopSozli(ITEM[id])) tur = "uz2ar";
        if (tur === "yoz" && (id.slice(0, 2) === "h_" || !yozsaBoladi(ITEM[id]))) tur = "ar2uz";
        if (yakkaHarf(id) && Math.random() < 0.4) tur = "shakl";
        return { tur: tur, id: id };
      });
      if (ids.length >= 4) m.splice(Math.floor(m.length / 2), 0, { tur: "juft", ids: tanlov.slice(0, 4) });
    }
    yurakTikla();
    m = tayyorla(m, ids.concat(Object.keys(S.organilgan).filter(function (id) { return ITEM[id]; }).slice(0, 80)));
    L = { i: -1, takror: true, rejim: "maxsus", maxsus: q.kalit, navbat: m, jami: m.length, bajarildi: 0, xato: 0, javob: null };
    mashqChiz();
  }
  function sandiqOch(q, ochiq) {
    if (!ochiq) return xabar("lock", t("Sandiq hali yopiq"), t("Sandiqqacha boʻlgan darslarni tugating — ichida elmas bor!"));
    if (maxsusBitdi(q)) return xabar("gem", t("Sandiq ochilgan"), t("Bu sandiqni allaqachon ochgansiz."));
    var urug = 0; for (var c = 0; c < q.kalit.length; c++) urug += q.kalit.charCodeAt(c);
    var olindi = 10 + (urug % 3) * 5;
    S.maxsus = S.maxsus || {}; S.maxsus[q.kalit] = true; S.elmas = (S.elmas || 0) + olindi; saqla();
    effekt("maqsad"); titrat([20, 40, 20]);
    xabar("gem", t("Sandiq ochildi!"), '<div class="sandiq-katta">' + SANDIQ_SVG(true) + '</div><b class="sandiq-mukofot">+' + olindi + ' ' + t("elmas") + '</b>',
      [[t("Ajoyib!"), "", function () { chiz.birinchi = false; chiz(); }]]);
  }
  function SANDIQ_SVG(ochiq) {
    return '<svg class="sandiq-svg" viewBox="0 0 100 90">' +
      (ochiq ? '<path d="M14 30 L22 6 H78 L86 30 Z" fill="#B06A1E"/><path d="M20 28 L26 10 H74 L80 28 Z" fill="#7A4510"/>' +
        '<g class="uchqun"><circle cx="34" cy="20" r="3" fill="#7FE0FF"/><circle cx="52" cy="14" r="4" fill="#1CB0F6"/><circle cx="66" cy="22" r="3" fill="#7FE0FF"/></g>'
        : '<path d="M12 40 Q12 14 50 14 Q88 14 88 40 Z" fill="#FFC800"/><path d="M12 40 Q12 14 50 14 Q88 14 88 40 Z" fill="none" stroke="#E5A100" stroke-width="3"/>' +
          '<rect x="42" y="14" width="16" height="26" fill="#E5A100"/>') +
      '<rect x="10" y="38" width="80" height="46" rx="8" fill="#FFC800"/><rect x="10" y="38" width="80" height="46" rx="8" fill="none" stroke="#E5A100" stroke-width="3"/>' +
      '<rect x="18" y="46" width="64" height="30" rx="4" fill="#B06A1E"/><rect x="42" y="38" width="16" height="46" fill="#E5A100"/>' +
      '<rect x="44" y="44" width="12" height="14" rx="3" fill="#7A4510"/><circle cx="50" cy="50" r="2.5" fill="#FFC800"/></svg>';
  }
  function qadamBitdi(q) { return q.tur === "x" || q.tur === "k" ? maxsusBitdi(q) : q.tur === "a" ? true : q.tur === "d" ? !!S.tugagan[DARSLAR[q.i].kalit] : suhbatBitdi(SH.mavzular[q.m].id); }
  function joriyQadam(Y) { for (var k = 0; k < Y.tekis.length; k++) if (!qadamBitdi(Y.tekis[k])) return k; return Y.tekis.length; }
  // sakrash testidan keyin: yetib kelingan joydan oldingi suhbatlar ham oʻtilgan hisoblanadi
  function suhbatlarniOtkaz(darsI) {
    var Y = yolQur(), chek = Y.tekis.length;
    if (darsI < DARSLAR.length) { for (var k = 0; k < Y.tekis.length; k++) if (Y.tekis[k].tur === "d" && Y.tekis[k].i === darsI) { chek = k; break; } }
    else { for (var j = Y.tekis.length - 1; j >= 0; j--) if (Y.tekis[j].tur === "d") { chek = j + 1; break; }
      while (chek < Y.tekis.length && Y.tekis[chek].tur === "s" && SUHBAT_BOLIM.every(function (sb) { return sb[0] !== SH.mavzular[Y.tekis[chek].m].cefr; })) chek++; }
    S.suhbatOtildi = S.suhbatOtildi || {};
    for (var n = 0; n < chek; n++) if (Y.tekis[n].tur === "s") S.suhbatOtildi[SH.mavzular[Y.tekis[n].m].id] = true;
  }
  function yolKochir() {
    // alifbo kengaytirilishi va «Raqamlar» qoʻshilishidan oldingi foydalanuvchilar: alifbodan keyingi darsni oʻtgan boʻlsa — yangi darslar ham oʻtilgan
    if (!S.alifboV2) {
      S.alifboV2 = 1;
      var keyin = Object.keys(S.tugagan).some(function (k) { return !/^(h|r)\d/.test(k); });
      if (keyin) DARSLAR.forEach(function (x) { var id = String(D.units[x.u].id); if (/^(h|r)\d/.test(id)) S.tugagan[x.kalit] = true; });
      saqla();
    }
    // suhbat tugunlari qoʻshilishidan oldingi foydalanuvchilar: oʻtgan darslaridan oldingi suhbatlar ochiq hisoblanadi
    if (S.yolV === 1) return;
    S.yolV = 1;
    var bor = Object.keys(S.tugagan).some(function (k) { return k.charAt(0) !== "h"; });
    if (bor) suhbatlarniOtkaz(joriyIndeks());
    saqla();
  }
  // ---------- Sapan oʻyini (Angry Birds uslubida): ovoz → toʻgʻri nishonga petek tosh otish ----------
  function sapanHovuz(berilgan) {
    var ids = (berilgan && berilgan.length ? berilgan : Object.keys(S.organilgan || {})).filter(function (id) { return ITEM[id]; });
    if (ids.length < 8) { // hali kam oʻrganilgan boʻlsa — birinchi darslardan
      [].concat.apply([], D.units.slice(0, 2).map(function (u) { return [].concat.apply([], u.darslar); })).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
    }
    return ids.filter(function (id) { var a = ITEM[id].ar || ""; return a.length <= 16 && a.split(" ").length <= 2; });
  }
  // Oʻyinning oʻzi sapan/index.html da (Harf Sapani ilovasi asosida). opts: { ids, kalit: "e1:sapan", raund: 6 } — xaritadagi tugun; { harf: true } — faqat 28 harf; boʻsh — erkin mashq
  function sapanOyin(opts) {
    opts = opts || {};
    var hovuz = opts.harf ? D.items.filter(function (x) { return x.harfnom; }).map(function (x) { return x.id; }) : sapanHovuz(opts.ids);
    if (hovuz.length < 4) return xabar("target", t("Hali soʻz kam"), t("Avval bir nechta dars oʻting."), [[t("Yopish"), "oq", null]]);
    var qaytish = sahifa, navbat = aralash(hovuz.slice()).slice(0, 40), chalg = {}, soz = {}, barcha = Object.keys(ITEM).filter(function (x) { return ITEM[x].ar.length <= 16; });
    if (!opts.harf) navbat.forEach(function (id) { chalg[id] = chalgituvchi(id, 3, barcha, "ar"); });
    function qosh(id) { soz[id] = [ITEM[id].ar, t(ITEM[id].uz)]; }
    hovuz.forEach(qosh); Object.keys(chalg).forEach(function (k) { chalg[k].forEach(qosh); });
    app.innerHTML = '<div class="sp-oyna"></div>';
    var fr = document.createElement("iframe"); fr.title = t("Sapan oʻyini");
    fr.name = JSON.stringify({ soz: soz, hovuz: hovuz, navbat: navbat, chalg: chalg, harf: !!opts.harf, kurs: KURS, til: (S.til || "uz") === "uz" && S.alifbo === "kirill" ? "uz-Cyrl" : S.til || "uz",
      raund: opts.raund || 10, mini: !opts.kalit, ovoz: !!S.ovoz && navbat.every(ovBor), effekt: !!S.effekt, titroq: !!S.titroq, qora: document.body.classList.contains("qora"), tort: t("Ekranga bosing, toshni orqaga torting va qoʻyib yuboring") });
    fr.src = "sapan/index.html"; $(".sp-oyna").appendChild(fr);
    function tozala() { window.removeEventListener("message", kel); orqaga = null; if (audio) try { audio.pause(); } catch (e) {} }
    function orqa() { fr.contentWindow.postMessage("orqaga", "*"); return true; }
    function kel(e) {
      if (e.source !== fr.contentWindow || !e.data || !e.data.sapan) return;
      if (e.data.t === "ovoz") oyna(e.data.id);
      else if (e.data.t === "tugadi") { tozala(); yakun(e.data.togri, e.data.jami); }
      else if (e.data.t === "chiq") xabar("door-open", t("Chiqib ketasizmi?"), t("Bu oʻyindagi natijangiz saqlanmaydi."), [[t("Oʻyinda qolish"), "", function () { orqaga = orqa; }], [t("Chiqish"), "oq", function () { tozala(); sahifa = qaytish; chiz(); }]]);
    }
    window.addEventListener("message", kel); orqaga = orqa;
    function yakun(togri, jami) {
      var RK = opts.harf ? "sapanRekordHarf" : "sapanRekord", xp = Math.min(jami, togri), rek = S[RK] || 0, yangiRek = togri > rek && !opts.kalit;
      if (yangiRek) S[RK] = togri;
      if (opts.kalit) { S.maxsus = S.maxsus || {}; S.maxsus[opts.kalit] = true; }
      var mq = xp > 0 ? xpQosh(xp) : false; seriyaUzayt();
      saqla(); effekt(mq ? "maqsad" : "yakun");
      app.innerHTML = '<div class="yakun-ekran sp-yakun">' + ik("trophy") + '<h2>' + t("Oʻyin tugadi!") + '</h2>' +
        '<div class="sp-natija"><div><b>' + togri + '/' + jami + '</b><small>' + t("toʻgʻri") + '</small></div><div><b>+' + xp + '</b><small>XP</small></div>' +
        (opts.kalit ? "" : '<div><b>' + Math.max(rek, togri) + '</b><small>' + t("rekord") + '</small></div>') + '</div>' +
        (yangiRek && rek > 0 ? '<p class="sp-rek">' + ik("crown") + ' ' + t("Yangi rekord!") + '</p>' : "") +
        '<button class="tugma" id="sp-yana">' + t("Yana oʻynash") + '</button><button class="tugma oq" id="sp-uy">' + t("Davom etish") + '</button></div>';
      function uyga() { orqaga = null; sahifa = qaytish; chiz(); }
      orqaga = function () { uyga(); return true; };
      $("#sp-yana").onclick = function () { sapanOyin(opts); };
      $("#sp-uy").onclick = uyga;
    }
  }
  // Mashq boʻlimi: oʻyin va erkin mashqlar — darsdan tashqari oʻzini rivojlantirish
  function mashqBolim() {
    var org = Object.keys(S.organilgan || {}).filter(function (id) { return ITEM[id]; });
    var srs = muddatiKelgan().length, xato = (S.xatolar || []).length;
    var K = [
      ["sapan", "img:sapan/ikon-soz.jpg", "Sapan oʻyini", "Eshitgan soʻzingizga sapan bilan oting", (S.sapanRekord ? t("Rekord") + ": " + S.sapanRekord : ""), "#FF9600"],
      ["harf", "img:sapan/ikon-harf.jpg", "Harflar sapani", "28 harf: harf nomini eshiting va toʻgʻrisiga oting", (S.sapanRekordHarf ? t("Rekord") + ": " + S.sapanRekordHarf : ""), "#2FA84F"],
      ["srs", "refresh-cw", "Takrorlash", "Unutilayotgan soʻzlarni yangilang", srs ? srs + " " + t("soʻz") : "", "#1CB0F6"],
      ["xato", "circle-x", "Xatolarim", "Xato qilgan soʻzlaringiz ustida ishlang", xato ? xato + " " + t("soʻz") : "", "#FF4B4B"],
      ["tingla", "headphones", "Tinglash mashqi", "Faqat quloq bilan: eshiting va toping", "", "#CE82FF"],
      ["mik", "mic", "Talaffuz mashqi", "Soʻzlarni eshiting va oʻzingiz aytib koʻring", "", "#58CC02"]
    ].filter(function (x) { return (x[0] !== "harf" || !EN) && !((x[0] === "tingla" || x[0] === "mik") && JIM); });
    var html = '<div class="ekran">' + yuqoriPanel() + '<div class="sahifa"><h2>' + t("Mashq") + '</h2><div class="mq-royxat">' +
      '<p class="izoh-matn">' + t("Darslardan tashqari oʻzingizni rivojlantiring — har bir mashq XP beradi.") + '</p>' +
      K.map(function (x) {
        return '<button class="mq-karta" data-m="' + x[0] + '"><span class="mq-ikon" style="background:' + x[5] + '">' + (x[1].slice(0, 4) === "img:" ? '<img src="' + x[1].slice(4) + '" alt="">' : ik(x[1])) + '</span>' +
          '<span class="mq-matn"><b>' + t(x[2]) + '</b><small>' + t(x[3]) + '</small>' + (x[4] ? '<em>' + x[4] + '</em>' : "") + '</span>' + ik("chevron-right") + '</button>';
      }).join("") + '</div></div>' + menyu() + '</div>';
    app.innerHTML = html; menyuUlash();
    $$(".mq-karta").forEach(function (b) {
      b.onclick = function () {
        var m = b.getAttribute("data-m");
        if (m === "sapan") return sapanOyin();
        if (m === "harf") return sapanOyin({ harf: true });
        if (m === "srs") return darsniBoshla(-1, true, "srs");
        if (m === "xato") return darsniBoshla(-1, true, "xato");
        if (!org.length) return xabar("info", t("Hali soʻz yoʻq"), t("Avval bir nechta dars oʻting."));
        maxsusBoshla({ x: m, kalit: "mashq:" + m, ids: org });
      };
    });
  }
  function xaritaEkran() {
    yolKochir();
    var Y = yolQur(), jq = joriyQadam(Y), joriy = joriyIndeks();
    // daraja tanlash satri: har bir darajaning foizi
    var DAR = [["0", "Pre-A1"], ["A1", "A1"], ["A2", "A2"], ["B1", "B1"], ["B2+", "B2"]];
    function darajaGuruh(c) { c = String(c || ""); return c.indexOf("Pre") === 0 ? "0" : c.indexOf("A1") === 0 ? "A1" : c.indexOf("A2") === 0 ? "A2" : c.indexOf("B1") === 0 ? "B1" : "B2+"; }
    DAR = DAR.filter(function (d) { return Y.bolimlar.some(function (bo) { return darajaGuruh(bo.cefr) === d[0]; }); }); // kursda bor darajalar
    var darHtml = '<div class="daraja-satr" id="daraja-satr">' + DAR.map(function (d) {
      var jami = 0, bitdi = 0, birinchi = -1;
      Y.bolimlar.forEach(function (bo, bi) {
        if (darajaGuruh(bo.cefr) !== d[0]) return;
        if (birinchi < 0) birinchi = bi;
        bo.qadam.forEach(function (q) { if (q.tur === "a") return; jami++; if (qadamBitdi(q)) bitdi++; });
      });
      var f = jami ? Math.round(100 * bitdi / jami) : 0;
      return '<button class="dr-chip" data-g="' + d[0] + '" data-b="' + birinchi + '"' + (birinchi < 0 ? " disabled" : "") + '><b>' + d[0] + '</b><i style="--f:' + f + '%"></i></button>';
    }).join("") + '</div>';
    var html = '<div class="ekran">' + yuqoriPanel() + darHtml +
      '<div class="modul" id="modul"><div class="m-matn"><small id="m-raqam"></small><b id="m-nom"></b>' +
      '<div class="m-bar"><div id="m-tola"></div></div></div><div class="m-foiz" id="m-foiz"></div><button class="ql-tugma" id="ql-b" aria-label="Qoʻllanma">' + ik("book-open-text") + '</button></div><div class="xarita">';
    Y.bolimlar.forEach(function (bo, bi) {
      html += '<div class="ajrat" data-u="' + bi + '"><span>' + bo.raqam + " · " + esc(t(bo.nom)) + " " + cefrBelgi(bo.cefr) + '</span></div><div class="uya">';
      bo.qadam.forEach(function (q) {
        var n = q.n, holat = qadamBitdi(q) ? "tugagan" : n === jq ? "joriy" : "yopiq";
        var x = ARI[n % ARI.length], chap = x > 0 || (x === 0 && n % 8 === 0), ichi, yorliq, rang = bo.rang, kls = "";
        if (q.tur === "a") {
          var ua = D.units[q.ui], afs = (S.afsona || {})[ua.id], och = unitTugadi(q.ui);
          holat = afs ? "tugagan" : och ? "ochiq" : "yopiq"; kls = " afsona-tugun" + (afs ? " oltin" : ""); rang = afs ? "#FFC800" : "#9B6BFF";
          ichi = holat === "yopiq" ? ik("lock") : ik("crown");
          yorliq = '<small>' + ik("crown") + ' ' + t("Afsonaviy") + '</small><b>' + t("Boʻlim sinovi") + '</b>' +
            (afs ? '<div class="xp-y oltin-y">' + ik("crown") + ' ' + t("Afsonaviy!") + '</div>' : och ? '<div class="xp-y">' + ik("zap") + ' +40 XP</div>' : '<div class="qulf">' + ik("lock") + ' ' + t("Qulflangan") + '</div>');
        } else if (q.tur === "d") {
          var d = DARSLAR[q.i], u = D.units[d.u], harf = String(u.id).charAt(0) === "h";
          if ((S.afsona || {})[u.id]) { kls = " oltin"; rang = "#FFC800"; }
          var sozDars = !!(u.darsMavzu || [])[d.d];
          ichi = harf ? '<span class="ar">' + ITEM[u.darslar[d.d][0]].ar + '</span>' : ik(sozDars ? "book-a" : "star");
          yorliq = '<small>' + (sozDars ? ik("book-a") + ' ' + t("Yangi soʻzlar") : tart(q.i + 1, "dars")) + '</small><b' + (harf ? ' class="ar"' : "") + '>' +
            (harf ? darsNomi(d) : esc(darsNomi(d))) + '</b>' +
            (holat === "tugagan" ? yulduzlar(d.kalit) : holat === "joriy" ? '<div class="xp-y">' + ik("zap") + ' +10 XP</div>' : '<div class="qulf">' + ik("lock") + ' ' + t("Qulflangan") + '</div>');
        } else if (q.tur === "x") {
          var mx = MAXSUS[q.x], rd = q.x === "radio";
          ichi = ik(mx.ikon); kls = rd ? " maxsus-tugun radio-tugun" : " maxsus-tugun";
          yorliq = '<small>' + ik(mx.ikon) + ' ' + t(rd ? "Radio" : "Mashq") + '</small><b>' + (rd ? esc(t(SH.mavzular[q.m].nom)) : t(mx.nom)) + '</b>' +
            (holat === "tugagan" ? '<div class="xp-y">' + ik("check") + '</div>' : holat === "joriy" ? '<div class="xp-y">' + ik("zap") + (rd ? ' +15 XP' : ' +5 XP') + '</div>' : '<div class="qulf">' + ik("lock") + ' ' + t("Qulflangan") + '</div>');
        } else if (q.tur === "k") {
          kls = " sandiq-tugun";
          ichi = SANDIQ_SVG(holat === "tugagan");
          yorliq = '<small>' + ik("gem") + ' ' + t("Mukofot") + '</small><b>' + t("Sandiq") + '</b>' +
            (holat === "tugagan" ? '<div class="xp-y">' + ik("check") + ' ' + t("Ochilgan") + '</div>' : holat === "joriy" ? '<div class="xp-y">' + ik("gem") + ' ' + t("Ochish") + '</div>' : '<div class="qulf">' + ik("lock") + ' ' + t("Qulflangan") + '</div>');
        } else {
          var m = SH.mavzular[q.m], foiz = (S.suhbatMashq || {})[m.id];
          kls = " suhbat-tugun"; rang = "#FFB800";
          ichi = ik("messages-square");
          yorliq = '<small>' + ik("message-circle") + ' ' + t("Suhbat") + '</small><b>' + esc(t(m.nom)) + '</b>' +
            (holat === "tugagan" ? '<div class="xp-y">' + (foiz ? ik("star") + " " + foiz + "%" : ik("check")) + '</div>' : holat === "joriy" ? '<div class="xp-y">' + ik("zap") + ' +16 XP</div>' : '<div class="qulf">' + ik("lock") + ' ' + t("Qulflangan") + '</div>');
        }
        html += '<div class="hq" style="transform:translateX(' + x + 'px)">' +
          (holat === "joriy" ? '<div class="boshlash-yorliq">' + t(q.tur === "s" || q.x === "radio" ? "Tinglash" : q.tur === "k" ? "Ochish" : "Boshlash") + '</div>' : "") +
          (q.tur === "k" ? '<button class="tugun ' + holat + kls + '" data-n="' + n + '">' + ichi :
          '<button class="tugun olti ' + holat + kls + '" data-n="' + n + '" style="--r:' + rang + ';--rq:' + qoraytir(rang) + ';--rm:' + matnRang(rang) + '"><span class="yon"></span><span class="yuz">' + ichi + '</span>') +
          (q.tur === "s" && holat === "tugagan" ? '<span class="tugun-belgi">' + ik("check") + '</span>' : "") + '</button>' +
          '<div class="hq-yorliq ' + (chap ? "chapda" : "ongda") + '">' + yorliq + '</div>' +'</div>';
      });
      html += '</div>';
    });
    if (jq >= Y.tekis.length) html += '<div class="bosh"><div class="bosh-ikon">' + ik("party-popper") + '</div>' + t("Barcha darslar va suhbatlarni tugatdingiz! Yangi boʻlimlar tez kunda qoʻshiladi.") + '</div>';
    html += '</div>' + menyu() + '</div>';
    app.innerHTML = html;
    menyuUlash();
    cefrUlash();
    $$(".tugun").forEach(function (b) {
      var q = Y.tekis[+b.getAttribute("data-n")];
      if (q.tur === "d") b.setAttribute("data-i", q.i);
      b.onclick = function () {
        var holat = b.classList.contains("yopiq") ? "yopiq" : b.classList.contains("joriy") ? "joriy" : "tugagan";
        if (q.tur === "a") return afsonaTaklif(q.ui);
        if (q.tur === "k") return sandiqOch(q, holat !== "yopiq");
        if (q.tur === "x") {
          var mx = MAXSUS[q.x];
          if (holat === "yopiq") return xabar("lock", t("Bu mashq hali yopiq"), t("Avval oldingi darslarni tugating."));
          if (q.x === "radio") return radioDars(q);
          return xabar(mx.ikon, t(mx.nom), t(mx.izoh) + (holat === "tugagan" ? "<br>" + t("Bu mashqni bajargansiz — yana takrorlashingiz mumkin.") : ""),
            [[t("Boshlash"), "", function () { q.x === "sapan" ? sapanOyin({ ids: q.ids, kalit: q.kalit, raund: 6 }) : maxsusBoshla(q); }], [t("Keyinroq"), "oq", null]]);
        }
        if (q.tur === "s") {
          if (holat !== "yopiq") return mavzuEkran(q.m, "xarita");
          return xabar("lock", t("Bu suhbat hali yopiq"), t("Avval oldingi dars va suhbatlarni tugating."),
            [[t("Baribir ochish"), "kok", function () { mavzuEkran(q.m, "xarita"); }], [t("Yopish"), "oq", null]]);
        }
        if (holat !== "yopiq") return darsVaraq(q.i, holat === "tugagan");
        if (q.i > joriy) return sakrashTaklif(q.i, joriy);
        var oldin = Y.tekis[jq];
        if (oldin && oldin.tur === "s") return xabar("message-circle", t("Avval suhbatni tinglang"), t("Bu darsdan oldin «") + esc(t(SH.mavzular[oldin.m].nom)) + t("» suhbati bor. Uni tinglab, mashqini bajaring."),
          [[t("Suhbatni ochish"), "kok", function () { mavzuEkran(oldin.m, "xarita"); }], [t("Keyinroq"), "oq", null]]);
        darsVaraq(q.i, false);
      };
    });
    var ajratlar = $$(".ajrat"), oxirgiU = -1, modulKalit = null;
    $("#ql-b").onclick = function () { if (modulKalit) qollanmaOyna(modulKalit); };
    function modulYangila() {
      var chegara = ($("#modul").getBoundingClientRect().bottom || 120) + 30, bi = 0;
      ajratlar.forEach(function (a) { if (a.getBoundingClientRect().top < chegara) bi = +a.getAttribute("data-u"); });
      if (bi === oxirgiU) return; oxirgiU = bi;
      var bo = Y.bolimlar[bi], asosiy = bo.qadam.filter(function (q) { return q.tur !== "a"; }), bitdi = asosiy.filter(qadamBitdi).length, foiz = Math.round(100 * bitdi / asosiy.length);
      modulKalit = bo.kalit; $("#ql-b").style.display = QL[bo.kalit] ? "" : "none";
      $("#modul").style.setProperty("--r", bo.rang); $("#modul").style.setProperty("--rq", qoraytir(bo.rang)); $("#modul").style.setProperty("--rm", matnRang(bo.rang));
      $("#m-raqam").innerHTML = bo.raqam + " " + cefrBelgi(bo.cefr);
      $("#m-nom").textContent = t(bo.nom);
      $("#m-tola").style.width = foiz + "%"; $("#m-foiz").textContent = foiz + "%";
      cefrUlash($("#modul"));
      var g = darajaGuruh(bo.cefr);
      $$(".dr-chip").forEach(function (c) { var on = c.getAttribute("data-g") === g; c.classList.toggle("faol", on); if (on) { c.style.setProperty("--rm", matnRang(bo.rang)); c.style.setProperty("--r", bo.rang); c.style.setProperty("--rq", qoraytir(bo.rang)); } });
    }
    $$(".dr-chip").forEach(function (c) {
      c.onclick = function () {
        var bi = +c.getAttribute("data-b"); if (bi < 0) return;
        var a = $('.ajrat[data-u="' + bi + '"]'); if (!a) return;
        var ust = $("#modul").getBoundingClientRect().bottom - ($("#modul").getBoundingClientRect().top - $("#daraja-satr").getBoundingClientRect().bottom);
        var nisbiy = a.getBoundingClientRect().top - ust - 4;
        window.scrollTo({ top: window.scrollY + nisbiy, behavior: Math.abs(nisbiy) > 2500 ? "auto" : "smooth" });
        setTimeout(modulYangila, 60);
        var g = c.getAttribute("data-g"), dk = darajaBoshi(g);
        if (dk > joriyIndeks()) setTimeout(function () { darajaOzgartir(g); }, 550);
      };
    });
    window.onscroll = function () { if (sahifa === "xarita" && $("#modul")) modulYangila(); };
    var j = $(".tugun.joriy");
    if (j && !chiz.birinchi) { chiz.birinchi = true; setTimeout(function () { j.scrollIntoView({ block: "center" }); modulYangila(); }, 50); }
    modulYangila();
  }
  // ochiq rang ustida toʻq matn, toʻq rang ustida oq matn
  function matnRang(hex) {
    var h = String(hex || "#000").replace("#", ""), r = parseInt(h.substr(0, 2), 16), g = parseInt(h.substr(2, 2), 16), b = parseInt(h.substr(4, 2), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) > 150 ? "#1E1E1E" : "#fff";
  }
  function qoraytir(hex) {
    var n = parseInt(hex.slice(1), 16), r = (n >> 16) * 0.8, g = ((n >> 8) & 255) * 0.8, b = (n & 255) * 0.8;
    return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
  }
  function darsVaraq(i, takror) {
    var d = DARSLAR[i], u = D.units[d.u];
    var p = el('<div class="parda"><div class="varaq"><h3>' + t(u.nom) + " — " + tart(d.d + 1, "dars") + '</h3><p>' +
      (takror ? t("Bu darsni tugatgansiz. Takrorlab, yana XP toʻplang!") : t("Yangi soʻzlar: ") + u.darslar[d.d].length) +
      '</p><button class="tugma" id="bosh">' + (takror ? t("Takrorlash") : t("Boshlash")) + ' (+10 XP)</button>' +
      (QL[String(u.id)] ? '<button class="tugma oq" id="ql-d">' + ik("book-open-text") + ' ' + t("Qoʻllanmani oʻqish") + '</button>' : "") + '</div></div>');
    modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $("#bosh", p).onclick = function () { yopModal(); darsniBoshla(i, false); };
    if ($("#ql-d", p)) $("#ql-d", p).onclick = function () { qollanmaOyna(String(u.id)); };
    orqaga = function () { yopModal(); return true; };
  }
  function sakrashTaklif(i, joriy) {
    var d = DARSLAR[i], u = D.units[d.u];
    var ilk = i;
    var sarlavha = t(u.nom) + (d.d === 0 ? "" : ", " + tart(d.d + 1, "dars")) + t(": sakrash");
    var p = el('<div class="parda"><div class="varaq"><h3>' + ik("rocket") + ' ' + sarlavha + '</h3><p>' +
      t("Oldingi darslarni bilsangiz, test topshirib «") + esc(t(u.nom)) + (S.til === "en" || S.til === "ru" || S.til === "tr" || ONA2[S.til] ? "» (" + tart(d.d + 1, "dars") + "). " : "» — " + (d.d + 1) + "-") + t("darsdan boshlang. 3 ta xato qilsangiz, test tugaydi.") +
      '</p><button class="tugma kok" id="test">' + t("Testni boshlash") + '</button>' +
      '<button class="tugma oq" id="yoq">' + t("Bekor qilish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $("#test", p).onclick = function () { yopModal(); sakrashTesti(ilk); };
    $("#yoq", p).onclick = yopModal;
    orqaga = function () { yopModal(); return true; };
  }
  function sakrashTesti(ilk) {
    // Test oʻtkazib yuboriladigan darajaning soʻnggi darslaridan tuziladi (B1 ga oʻtish — A2/A2+ savollari),
    // yuqori darajalarda koʻproq ibora va gaplar; ozroq qismi undan oldingi darslardan.
    var G = ["0", "A1", "A2", "B1", "B2+"], boshi = joriyIndeks();
    var grp = function (k) { return drGuruh(D.units[DARSLAR[Math.min(k, DARSLAR.length - 1)].u].cefr); };
    var tg = grp(ilk), yangiDaraja = ilk === 0 || grp(ilk - 1) !== tg;
    var olding = yangiDaraja ? G[Math.max(0, G.indexOf(tg) - 1)] : tg;
    var yaqin = [], keng = [], hamma = [];
    for (var k = 0; k < ilk; k++) {
      var l = D.units[DARSLAR[k].u].darslar[DARSLAR[k].d];
      hamma = hamma.concat(l);
      if (grp(k) === olding) yaqin = yaqin.concat(l); else if (k >= boshi && G.indexOf(grp(k)) >= G.indexOf(olding) - 1) keng = keng.concat(l);
    }
    if (yaqin.length < 12) { yaqin = []; for (var k2 = Math.max(0, ilk - 15); k2 < ilk; k2++) yaqin = yaqin.concat(D.units[DARSLAR[k2].u].darslar[DARSLAR[k2].d]); }
    var harfEmas = function (x) { return !yakkaHarf(x) && !ITEM[x].tekshirma; }; // harf va boʻgʻinlar emas, soʻzlar
    if (tg !== "0") { yaqin = yaqin.filter(harfEmas); keng = keng.filter(harfEmas); hamma = hamma.filter(harfEmas); }
    var yuqori = G.indexOf(tg) >= 2; // A2 va undan yuqori: iboralar koʻproq
    function tanla(royxat, n, kopUlush) {
      var kop = aralash(royxat.filter(function (x) { return kopSozli(ITEM[x]); })), yakka = aralash(royxat.filter(function (x) { return !kopSozli(ITEM[x]); }));
      var r = kop.slice(0, Math.round(n * kopUlush)); yakka.forEach(function (x) { if (r.length < n) r.push(x); }); kop.forEach(function (x) { if (r.length < n && r.indexOf(x) < 0) r.push(x); });
      return r;
    }
    var tanlov = tanla(yaqin, 9, yuqori ? 0.65 : 0.3);
    tanla(keng.filter(function (x) { return tanlov.indexOf(x) < 0; }), 12 - tanlov.length, yuqori ? 0.5 : 0.2).forEach(function (x) { tanlov.push(x); });
    if (tanlov.length < 12) aralash(hamma).forEach(function (x) { if (tanlov.length < 12 && tanlov.indexOf(x) < 0) tanlov.push(x); });
    var m = aralash(tanlov).map(function (id) {
      var r = Math.random(), tur;
      if (kopSozli(ITEM[id])) tur = r < 0.35 ? "ar2uz" : r < 0.6 ? "uz2ar" : "tartib";
      else tur = r < 0.4 ? "ar2uz" : r < 0.7 ? "uz2ar" : "tingla";
      return { tur: tur, id: id };
    });
    L = { i: ilk, takror: false, sakrash: true, navbat: tayyorla(m, yaqin.concat(keng)), jami: m.length, bajarildi: 0, xato: 0, javob: null };
    mashqChiz();
  }
  function yopModal() { modalRoot.innerHTML = ""; orqaga = sahifa !== "xarita" ? function () { sahifa = "xarita"; chiz(); return true; } : null; }
  function xabar(ikon, sarlavha, matn, tugmalar) {
    var p = el('<div class="parda markaz"><div class="varaq" style="text-align:center"><div class="xabar-ikon ik-' + ikon + '">' + ik(ikon) + '</div><h3>' +
      sarlavha + '</h3><p>' + matn + '</p></div></div>');
    var v = $(".varaq", p);
    (tugmalar || [[t("Tushunarli"), "", null]]).forEach(function (tg) {
      var b = el('<button class="tugma ' + tg[1] + '">' + tg[0] + '</button>');
      b.onclick = function () { modalRoot.innerHTML = ""; if (tg[2]) tg[2](); };
      v.appendChild(b);
    });
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    var eski = orqaga;
    orqaga = function () { modalRoot.innerHTML = ""; orqaga = eski; return true; };
  }

  // ===== Xato haqida xabar (xato.js: kun davomida toʻplanadi, bir marta yuboriladi) =====
  function xm(i) { var x = TILBIL_XATO_UI.matn(S.til || "uz", i); return (S.til || "uz") === "uz" && S.alifbo === "kirill" ? kirill(x) : x; }
  function xatoTugma(joy, it) {
    if (!joy || !it) return;
    var b = el('<button class="xato-tugma">' + ik("flag") + '<span>' + xm(0) + '</span></button>');
    b.onclick = function () { xatoOyna(it); }; joy.appendChild(b);
  }
  function xatoOyna(it) {
    var eski = orqaga, tanl = null, U = TILBIL_XATO_UI, p = el('<div class="parda"><div class="varaq xato-oyna"' + (S.til === "fa" || S.til === "ar" ? ' dir="rtl"' : "") + '><h3>' + xm(1) + '</h3><p><span class="ar">' + it.ar + '</span> — ' + esc(t(it.uz)) + '</p>' +
      U.turlar.map(function (x, i) { return '<button class="tanlov" aria-pressed="false" data-x="' + x[0] + '"><span class="bayroq">' + ik(x[1]) + '</span><span>' + xm(i + 2) + '</span></button>'; }).join("") +
      '<textarea maxlength="' + U.IZOH + '" aria-label="' + esc(xm(6)) + '" placeholder="' + esc(xm(6)) + '"></textarea><div class="xato-ogoh" aria-live="polite"></div>' +
      '<button class="tugma" data-s>' + xm(7) + '</button><button class="tugma oq" data-y>' + xm(10) + '</button></div></div>');
    function yop() { modalRoot.innerHTML = ""; orqaga = eski; return true; }
    modalRoot.innerHTML = ""; modalRoot.appendChild(p); orqaga = yop;
    p.onclick = function (e) { if (e.target === p) yop(); };
    $$(".tanlov", p).forEach(function (b) { b.onclick = function () {
      tanl = b.getAttribute("data-x"); $(".xato-ogoh", p).textContent = "";
      $$(".tanlov", p).forEach(function (y) { y.classList.toggle("tanlangan", y === b); y.setAttribute("aria-pressed", y === b); });
    }; });
    $("[data-y]", p).onclick = yop;
    $("[data-s]", p).onclick = function () {
      if (!tanl) { $(".xato-ogoh", p).textContent = xm(8); return; }
      var tm = document.createElement("div"); tm.innerHTML = it.ar;
      if (!U.qosh({ kurs: KURS, til: S.til || "uz", id: it.id || "", tur: tanl, asl: tm.textContent.slice(0, 300), tarjima: String(t(it.uz)).slice(0, 300), izoh: $("textarea", p).value.trim().slice(0, U.IZOH) })) return;
      $(".varaq", p).innerHTML = '<div class="xabar-ikon">' + ik("circle-check") + '</div><h3 style="text-align:center">' + xm(9) + '</h3><button class="tugma">' + xm(10) + '</button>';
      $(".tugma", p).onclick = yop;
    };
  }

  // --- Lug'at ---
  // ===== Alifbo: yodlanganlik foizi va harflar jadvali =====
  function harflarRoyxat() { return D.items.filter(function (x) { return x.harfnom; }).map(function (x) { return x.id; }); }
  function alifboFoiz() {
    var h = harflarRoyxat(), s = 0, yod = 0;
    h.forEach(function (id) { var g = sozKuchi(id); s += Math.min(g, 3); if (g >= 3) yod++; });
    return { foiz: h.length ? Math.round(100 * s / (h.length * 3)) : 0, yod: yod, jami: h.length };
  }
  function halqa(foiz, kat) {
    var r = 21, c = 2 * Math.PI * r;
    return '<svg class="foiz-halqa" viewBox="0 0 52 52" width="' + kat + '" height="' + kat + '"><circle cx="26" cy="26" r="' + r + '" fill="none" stroke="var(--kul)" stroke-width="6"/>' +
      '<circle cx="26" cy="26" r="' + r + '" fill="none" stroke="var(--yashil)" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + (c * foiz / 100).toFixed(1) + ' ' + c.toFixed(1) + '" transform="rotate(-90 26 26)"/>' +
      '<text x="26" y="30.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="currentColor">' + foiz + '%</text></svg>';
  }
  // «Mashq qilamizmi?» — tugallanmagan alifbo darsi boʻlsa, oʻsha darsga; boʻlmasa eng zaif harflar bilan mashq
  function harfMashq() {
    for (var k = 0; k < DARSLAR.length; k++) {
      if (String(D.units[DARSLAR[k].u].id).charAt(0) !== "h") break;
      if (!S.tugagan[DARSLAR[k].kalit]) { yopModal(); return darsniBoshla(k, false); }
    }
    var h = harflarRoyxat(), tanlov = aralash(h).sort(function (a, b) { return sozKuchi(a) - sozKuchi(b); }).slice(0, 8);
    var m = aralash(tanlov).map(function (id) { var r = Math.random(); return { tur: r < 0.3 ? "ar2uz" : r < 0.55 ? "tingla" : r < 0.8 ? "shakl" : "uz2ar", id: id }; });
    yopModal(); yurakTikla();
    L = { i: -1, takror: true, rejim: "harf", navbat: tayyorla(m, h), jami: m.length, bajarildi: 0, xato: 0, javob: null };
    mashqChiz();
  }
  function alifboOyna() {
    var f = alifboFoiz();
    var p = el('<div class="parda"><div class="varaq alifbo-oyna"><div class="ao-bosh">' + halqa(f.foiz, 56) + '<div><h3>' + t("Alifbo") + '</h3><small>' +
      t("{n} ta harf yodlangan").replace("{n}", f.yod + "/" + f.jami) + '</small></div><button class="ao-yop" id="ao-yop">' + ik("x") + '</button></div>' +
      '<button class="tugma" id="ao-mashq">' + ik("dumbbell") + ' ' + t("Mashq qilamizmi?") + '</button>' +
      '<div class="ao-izoh"><span><i class="yod"></i>' + t("yodlangan") + '</span><span><i class="ozgina"></i>' + t("oʻrganilmoqda") + '</span><span><i></i>' + t("hali yoʻq") + '</span></div>' +
      '<div class="ao-jadval">' + harflarRoyxat().map(function (id) {
        var g = sozKuchi(id), it = ITEM[id];
        return '<button class="ao-harf ' + (g >= 3 ? "yod" : g >= 1 ? "ozgina" : "") + '" data-id="' + id + '"><span class="ar">' + it.ar + '</span><small>' + esc(t(it.oq || it.uz)) + '</small></button>';
      }).join("") + '</div></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $("#ao-yop", p).onclick = yopModal;
    $("#ao-mashq", p).onclick = harfMashq;
    $$(".ao-harf", p).forEach(function (b) { b.onclick = function () { oyna(b.getAttribute("data-id")); b.classList.remove("chal"); void b.offsetWidth; b.classList.add("chal"); }; });
    orqaga = function () { yopModal(); return true; };
  }
  // Ovozlarni tekshirish: har bir boʻgʻin/soʻzni tinglab, yomonini belgilash
  function harfYadro(a) { return (a || "").replace(/[\u064B-\u065F\u0670\u0640]/g, ""); }
  function ovozTekshir() {
    S.yomonOvoz = S.yomonOvoz || {};
    if (!S.ovozTuzat1) { ["h_ba_u", "h_ba_i", "h_tan_un", "h_tan_in", "h_tan_an", "h_ta_i", "h_tha_u", "h_ja_i", "h_xa_i", "h_da_a", "h_da_u", "h_za_i", "h_ra_u", "h_zy_i", "h_sa_u", "h_sha_i", "h_sod_u", "h_zod_i", "h_zod_a", "h_to_u", "h_zo_u", "h_ayn_a", "h_ayn_i", "h_gay_u", "h_fa_i", "h_ka_i", "h_ka_u", "h_la_i", "h_ma_i", "h_ma_u", "h_na_u", "h_hh_a", "h_hh_u", "h_bab", "h_ward", "h_w_thabata", "h_w_saqata", "h_w_valad", "h_w_yad", "h_al_bab", "h_al_qamar", "h_ash_shams", "h_an_nur"].forEach(function (id) { delete S.yomonOvoz[id]; }); S.ovozTanlov = {}; S.ovozTuzat1 = 1; saqla(); }
    var harflar = harflarRoyxat(), guruh = {}, sozlar = [], raqam = [];
    var hamzaG = { "أ": "ا", "إ": "ا", "آ": "ا", "ء": "ا" };
    Object.keys(ITEM).forEach(function (id) {
      var it = ITEM[id];
      if (id.indexOf("r_") === 0) { raqam.push(id); return; }
      if (harflar.indexOf(id) >= 0) { (guruh[id] = guruh[id] || []).push(id); return; }
      if (id.indexOf("h_") !== 0 || it.harfnom) return;
      var x = harfYadro(it.ar);
      if (x.length === 1 || (x.length === 2 && "اوي".indexOf(x.charAt(1)) >= 0 && id.indexOf("h_w_") !== 0)) {
        var b = hamzaG[x.charAt(0)] || x.charAt(0), hid = harflar.filter(function (h) { return ITEM[h].ar === b; })[0] || "_";
        (guruh[hid] = guruh[hid] || []).push(id);
      } else sozlar.push(id);
    });
    function tartib(id) { if (harflar.indexOf(id) >= 0) return -1; var a = ITEM[id].ar, x = harfYadro(a), h = /\u064B|\u064C|\u064D/.test(a) ? 6 : 0;
      return (x.length - 1) * 3 + h + (/\u0650/.test(a) ? 1 : /\u064F/.test(a) ? 2 : 0); }
    Object.keys(guruh).forEach(function (h) { guruh[h].sort(function (a, b) { return tartib(a) - tartib(b); }); });
    function katak(id) {
      var it = ITEM[id];
      return '<div class="ot-k' + (S.yomonOvoz[id] ? " yomon" : "") + '" data-id="' + id + '"><button class="ot-tingla"><span class="ar">' + it.ar + '</span><small>' + esc(oqT(it.oq || "")) + '</small></button>' +
        '<button class="ot-x" title="yomon">' + ik("x") + '</button></div>';
    }
    var VAR = window.TILBIL_VARIANT || {}, vids = Object.keys(VAR).filter(function (id) { return ITEM[id] && VAR[id].length; });
    S.ovozTanlov = S.ovozTanlov || {};
    var html = "";
    if (vids.length) {
      html += '<div class="ot-sar">' + t("Yangi variantlar") + ' · ' + vids.length + '</div><div class="ot-izoh">' + t("Har birini tinglab, eng yaxshisini tanlang.") + '</div>';
      vids.forEach(function (id) {
        html += '<div class="ot-var" data-id="' + id + '"><span class="ar">' + ITEM[id].ar + '</span><div class="ot-vb">' + VAR[id].map(function (n) {
          return '<button data-n="' + n + '" class="' + (S.ovozTanlov[id] === n ? "on" : "") + '">' + (n === "q" ? "Q" : n) + '</button>'; }).join("") + '</div></div>';
      });
      html += '<div class="ot-sar">' + t("Hamma ovozlar") + '</div>';
    }
    harflar.concat(["_"]).forEach(function (h) {
      if (!guruh[h]) return;
      html += '<div class="ot-q"><div class="ot-bosh"><span class="ar">' + (ITEM[h] ? ITEM[h].ar : "?") + '</span><small>' + (ITEM[h] ? esc(oqT(ITEM[h].oq)) : "") + '</small></div><div class="ot-jadval">' + guruh[h].map(katak).join("") + '</div></div>';
    });
    if (sozlar.length) html += '<div class="ot-sar">' + t("Soʻzlar") + '</div><div class="ot-jadval">' + sozlar.map(katak).join("") + '</div>';
    if (raqam.length) html += '<div class="ot-sar">' + t("Raqamlar") + '</div><div class="ot-jadval">' + raqam.map(katak).join("") + '</div>';
    var p = el('<div class="parda"><div class="varaq alifbo-oyna ot-oyna"><div class="ao-bosh"><div><h3>' + t("Ovozlarni tekshirish") + '</h3><small>' +
      t("Bosib tinglang. Yomon boʻlsa ✕ ni bosing.") + '</small></div><button class="ao-yop" id="ot-yop">' + ik("x") + '</button></div>' +
      '<div class="ot-ichi">' + html + '</div><button class="tugma" id="ot-yubor"></button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    function hisob() {
      var n = Object.keys(S.yomonOvoz).length, tn = Object.keys(S.ovozTanlov).length;
      $("#ot-yubor", p).innerHTML = ik("share-2") + " " + t("Natijani yuborish") + " (" + (vids.length ? tn + "/" + vids.length + " · " : "") + n + " ✕)";
    }
    hisob();
    p.onclick = function (e) { if (e.target === p) yopModal(); };
    $("#ot-yop", p).onclick = yopModal;
    $$(".ot-k", p).forEach(function (k) {
      var id = k.getAttribute("data-id");
      $(".ot-tingla", k).onclick = function () { oyna(id); k.classList.remove("chal"); void k.offsetWidth; k.classList.add("chal"); };
      $(".ot-x", k).onclick = function () {
        if (S.yomonOvoz[id]) delete S.yomonOvoz[id]; else S.yomonOvoz[id] = 1;
        k.classList.toggle("yomon", !!S.yomonOvoz[id]); saqla(); hisob();
      };
    });
    $$(".ot-var", p).forEach(function (r) {
      var id = r.getAttribute("data-id");
      $$(".ot-vb button", r).forEach(function (b) { b.onclick = function () {
        var n = b.getAttribute("data-n");
        S.ovozTanlov[id] = n; saqla(); hisob();
        $$(".ot-vb button", r).forEach(function (x) { x.classList.toggle("on", x === b); });
        oyna(id);
      }; });
    });
    $("#ot-yubor", p).onclick = function () {
      var ids = Object.keys(S.yomonOvoz), tl = Object.keys(S.ovozTanlov);
      var m = (tl.length ? "TilBil — tanlangan variantlar (" + tl.length + "):\n" + tl.map(function (id) { return id + "=" + S.ovozTanlov[id]; }).join("\n") + "\n\n" : "") +
        "TilBil — yomon ovozlar (" + ids.length + "):\n" + ids.map(function (id) { return id + "  " + (ITEM[id] ? ITEM[id].ar : ""); }).join("\n");
      if (window.Android && Android.ulash) Android.ulash(m, "TilBil");
      else if (navigator.share) navigator.share({ text: m }).catch(function () {});
      else prompt("", m);
    };
    orqaga = function () { yopModal(); return true; };
  }
  function lugatEkran() {
    var sozN = 0, iboraN = 0;
    Object.keys(S.organilgan).forEach(function (id) { if (ITEM[id] && !alifboBirlik(id)) { if (kopSozli(ITEM[id])) iboraN++; else sozN++; } });
    var af = alifboFoiz();
    var html = '<div class="ekran">' + yuqoriPanel() + '<div class="sahifa lg-sahifa"><h2>' + t("Lugʻat") + '</h2>' +
      '<div class="pf-stat lg-stat">' +
      '<div><span class="r-kok">' + ik("a-large-small") + '</span><b>' + sozN + '</b><small>' + t("soʻz") + '</small></div>' +
      '<div><span class="r-yashil">' + ik("message-circle") + '</span><b>' + iboraN + '</b><small>' + t("ibora va gap") + '</small></div>' +
      '<button id="tm-srs"><span class="r-kok">' + ik("refresh-cw") + '</span><b>' + muddatiKelgan().length + '</b><small>' + t("takrorlash") + '</small></button>' +
      '<button id="tm-xato"><span class="r-qizil">' + ik("circle-x") + '</span><b class="qizil">' + (S.xatolar || []).length + '</b><small>' + t("xatolarim") + '</small></button></div>' +
      (EN ? "" : '<button class="alifbo-karta" id="alifbo-k">') + (EN ? "" : halqa(af.foiz, 52) + '<span class="ak-matn"><b>' + t("Alifbo") + '</b><small>' +
      t("{n} ta harf yodlangan").replace("{n}", af.yod + "/" + af.jami) + '</small><span class="ak-harflar ar">' +
      harflarRoyxat().slice(0, 14).map(function (id) { return '<i class="' + (sozKuchi(id) >= 3 ? "yod" : sozKuchi(id) >= 1 ? "ozgina" : "") + '">' + ITEM[id].ar + '</i>'; }).join("") + '</span></span>' + ik("chevron-right") + '</button>'), bor = false;
    D.units.forEach(function (u) {
      var ids = [].concat.apply([], u.darslar).filter(function (id, k, a) { return S.organilgan[id] && !alifboBirlik(id) && a.indexOf(id) === k; });
      if (!ids.length) return;
      bor = true;
      html += '<div class="lugat-bolim">' + (IKON[u.ikon] ? ik(u.ikon) : '<span class="ar">' + u.ikon + '</span>') + " " + t(u.nom) + ' · ' + ids.length + '</div>';
      ids.forEach(function (id) {
        var it = ITEM[id];
        html += '<div class="lugat-qator"><button class="karnay" data-id="' + id + '">' + ik("volume-2") + '</button><div class="chap"><div class="uz">' +
          esc(t(it.uz)) + '</div><div class="oq">' + esc(oqT(it.oq)) + " " + kuchBelgi(sozKuchi(id)) + '</div></div><div class="ar">' + it.ar + '</div></div>';
      });
    });
    if (!bor) html += '<div class="bosh"><div class="bosh-ikon">' + ik("book-open") + '</div>' + t("Hali soʻz oʻrganilmagan. Birinchi darsni boshlang!") + '</div>';
    html += '</div>' + menyu() + '</div>';
    app.innerHTML = html;
    menyuUlash();
    $$(".lugat-qator .karnay").forEach(function (b) { b.onclick = function () { oyna(b.getAttribute("data-id")); }; });
    $("#tm-srs").onclick = function () { darsniBoshla(-1, true, "srs"); };
    $("#tm-xato").onclick = function () { darsniBoshla(-1, true, "xato"); };
    if ($("#alifbo-k")) $("#alifbo-k").onclick = alifboOyna;
  }

  // Suhbatdoshlar uchun yuzsiz (koʻz, burun, qoshsiz) avatarlar
  var AV_RANG = { aziz: "#1CB0F6", sardor: "#20B486", jasur: "#7C5CFF", shifokor: "#0B7285", madina: "#B65FE0", zarina: "#E8478B", nilufar: "#F08A00" };
  function avatar(k, jins) {
    var c = AV_RANG[k] || (jins === "a" ? "#B65FE0" : "#1CB0F6"), teri = "#EFCDB0";
    var tana = '<path d="M6 41c0-8.6 6.2-13.6 14-13.6S34 32.4 34 41z" fill="' + c + '"/>';
    var ichi = jins === "a"
      ? tana + '<path d="M20 6.2c-6.3 0-10.3 4.8-10.3 10.8 0 4.4 1.5 8 3.6 10.7h13.4c2.1-2.7 3.6-6.3 3.6-10.7C30.3 11 26.3 6.2 20 6.2z" fill="' + c + '"/>' +
        '<ellipse cx="20" cy="17.6" rx="5.5" ry="6.5" fill="' + teri + '"/>'
      : tana + (k === "shifokor" ? '<path d="M15.2 28.4 20 34l4.8-5.6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/>' : "") +
        '<circle cx="20" cy="16.4" r="7.4" fill="' + teri + '"/>' +
        '<path d="M12.7 14.6c.5-4.5 3.5-7.4 7.3-7.4s6.8 2.9 7.3 7.4z" fill="' + c + '" opacity=".9"/>';
    return '<span class="avatar"><svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" fill="' + c + '" opacity=".16"/>' + ichi + '</svg></span>';
  }
  // --- Suhbatlar ---
  var SH = window.TILBIL_SUHBAT || { odamlar: {}, mavzular: [] };
  var ketma = null; // ketma-ket tinglash
  function toxtat() { ketma = null; if (audio) { audio.pause(); audio.onended = null; } $$(".qator.oqilmoqda").forEach(function (x) { x.classList.remove("oqilmoqda"); }); }
  function oynaQator(id, keyin) {
    if (audio) { audio.pause(); audio.onended = null; }
    $$(".qator.oqilmoqda, .oqish-matn.oqilmoqda").forEach(function (x) { x.classList.remove("oqilmoqda"); });
    var q = document.querySelector('[data-q="' + id + '"]');
    if (q) { q.classList.add("oqilmoqda"); q.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    if (EN) { var uz0 = q ? q.textContent.length : 40; setTimeout(function () { if (q) q.classList.remove("oqilmoqda"); if (keyin) keyin(); }, keyin ? 900 + 35 * uz0 : 900); return; } // ovozi hali yoʻq: oʻqish uchun vaqt
    try {
      audio = new Audio(AUDIO + id + ".mp3");
      if (S.sekinSuhbat) { audio.playbackRate = 0.75; audio.preservesPitch = true; }
      audio.onended = function () { if (q) q.classList.remove("oqilmoqda"); if (keyin) keyin(); };
      audio.onerror = audio.onended;
      audio.play().catch(function () { if (keyin) setTimeout(keyin, 600); });
    } catch (e) {}
  }
  function hammasiniOyna(ids) {
    var tok = {}; ketma = tok; var i = 0;
    (function navbat() { if (ketma !== tok || i >= ids.length) { if (ketma === tok) ketma = null; return; } oynaQator(ids[i++], function () { setTimeout(navbat, 350); }); })();
  }
  function suhbatEkran() {
    toxtat();
    var html = '<div class="ekran">' + yuqoriPanel() + '<div class="sahifa"><h2>' + t("Suhbatlar") + '</h2>' +
      '<p class="izoh-matn">' + t("Tinglang, qarang va takrorlang. Har bir gapni bosib eshiting.") + '</p>' +
      (EN ? "" : '<button class="radio-karta" id="radio-b"><span class="ikon">' + ik("radio") + '</span><span class="nom"><b>' + t("TilBil radio") + '</b><small>' + t("Darajangizga mos suhbatlar — koʻrsatuvma-koʻrsatuv") + '</small></span>' + ik("play") + '</button>') +
      (HK.length ? '<button class="radio-karta" id="hikoya-b"><span class="ikon">' + ik("book-open-text") + '</span><span class="nom"><b>' + t("Hikoyalar") + '</b><small>' + t("20 ta qisqa hikoya: osondan qiyinga") + '</small></span>' + ik("chevron-right") + '</button>' : "");
    var oldingi = 0;
    SH.mavzular.forEach(function (m, i) {
      var korildi = (S.suhbat || {})[m.id], mq = (S.suhbatMashq || {})[m.id];
      if (m.daraja !== oldingi) {
        oldingi = m.daraja;
        var cs = []; SH.mavzular.forEach(function (x) { if (x.daraja === m.daraja && cs.indexOf(x.cefr) < 0) cs.push(x.cefr); });
        html += '<div class="daraja-bosh">' + tart(m.daraja, "daraja") + " · " + cs.join(" – ") + '</div><div class="daraja-izoh">' + t((D.cefr || {})[cs[0]] || "") + '</div>';
      }
      html += '<button class="mavzu-karta" data-m="' + i + '"><span class="ikon">' + ik(m.ikon) + '</span><span class="nom"><b>' +
        (i + 1) + ". " + esc(t(m.nom)) + " " + cefrBelgi(m.cefr) + '</b><span class="ar">' + m.ar + '</span></span><span class="belgi">' + (mq ? ik("star", "sariq") : korildi ? ik("circle-check", "yashil") : ik("chevron-right")) + '</span></button>';
    });
    html += '</div>' + menyu() + '</div>';
    app.innerHTML = html;
    menyuUlash();
    cefrUlash();
    $$(".mavzu-karta").forEach(function (b) { b.onclick = function () { mavzuEkran(+b.getAttribute("data-m")); }; });
    if ($("#radio-b")) $("#radio-b").onclick = radioOyna;
    if ($("#hikoya-b")) $("#hikoya-b").onclick = function () { hikoyalarEkran(); window.scrollTo(0, 0); };
  }

  // ================= Hikoyalar (hikoya.js) =================
  var HK = !EN && window.TILBIL_HIKOYA || [];
  function hTil(o) { var l = S.til || "uz"; return l === "uz" ? t(o.uz) : o[l] || o.en || o.uz; }
  function hikoyalarEkran() {
    toxtat(); HGLOSS = {}; HOCHIQ = false;
    var html = '<div class="ekran mavzu"><div class="mavzu-bosh"><button class="yop" id="ortga">' + ik("arrow-left") + '</button><div><b>' + t("Hikoyalar") + '</b></div></div><div class="sahifa">' +
      '<p class="izoh-matn">' + t("Hikoyani oʻqing, soʻzni bossangiz tarjimasi chiqadi. Keyin savollarga javob bering.") + '</p>', oldingi = "";
    HK.forEach(function (h, i) {
      if (h.cefr !== oldingi) { oldingi = h.cefr; html += '<div class="daraja-bosh">' + h.cefr + '</div><div class="daraja-izoh">' + t((D.cefr || {})[h.cefr] || "") + '</div>'; }
      var b = (S.hikoya || {})[h.id];
      html += '<button class="mavzu-karta hk-karta" data-h="' + i + '"><span class="ikon">' + ik(h.ikon) + '</span><span class="nom"><b>' + (i + 1) + ". " + esc(hTil(h.nom)) + '</b><span class="ar">' + h.ar + '</span></span><span class="belgi">' + (b >= 60 ? ik("star", "sariq") : ik("chevron-right")) + '</span></button>';
    });
    app.innerHTML = html + '</div></div>';
    orqaga = function () { sahifa = "suhbat"; chiz(); window.scrollTo(0, 0); return true; };
    $("#ortga").onclick = orqaga;
    $$(".hk-karta").forEach(function (b) { b.onclick = function () { hikoyaEkran(+b.getAttribute("data-h")); window.scrollTo(0, 0); }; });
  }
  function hikoyaEkran(i) {
    toxtat();
    var h = HK[i], tarjima = S.hikoyaTarjima !== false;
    HGLOSS = {}; HOCHIQ = true;
    h.soz.forEach(function (x) { if (sozlar(x.ar)[0] !== "عَلَى") HGLOSS[arNorm(sozlar(x.ar)[0])] = { ar: x.ar, oq: x.oq, h: x.t }; });
    app.innerHTML = '<div class="ekran mavzu' + (tarjima ? "" : " tarjimasiz") + '"><div class="mavzu-bosh"><button class="yop" id="ortga">' + ik("arrow-left") + '</button><div><b>' + esc(hTil(h.nom)) + '</b></div>' +
      '<button class="tarjima-tugma' + (S.harakatsiz ? " on" : "") + '" id="harakat-t"><span class="ar">' + (S.harakatsiz ? "حـ" : "حَـ") + '</span></button><button class="tarjima-tugma" id="tarjima" aria-label="' + esc(t("Tarjimani koʻrsatish yoki yashirish")) + '">' + (tarjima ? ik("eye") : ik("eye-off")) + " " + (S.til || "uz") + '</button></div><div class="sahifa">' +
      '<div class="hk-muqova">' + ik(h.ikon) + '<div class="ar">' + h.ar + '</div>' + cefrBelgi(h.cefr) + '</div>' +
      h.gap.map(function (g, k) { return '<div class="mt-gap hk-gap"><i>' + (k + 1) + '</i><div><div class="ar">' + sozlarniOra(g.ar) + '</div><div class="uz">' + esc(hTil(g.t)) + '</div></div></div>'; }).join("") +
      '<div class="suhbat-bosh hk-bosh"><span>' + t("Yangi soʻzlar") + '</span></div><div class="hk-sozlar">' +
      h.soz.map(function (x) { return '<div class="hk-soz">' + (x.ikon ? '<span class="hk-ik">' + ik(x.ikon) + '</span>' : "") + '<b class="ar">' + x.ar + '</b><small>' + esc(oqT(x.oq)) + '</small><span>' + esc(hTil(x.t)) + '</span></div>'; }).join("") + '</div>' +
      '<button class="tugma mashq-tugma" id="hk-savol">' + ik("notebook-pen") + ' ' + t("Savollarga oʻtish") + ((S.hikoya || {})[h.id] ? " · " + ik("star") + " " + S.hikoya[h.id] + "%" : "") + '</button></div></div>';
    cefrUlash();
    orqaga = function () { hikoyalarEkran(); var k = $('[data-h="' + i + '"]'); if (k) k.scrollIntoView({ block: "center" }); return true; };
    $("#ortga").onclick = orqaga;
    var qayta = function () { var y = window.scrollY; hikoyaEkran(i); window.scrollTo(0, y); };
    $("#tarjima").onclick = function () { S.hikoyaTarjima = !tarjima; saqla(); qayta(); };
    $("#harakat-t").onclick = function () { S.harakatsiz = !S.harakatsiz; saqla(); qayta(); };
    $("#hk-savol").onclick = function () { hikoyaSavol(i); };
  }
  function hikoyaSavol(i) {
    var h = HK[i], n = 0, togriN = 0;
    var tq = aralash(h.gap.map(function (g, k) { return k; })).slice(0, 4).sort(function (a, b) { return a - b; });
    var sozQ = aralash(h.soz).slice(0, 2).map(function (x) { return { tur: "soz", x: x, v: aralash([x].concat(aralash(h.soz.filter(function (y) { return y !== x; })).slice(0, 3))) }; });
    var sav = sozQ.concat(h.sav, [{ tur: "tartib" }]);
    function kok(q) { return '<div class="ar">' + sozlarniOra(q.ar) + '</div>' + (q.t ? '<div class="uz">' + esc(hTil(q.t)) + '</div>' : ""); }
    function chizS() {
      window.scrollTo(0, 0);
      if (n >= sav.length) return yakun();
      var s = sav[n], html = '<div class="ekran mashq-ekran"><div class="mashq-bosh"><button class="yop" id="ortga">' + ik("x") + '</button><div class="progress"><div style="width:' + Math.round(100 * n / sav.length) + '%"></div></div></div><div class="sahifa mashq-tana">';
      if (s.tur === "soz") html += '<h3>' + t("Bu nima degani?") + '</h3><div class="matn-iqtibos"><div class="ar">' + s.x.ar + '</div></div>' + s.v.map(function (v, k) { return '<button class="m-variant" data-k="' + k + '">' + esc(hTil(v.t)) + '</button>'; }).join("");
      else if (s.tur === "savol") { s.o = s.o || aralash([0, 1, 2]); html += '<h3>' + t("Savolga javob bering") + '</h3><div class="matn-iqtibos hk-s">' + kok(s) + '</div>' + s.o.map(function (v) { return '<button class="m-variant ar-v" data-k="' + v + '"><span class="ar">' + s.v[v] + '</span></button>'; }).join(""); }
      else if (s.tur === "togri") html += '<h3>' + t("Hikoyaga koʻra bu toʻgʻrimi?") + '</h3><div class="matn-iqtibos">' + kok(s) + '</div><button class="m-variant" data-k="1">' + ik("check") + ' ' + t("Toʻgʻri") + '</button><button class="m-variant" data-k="0">' + ik("x") + ' ' + t("Notoʻgʻri") + '</button>';
      else html += '<h3>' + t("Avval nima boʻldi? Gaplarni tartib bilan bosing") + '</h3>' + aralash(tq).map(function (g) { return '<button class="m-variant ar-v hk-tartib" data-k="' + g + '"><span class="ar">' + h.gap[g].ar + '</span></button>'; }).join("");
      app.innerHTML = html + '</div><div id="fikr"></div></div>';
      orqaga = function () { hikoyaEkran(i); window.scrollTo(0, 0); return true; }; $("#ortga").onclick = orqaga;
      var B = $$(".m-variant");
      if (s.tur === "tartib") {
        var navbat = 0, xatoN = 0;
        B.forEach(function (b) { b.onclick = function () {
          if (+b.getAttribute("data-k") === tq[navbat]) { navbat++; b.disabled = true; b.classList.add("togri"); b.insertAdjacentHTML("afterbegin", '<i class="hk-raqam">' + navbat + '</i>'); if (navbat === tq.length) natija(xatoN < 2, null); }
          else { xatoN++; b.classList.add("xato"); setTimeout(function () { b.classList.remove("xato"); }, 600); }
        }; });
        return;
      }
      var kerak = s.tur === "soz" ? s.v.indexOf(s.x) : s.tur === "savol" ? 0 : s.j;
      B.forEach(function (b) { b.onclick = function () {
        var ok = +b.getAttribute("data-k") === kerak;
        B.forEach(function (x) { x.disabled = true; if (+x.getAttribute("data-k") === kerak) x.classList.add("togri"); });
        if (!ok) b.classList.add("xato");
        natija(ok, s.tur === "soz" ? null : h.gap[s.d], s.tur === "soz" ? s.x : null);
      }; });
    }
    function natija(ok, g, x) {
      if (ok) togriN++;
      signal(ok);
      var f = $("#fikr"); f.className = "fikr-panel " + (ok ? "ok" : "yoq");
      f.innerHTML = '<b>' + t(ok ? "Toʻgʻri!" : g || x ? "Toʻgʻri javob:" : "Notoʻgʻri") + '</b>' + (g ? '<small class="hk-dalil">' + t("Hikoyada shunday yozilgan:") + '</small><div class="ar">' + g.ar + '</div><div>' + esc(hTil(g.t)) + '</div>' : x ? '<div class="ar">' + x.ar + '</div><div>' + esc(hTil(x.t)) + '</div>' : "") + '<button class="tugma" id="davom">' + t("Davom etish") + '</button>';
      $("#davom").onclick = function () { n++; chizS(); };
      $(".mashq-tana").style.paddingBottom = f.offsetHeight + 24 + "px";
    }
    function yakun() {
      var foiz = Math.round(100 * togriN / sav.length);
      S.hikoya = S.hikoya || {}; var birinchi = !(S.hikoya[h.id] >= 60);
      if (!(S.hikoya[h.id] >= foiz)) S.hikoya[h.id] = foiz;
      var mq = xpQosh(togriN * 2); seriyaUzayt();
      S.elmas = (S.elmas || 0) + (foiz >= 60 && birinchi ? 5 : 1) + (mq ? 10 : 0);
      saqla(); var rz = rozetlarTekshir();
      var tug = [[t("Qayta"), "oq", function () { hikoyaSavol(i); }]];
      tug.unshift(i + 1 < HK.length ? [t("Keyingi hikoya"), "", function () { hikoyaEkran(i + 1); window.scrollTo(0, 0); }] : [t("Davom etish"), "", hikoyalarEkran]);
      xabar(foiz >= 80 ? "trophy" : "notebook-pen", t("Hikoya tugadi!"), togriN + "/" + sav.length + " · " + foiz + "% · +" + (togriN * 2) + " XP" + rozetHtml(rz), tug);
    }
    chizS();
  }
  function mavzuEkran(i, manba) {
    manba = manba || "suhbat";
    toxtat();
    var m = SH.mavzular[i];
    S.suhbat = S.suhbat || {}; S.suhbat[m.id] = true; saqla();
    var tarjima = S.tarjima !== false;
    var html = '<div class="ekran mavzu' + (tarjima ? "" : " tarjimasiz") + '"><div class="mavzu-bosh"><button class="yop" id="ortga">' + ik("arrow-left") + '</button><div><b>' +
      esc(t(m.nom)) + '</b><span class="ar">' + m.ar + '</span></div><button class="tarjima-tugma' + (S.sekinSuhbat ? " on" : "") + '" id="sekin-s"' + (EN ? " hidden" : "") + '>' + ik("gauge") + ' 0.75×</button><button class="tarjima-tugma' + (S.harakatsiz ? " on" : "") + '" id="harakat-t"' + (EN ? " hidden" : "") + ' title="Harakatlarsiz"><span class="ar">' + (S.harakatsiz ? "حـ" : "حَـ") + '</span></button><button class="tarjima-tugma" id="tarjima">' + (tarjima ? ik("eye") : ik("eye-off")) + " " + (S.til || "uz") + '</button></div><div class="sahifa">' +
      (!EN && m.daraja >= 3 && !S.harakatsizIzoh ? '<div class="maslahat-yolak" id="hz-izoh">' + ik("lightbulb") + ' ' + t("B1 darajasidan boshlab matnni harakatlarsiz oʻqib koʻring — arab gazeta va kitoblari shunday yoziladi. «حـ» tugmasini bosing.") + '</div>' : "");
    m.suhbatlar.forEach(function (s, si) {
      var birinchi = s.qatorlar[0].k;
      html += '<div class="suhbat-blok"><div class="suhbat-bosh"><span>' + tart(si + 1, "suhbat") + ": " + esc(t(s.nom)) + '</span>' +
        '<span class="bosh-tugmalar"><button class="tinglash rol" data-r="' + si + '">' + ik("mic") + ' ' + t("Rol") + '</button><button class="tinglash" data-s="' + si + '">' + ik("play") + ' ' + t("Tinglash") + '</button></span></div>';
      s.qatorlar.forEach(function (q) {
        var o = SH.odamlar[q.k] || { ar: q.k, uz: q.k };
        var tomon = q.k === birinchi ? "chap" : "ong";
        html += '<div class="satr ' + tomon + '">' + avatar(q.k, q.jins) + '<div class="qator ' + tomon + ' ' + (q.jins === "a" ? "ayol" : "erkak") + '" data-q="' + q.id + '">' +
          '<div class="kim" style="color:' + (AV_RANG[q.k] || "") + '">' + esc(t(o.uz)) + '</div><div class="ar">' + sozlarniOra(q.ar) + '</div>' + (q.oq ? '<div class="oq2">' + esc(q.oq) + '</div>' : "") + '<div class="uz">' + esc(t(q.uz)) + '</div></div></div>';
      });
      html += '</div>';
    });
    html += '<div class="suhbat-blok"><div class="suhbat-bosh"><span>' + ik("file-text") + ' ' + t("Oʻqish matni") + '</span><button class="tinglash" id="matn-tingla">' + ik("play") + ' ' + t("Tinglash") + '</button></div>' +
      '<div class="oqish-matn" data-q="' + m.matn.id + '">' + (m.matn.gaplar ? m.matn.gaplar.map(function (g) { return '<div class="mt-gap"><div class="ar">' + sozlarniOra(g.ar) + '</div>' + (g.oq ? '<div class="oq2">' + esc(g.oq) + '</div>' : "") + '<div class="uz">' + esc(t(g.uz)) + '</div></div>'; }).join("") : '<div class="ar">' + sozlarniOra(m.matn.ar) + '</div><div class="uz">' + esc(t(m.matn.uz)) + '</div>') + '</div></div>';
    if (m.munozara) html += '<div class="suhbat-blok"><div class="suhbat-bosh"><span>' + ik("messages-square") + ' ' + t("Muhokama va yozish") + '</span></div>' + [m.munozara, m.yozma].map(function (g) { return '<div class="mt-gap mt-savol"><div class="ar">' + sozlarniOra(g.ar) + '</div><div class="uz">' + esc(t(g.uz)) + '</div></div>'; }).join("") + '</div>';
    if (manba === "xarita" && !suhbatBitdi(m.id)) html += '<div class="maslahat-yolak">' + ik("headphones") + ' ' + t("Suhbatni tinglang, soʻng mashqni 60% dan yuqori bajaring — keyingi dars ochiladi.") + '</div>';
    html += '<button class="tugma mashq-tugma" id="mashq-b">' + ik("notebook-pen") + ' ' + t("Mashq qilish") + ((S.suhbatMashq || {})[m.id] ? " · " + ik("star") + " " + S.suhbatMashq[m.id] + "%" : "") + '</button>';
    if (i + 1 < SH.mavzular.length) html += '<button class="tugma keyingi-mavzu" id="keyingi-m">' + t("Keyingi mavzu") + ' ' + ik("arrow-right") + '</button>';
    html += '</div></div>';
    app.innerHTML = html;
    window.scrollTo(0, 0);
    var chiq = function () { toxtat(); sahifa = manba; chiz(); return true; };
    orqaga = chiq;
    $("#ortga").onclick = chiq;
    $("#tarjima").onclick = function () { S.tarjima = !tarjima; saqla(); mavzuEkran(i, manba); };
    $("#sekin-s").onclick = function () { S.sekinSuhbat = !S.sekinSuhbat; saqla(); this.classList.toggle("on", S.sekinSuhbat); };
    $("#harakat-t").onclick = function () { S.harakatsiz = !S.harakatsiz; S.harakatsizIzoh = true; saqla(); var y = window.scrollY; mavzuEkran(i, manba); window.scrollTo(0, y); };
    $$(".tinglash[data-r]").forEach(function (b) { b.onclick = function () { toxtat(); rolTanlov(i, +b.getAttribute("data-r"), manba); }; });
    $$(".qator").forEach(function (q) { q.onclick = function () { ketma = null; oynaQator(q.getAttribute("data-q")); }; });
    $(".oqish-matn").onclick = function () { ketma = null; oynaQator(m.matn.id); };
    $$(".tinglash[data-s]").forEach(function (b) {
      b.onclick = function () { hammasiniOyna(m.suhbatlar[+b.getAttribute("data-s")].qatorlar.map(function (q) { return q.id; })); };
    });
    $("#matn-tingla").onclick = function () { ketma = null; oynaQator(m.matn.id); };
    if ($("#keyingi-m")) $("#keyingi-m").onclick = function () { mavzuEkran(i + 1, manba); };
    $("#mashq-b").onclick = function () { toxtat(); mashqEkran(i, manba); };
  }

  // Suhbat mashqlari: diologdan avtomatik tuziladi
  function mashqTuz(m) {
    var hamma = [], juftlar = [];
    m.suhbatlar.forEach(function (s) {
      s.qatorlar.forEach(function (q, k) { hamma.push(q); if (k + 1 < s.qatorlar.length) juftlar.push([q, s.qatorlar[k + 1]]); });
    });
    var boshqa = [];
    SH.mavzular.forEach(function (x) { if (x.id !== m.id) x.suhbatlar.forEach(function (s) { boshqa = boshqa.concat(s.qatorlar); }); });
    function variantlar(togri, maydon, hovuz) {
      var v = [togri], seen = {}; seen[togri[maydon]] = 1;
      aralash(hovuz).forEach(function (q) { if (v.length < 4 && !seen[q[maydon]]) { seen[q[maydon]] = 1; v.push(q); } });
      return aralash(v);
    }
    var sav = [];
    aralash(hamma).slice(0, 3).forEach(function (q) { sav.push({ tur: EN ? "oqi" : "tingla", q: q, v: variantlar(q, "uz", hamma.concat(aralash(boshqa).slice(0, 6))) }); });
    aralash(juftlar).slice(0, 3).forEach(function (j) { sav.push({ tur: "javob", q: j[0], togri: j[1], v: variantlar(j[1], "ar", hamma.filter(function (x) { return x !== j[0]; })).slice(0, 3).concat([]) }); });
    sav.forEach(function (s) { if (s.tur === "javob" && s.v.indexOf(s.togri) < 0) { s.v[0] = s.togri; s.v = aralash(s.v); } });
    var qisqa = hamma.filter(function (q) { var n = sozlar(q.ar).length; return n >= 3 && n <= 7; });
    aralash(qisqa).slice(0, 2).forEach(function (q) { sav.push({ tur: "tartib", q: q }); });
    aralash(m.togri || []).slice(0, 2).forEach(function (g) { sav.push({ tur: "togri", q: g }); });
    var mg = matnGaplari(m);
    if (mg.length >= 2) {
      var begona = [];
      aralash(SH.mavzular.filter(function (x) { return x.id !== m.id && x.daraja === m.daraja; })).slice(0, 4).forEach(function (x) { begona = begona.concat(matnGaplari(x)); });
      aralash(mg).slice(0, m.daraja >= 3 ? 3 : 2).forEach(function (g) {
        var v = [g].concat(aralash(mg.filter(function (x) { return x !== g; })));
        aralash(begona).forEach(function (x) { if (v.length < 4) v.push(x); });
        sav.push({ tur: "matn", q: g, v: aralash(v.slice(0, 4)) });
      });
    }
    return aralash(sav);
  }
  // Oʻqish matnini gaplarga ajratish (arabcha va tarjima gaplari soni teng boʻlsa)
  function matnGaplari(m) {
    if (m.matn.gaplar) return m.matn.gaplar.map(function (g) { return { ar: g.ar, uz: g.uz, k: "" }; });
    var a = m.matn.ar.split(/(?<=[.؟!])\s+/).filter(function (x) { return x.trim(); }), u = m.matn.uz.split(/(?<=[.?!])\s+/).filter(function (x) { return x.trim(); });
    if (a.length !== u.length) return [];
    return a.map(function (x, k) { return { ar: x.trim(), uz: u[k].trim(), k: "" }; });
  }
  function mashqEkran(mi, manba) {
    var m = SH.mavzular[mi], sav = mashqTuz(m), n = 0, togriN = 0;
    var chiq = function () { toxtat(); mavzuEkran(mi, manba); return true; };
    function chizS() {
      if (n >= sav.length) return yakun();
      var s = sav[n], o = SH.odamlar[s.q.k] || { uz: "" }, html = '<div class="ekran mashq-ekran"><div class="mashq-bosh"><button class="yop" id="ortga">' + ik("x") + '</button>' +
        '<div class="progress"><div style="width:' + Math.round(100 * n / sav.length) + '%"></div></div></div><div class="sahifa mashq-tana">';
      if (s.tur === "tingla") {
        html += '<h3>' + t("Eshitganingiz tarjimasini tanlang") + '</h3><button class="karnay katta" id="qayta">' + ik("volume-2") + '</button>' +
          s.v.map(function (v, k) { return '<button class="m-variant" data-k="' + k + '">' + esc(t(v.uz)) + '</button>'; }).join("");
      } else if (s.tur === "matn") {
        html += '<h3>' + t("Matndagi bu gap nima demoqda?") + '</h3><div class="matn-iqtibos"><span class="belgi-kichik">' + ik("file-text") + ' ' + t("Oʻqish matnidan") + '</span><div class="ar">' + sozlarniOra(s.q.ar) + '</div></div>' +
          s.v.map(function (v, k) { return '<button class="m-variant" data-k="' + k + '">' + esc(t(v.uz)) + '</button>'; }).join("");
      } else if (s.tur === "oqi") {
        html += '<h3>' + t("Bu nima degani?") + '</h3><div class="matn-iqtibos"><div class="ar">' + sozlarniOra(s.q.ar) + '</div>' + (s.q.oq ? '<div class="oq2">' + esc(s.q.oq) + '</div>' : "") + '</div>' +
          s.v.map(function (v, k) { return '<button class="m-variant" data-k="' + k + '">' + esc(t(v.uz)) + '</button>'; }).join("");
      } else if (s.tur === "togri") {
        s.v = [{ j: true }, { j: false }];
        html += '<h3>' + t("Matnga koʻra bu toʻgʻrimi?") + '</h3><div class="matn-iqtibos"><span class="belgi-kichik">' + ik("file-text") + ' ' + t("Oʻqish matnidan") + '</span><div class="ar">' + sozlarniOra(s.q.ar) + '</div></div>' +
          '<button class="m-variant" data-k="0">' + ik("check") + ' ' + t("Toʻgʻri") + '</button><button class="m-variant" data-k="1">' + ik("x") + ' ' + t("Notoʻgʻri") + '</button>';
      } else if (s.tur === "javob") {
        html += '<h3>' + t("Suhbatni davom ettiring: qaysi javob mos?") + '</h3><div class="satr chap">' + avatar(s.q.k, s.q.jins) + '<div class="qator chap ' + (s.q.jins === "a" ? "ayol" : "erkak") + '" id="qayta"><div class="kim">' + esc(t(o.uz)) + ' ' + ik("volume-2") + '</div><div class="ar">' + s.q.ar + '</div></div></div>' +
          s.v.map(function (v, k) { return '<button class="m-variant ar-v" data-k="' + k + '"><span class="ar">' + v.ar + '</span></button>'; }).join("");
      } else {
        s.soz = s.soz || aralash(sozlar(s.q.ar)); s.tanlangan = [];
        html += '<h3>' + t("Gapni tuzing") + '</h3><div class="tarjima-matn">' + esc(t(s.q.uz)) + '</div><div class="javob-qator ar" id="jq"></div>' +
          '<div class="soz-bank ar">' + s.soz.map(function (w, k) { return '<button class="m-soz" data-k="' + k + '">' + w + '</button>'; }).join("") + '</div>' +
          '<button class="tugma" id="tekshir">' + t("Tekshirish") + '</button>';
      }
      html += '</div><div id="fikr"></div></div>';
      app.innerHTML = html;
      orqaga = chiq; $("#ortga").onclick = chiq;
      if ($("#qayta")) { $("#qayta").onclick = function () { oynaQator(s.q.id); }; if (!EN) setTimeout(function () { oynaQator(s.q.id); }, 250); }
      if (s.tur === "tartib") {
        var jq = $("#jq");
        $$(".m-soz").forEach(function (b) {
          b.onclick = function () {
            if (b.parentNode === jq) { $(".soz-bank").appendChild(b); } else { jq.appendChild(b); }
          };
        });
        $("#tekshir").onclick = function () {
          var javob = $$(".m-soz", jq).map(function (b) { return b.textContent; }).join(" ");
          var togri = sozlar(s.q.ar).join(" ");
          natija(javob === togri, s.q);
        };
      } else {
        var kerak = s.tur === "javob" ? s.togri : s.tur === "togri" ? s.v[s.q.javob ? 0 : 1] : s.q;
        $$(".m-variant").forEach(function (b) {
          b.onclick = function () {
            if (b.disabled) return;
            var v = s.v[+b.getAttribute("data-k")], ok = v === kerak;
            $$(".m-variant").forEach(function (x) { x.disabled = true; if (s.v[+x.getAttribute("data-k")] === kerak) x.classList.add("togri"); });
            if (!ok) b.classList.add("xato");
            natija(ok, s.tur === "togri" ? s.q : kerak);
          };
        });
      }
    }
    function natija(ok, q) {
      if (ok) togriN++;
      signal(ok);
      if (ok && q && q.id && !EN) oynaQator(q.id);
      var f = $("#fikr");
      f.className = "fikr-panel " + (ok ? "ok" : "yoq");
      f.innerHTML = '<b>' + (ok ? t("Toʻgʻri!") : t("Toʻgʻri javob:")) + '</b><div class="ar">' + q.ar + '</div><div>' + esc(t(q.uz)) + '</div>' +
        '<button class="tugma" id="davom">' + t("Davom etish") + '</button>';
      f.insertBefore(el('<div class="xato-qator"></div>'), f.firstChild); xatoTugma($(".xato-qator", f), q);
      if ($("#tekshir")) $("#tekshir").style.display = "none";
      $("#davom").onclick = function () { n++; chizS(); };
    }
    function yakun() {
      var foiz = Math.round(100 * togriN / sav.length);
      S.suhbatMashq = S.suhbatMashq || {};
      if (!S.suhbatMashq[m.id] || foiz > S.suhbatMashq[m.id]) S.suhbatMashq[m.id] = foiz;
      var mqBajarildi = xpQosh(togriN * 2);
      seriyaUzayt(); if (foiz >= 60) hisob("suhbat", 1);
      S.elmas = (S.elmas || 0) + (foiz >= 60 ? 5 : 1) + (mqBajarildi ? 10 : 0);
      saqla(); var rz = rozetlarTekshir();
      xabar(foiz >= 80 ? "trophy" : "notebook-pen", t("Mashq tugadi"), togriN + "/" + sav.length + " · " + foiz + "% · +" + (togriN * 2) + " XP" + rozetHtml(rz),
        [[t("Davom etish"), "", function () {
          if (manba === "xarita") { sahifa = "xarita"; chiz.birinchi = false; return chiz(); }
          if (mi + 1 < SH.mavzular.length) mavzuEkran(mi + 1, manba); else { sahifa = "suhbat"; chiz(); } }],
         [t("Qayta"), "oq", function () { mashqEkran(mi, manba); }]]);
    }
    chizS();
  }

  // ================= G: rol oʻynash =================
  function rolTanlov(mi, si, manba) {
    var s = SH.mavzular[mi].suhbatlar[si], kimlar = [];
    s.qatorlar.forEach(function (q) { if (kimlar.indexOf(q.k) < 0) kimlar.push(q.k); });
    xabar("mic", t("Kimning rolini oʻynaysiz?"), t("Siz tanlagan odamning gaplarini oʻzingiz aytasiz, qolganlarini ilova gapiradi."),
      kimlar.map(function (k) { var o = SH.odamlar[k] || { uz: k }; return [t(o.uz), "", function () { rolOyna(mi, si, k, manba); }]; }).concat([[t("Bekor qilish"), "oq", null]]));
  }
  function rolOyna(mi, si, men, manba) {
    var m = SH.mavzular[mi], s = m.suhbatlar[si], n = 0, tok = {};
    ketma = tok;
    var chiq = function () { ketma = null; toxtat(); mavzuEkran(mi, manba); return true; };
    app.innerHTML = '<div class="ekran mavzu rol-ekran"><div class="mavzu-bosh"><button class="yop" id="ortga">' + ik("x") + '</button><div><b>' + t("Rol oʻynash") + '</b><span>' + esc(t(s.nom)) + '</span></div></div>' +
      '<div class="sahifa" id="rol-joy"></div><div class="rol-past" id="rol-past"></div></div>';
    orqaga = chiq; $("#ortga").onclick = chiq;
    var joy = $("#rol-joy"), birinchi = s.qatorlar[0].k;
    function qatorHtml(q, yashir) {
      var o = SH.odamlar[q.k] || { uz: q.k }, tomon = q.k === birinchi ? "chap" : "ong";
      return '<div class="satr ' + tomon + '">' + avatar(q.k, q.jins) + '<div class="qator ' + tomon + ' ' + (q.jins === "a" ? "ayol" : "erkak") + (q.k === men ? " men" : "") + '" data-q="' + q.id + '">' +
        '<div class="kim" style="color:' + (AV_RANG[q.k] || "") + '">' + esc(t(o.uz)) + (q.k === men ? " · " + t("siz") : "") + '</div>' +
        (yashir ? '<div class="uz rol-vazifa">' + esc(t(q.uz)) + '</div><div class="rol-yashirin">' + ik("mic") + ' …</div>'
                : '<div class="ar">' + sozlarniOra(q.ar) + '</div><div class="uz">' + esc(t(q.uz)) + '</div>') + '</div></div>';
    }
    function keyingi() {
      if (ketma !== tok) return;
      if (n >= s.qatorlar.length) {
        ketma = null;
        $("#rol-past").innerHTML = '<div class="rol-yakun">' + ik("party-popper") + ' ' + t("Barakalla! Suhbat tugadi.") + '</div><button class="tugma" id="rol-qayta">' + t("Qayta oʻynash") + '</button><button class="tugma oq" id="rol-chiq">' + t("Mavzuga qaytish") + '</button>';
        effekt("yakun"); xpQosh(3); seriyaUzayt(); saqla();
        $("#rol-qayta").onclick = function () { rolOyna(mi, si, men, manba); }; $("#rol-chiq").onclick = chiq;
        return;
      }
      var q = s.qatorlar[n++];
      if (q.k !== men) {
        joy.insertAdjacentHTML("beforeend", qatorHtml(q, false));
        $("#rol-past").innerHTML = '<div class="rol-holat">' + ik("volume-2") + ' ' + t("Tinglang…") + '</div>';
        oynaQator(q.id, function () { setTimeout(keyingi, 300); });
        return;
      }
      joy.insertAdjacentHTML("beforeend", qatorHtml(q, true));
      var bu = joy.lastElementChild; bu.scrollIntoView({ block: "nearest", behavior: "smooth" });
      $("#rol-past").innerHTML = '<div class="rol-holat">' + t("Navbat sizda: shu maʼnoni arabcha ayting") + '</div>' + mikHtml() + '<button class="tugma" id="rol-kor">' + t("Javobni koʻrish") + '</button>';
      mikUlash(q.id);
      $("#rol-kor").onclick = function () {
        if (mikYozuv && mikYozuv.state === "recording") mikYozuv.stop();
        var yangi = el(qatorHtml(q, false)); bu.replaceWith(yangi);
        $("#rol-past").innerHTML = '<div class="rol-holat">' + ik("volume-2") + ' ' + t("Toʻgʻri talaffuz…") + '</div>';
        oynaQator(q.id, function () { setTimeout(keyingi, 300); });
      };
    }
    keyingi();
  }

  // ================= G: TilBil radio =================
  // ===== TilBil radio: koʻrsatuvlar (har biri — bitta suhbat mavzusi), retro radio, efir ovozi =====
  function radioShovqin(uzun) { // sozlash shitirlashi + qoʻngʻiroqcha (efir boshlanishi)
    if (!S.effekt) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      var n = Math.floor(actx.sampleRate * uzun), buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
      for (var k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * (0.5 + 0.5 * Math.sin(k / n * Math.PI));
      var src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain(), t0 = actx.currentTime;
      src.buffer = buf; f.type = "bandpass"; f.Q.value = 1.2; f.frequency.setValueAtTime(600, t0); f.frequency.exponentialRampToValueAtTime(3200, t0 + uzun * 0.7); f.frequency.exponentialRampToValueAtTime(1400, t0 + uzun);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.09, t0 + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t0 + uzun);
      src.connect(f); f.connect(g); g.connect(actx.destination); src.start(t0); src.stop(t0 + uzun);
      [660, 880, 1320].forEach(function (fr, q) { nota(fr, uzun + q * 0.13, 0.32, "sine", 0.11); });
    } catch (e) {}
  }
  // Radio ovozi: telefon/radio karnayiday tor chastota, juda yengil rang (Web Audio), fon shovqinisiz
  var radioManba = null;
  function radioToxtat() { if (radioManba) { try { radioManba.stop(); } catch (e) {} radioManba = null; } }
  function radioOvoz(url, tugadi) {
    radioToxtat();
    var oddiy = function () { audio = new Audio(url); audio.onended = audio.onerror = tugadi; audio.play().catch(function () {}); };
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      var x = new XMLHttpRequest(); x.open("GET", url); x.responseType = "arraybuffer";
      x.onload = function () {
        if (!x.response || !x.response.byteLength) return oddiy();
        actx.decodeAudioData(x.response, function (buf) {
          var t0 = actx.currentTime, src = actx.createBufferSource(); src.buffer = buf;
          var hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 380;
          var lp = actx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 3300;
          var pk = actx.createBiquadFilter(); pk.type = "peaking"; pk.frequency.value = 1700; pk.Q.value = 0.9; pk.gain.value = 3;
          var ws = actx.createWaveShaper(), egri = new Float32Array(256);
          for (var k = 0; k < 256; k++) { var v = k / 128 - 1; egri[k] = Math.tanh(0.9 * v) / Math.tanh(0.9); } // juda yengil (pürüz deyarli yoʻq)
          ws.curve = egri;
          var g = actx.createGain(); g.gain.value = 0.9;
          src.connect(hp); hp.connect(pk); pk.connect(lp); lp.connect(ws); ws.connect(g); g.connect(actx.destination);
          src.start(t0);
          var tamom = false;
          src.onended = function () { if (tamom) return; tamom = true; if (radioManba === boshqaruv) radioManba = null; tugadi(); };
          var boshqaruv = { stop: function () { tamom = true; try { src.stop(); } catch (e) {} } };
          radioManba = boshqaruv;
        }, oddiy);
      };
      x.onerror = oddiy;
      x.send();
    } catch (e) { oddiy(); }
  }
  function radioKorsatuvlar() {
    var G = ["0", "A1", "A2", "B1", "B2+"], chek = Math.min(G.length - 1, G.indexOf(joriyDaraja()) + 1), r = [];
    SH.mavzular.forEach(function (m) {
      var ochilgan = !!(S.suhbat || {})[m.id];
      if (!ochilgan && G.indexOf(drGuruh(m.cefr)) > Math.max(chek, 1)) return;
      var q = []; m.suhbatlar.forEach(function (sb) { sb.qatorlar.forEach(function (x) { q.push({ id: x.id, ar: x.ar, uz: x.uz }); }); });
      if (m.matn) q.push({ id: m.matn.id, ar: m.matn.ar, uz: m.matn.uz });
      r.push({ id: m.id, nom: m.nom, cefr: m.cefr, ikon: m.ikon, q: q, ochilgan: ochilgan });
    });
    return r;
  }
  function radioSvg() {
    var panjara = ""; for (var y = 0; y < 5; y++) for (var x = 0; x < 6; x++) panjara += '<circle cx="' + (38 + x * 11) + '" cy="' + (92 + y * 11) + '" r="3.2"/>';
    var bar = ""; for (var b = 0; b < 7; b++) bar += '<rect class="rd-bar" style="animation-delay:' + (b * 0.11) + 's" x="' + (130 + b * 9) + '" y="94" width="5" height="44" rx="2.5"/>';
    return '<svg class="rd-svg" viewBox="0 0 240 180" aria-hidden="true">' +
      '<g class="rd-tolqin"><path d="M168 30a22 22 0 0 1 0 30"/><path d="M178 22a34 34 0 0 1 0 46"/><path d="M188 14a46 46 0 0 1 0 62"/></g>' +
      '<line x1="150" y1="58" x2="166" y2="18" stroke="#3a3a3a" stroke-width="4" stroke-linecap="round"/><circle cx="166" cy="17" r="5" fill="#3a3a3a"/>' +
      '<rect x="20" y="56" width="200" height="110" rx="22" fill="var(--yashil)"/><rect x="20" y="56" width="200" height="110" rx="22" fill="url(#rd-yal)"/>' +
      '<rect x="26" y="150" width="188" height="12" rx="6" fill="#000" opacity=".08"/>' +
      '<g fill="#1E1E1E" opacity=".82">' + panjara + '</g>' +
      '<rect x="120" y="68" width="86" height="20" rx="6" fill="#1E1E1E"/><text x="163" y="82" text-anchor="middle" font-size="10" font-weight="900" fill="#FFC20E" font-family="inherit">TilBil FM</text>' +
      '<line class="rd-strelka" x1="128" y1="71" x2="128" y2="85" stroke="#FF4B4B" stroke-width="2"/>' +
      '<g fill="#1E1E1E" opacity=".85">' + bar + '</g>' +
      '<circle cx="196" cy="140" r="9" fill="#1E1E1E"/><circle cx="196" cy="140" r="3" fill="#FFC20E"/>' +
      '<defs><linearGradient id="rd-yal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs></svg>';
  }
  // ===== Xaritadagi radio darsi: yozuvsiz tinglash + savollar (majburiy) =====
  function radioDars(q) {
    var m = SH.mavzular[q.m], qat = m.suhbatlar[0].qatorlar.slice(0, 6), bosqich = "tingla", eshitildi = false, oynayapti = false, tok = null;
    var savollar = [], to = 0, si = 0;
    function chiqish() { tok = null; radioToxtat(); orqaga = null; chiz(); }
    function ekran(ichi, past) {
      app.innerHTML = '<div class="dars rd-dars"><div class="dars-yuqori"><button class="yop" id="yop">' + ik("x") + '</button>' +
        '<div class="chiziq"><i style="width:' + Math.round(100 * (bosqich === "tingla" ? 0 : si) / (savollar.length + 1)) + '%"></i></div><div class="stat">' + ik("radio") + '</div></div>' +
        '<div class="mashq"><button class="rd-ust" id="rd-ust" aria-label="' + t("Yana tinglash") + '">' + radioSvg() + '<span class="rd-efir"><span class="rd-live">' + ik("radio") + ' ' + t("EFIRDA") + '</span><b>' + esc(t(m.nom)) + '</b></span></button>' +
        ichi + '</div><div class="dars-past" id="past">' + past + '</div></div>';
      $("#yop").onclick = function () { xabar("door-open", t("Chiqib ketasizmi?"), t("Bu darsdagi natijangiz saqlanmaydi."), [[t("Darsda qolish"), "", null], [t("Chiqish"), "oq", chiqish]]); };
      orqaga = function () { $("#yop").onclick(); return true; };
    }
    // 1-bosqich: tinglash
    function tinglash() {
      bosqich = "tingla";
      ekran('<div class="rd-dars-bosh"><small class="rd-izoh">' + t("Yozuvsiz, faqat quloq bilan tinglang — keyin savollar boʻladi") + '</small>' +
        '<button class="rd-katta" id="rd-ijro">' + ik("play") + '</button><div class="rd-qator-son" id="rd-son">' + qat.length + ' ' + t("ta gap") + '</div></div>',
        '<button class="tugma" id="tekshir"' + (eshitildi ? "" : " disabled") + '>' + t("Savollarga oʻtish") + '</button>');
      $("#rd-ijro").onclick = $("#rd-ust").onclick = function () { oynayapti ? toxta() : ijro(); };
      $("#tekshir").onclick = function () { toxta(); savollarniTuz(); savol(); };
    }
    function toxta() { tok = null; oynayapti = false; radioToxtat(); var d = document.querySelector(".rd-dars"); if (d) d.classList.remove("efirda"); var b = $("#rd-ijro"); if (b) b.innerHTML = ik(eshitildi ? "rotate-ccw" : "play"); }
    function ijro() {
      var mening = tok = {}, k = 0; oynayapti = true;
      document.querySelector(".rd-dars").classList.add("efirda"); $("#rd-ijro").innerHTML = ik("pause");
      radioShovqin(0.8);
      (function navbat() {
        if (tok !== mening) return;
        if (k >= qat.length) { eshitildi = true; toxta(); $("#tekshir").disabled = false; $("#rd-son").textContent = t("Yana tinglash mumkin"); return; }
        $("#rd-son").textContent = (k + 1) + " / " + qat.length;
        radioOvoz(AUDIO + qat[k].id + ".mp3", function () { k++; setTimeout(navbat, 600); });
      })();
    }
    // 2-bosqich: savollar (eshitilgan gapni topish, maʼnosi, kim aytdi)
    function savollarniTuz() {
      var tanlov = aralash(qat.slice()).slice(0, 4), turlar = ["ar", "uz", "kim", "uz"];
      savollar = tanlov.map(function (x, k) {
        var tur = turlar[k], boshqa = aralash(qat.filter(function (y) { return y.id !== x.id; }));
        if (tur === "kim") {
          var odam = []; qat.forEach(function (y) { if (odam.indexOf(y.k) < 0) odam.push(y.k); });
          if (odam.length < 2) tur = "ar"; else return { tur: "kim", x: x, v: aralash(odam), togri: x.k };
        }
        var v = aralash([x].concat(boshqa.slice(0, 3)));
        return { tur: tur, x: x, v: v.map(function (y) { return y.id; }), togri: x.id };
      });
      si = 0; to = 0;
    }
    function savol() {
      bosqich = "savol";
      if (si >= savollar.length) return yakun();
      var sv = savollar[si], sarl = sv.tur === "ar" ? "Qaysi gap eshitildi?" : sv.tur === "uz" ? "Bu gap nima degani?" : "Bu gapni kim aytdi?";
      var QM = {}; qat.forEach(function (y) { QM[y.id] = y; });
      ekran('<h2 class="savol rd-savol">' + t(sarl) + '</h2><div class="rd-maslahat">' + ik("rotate-ccw") + ' ' + t("Qayta tinglash uchun radioga bosing") + '</div><div class="variantlar">' +
        sv.v.map(function (v) {
          var ich = sv.tur === "kim" ? esc(t((SH.odamlar[v] || {}).uz || v)) : sv.tur === "ar" ? '<span class="ar">' + QM[v].ar + '</span>' : esc(t(QM[v].uz));
          return '<button class="variant" data-v="' + v + '">' + ich + '</button>';
        }).join("") + '</div>', '<button class="tugma" id="tekshir" disabled>' + t("Tekshirish") + '</button>');
      var tanl = null, dars = document.querySelector(".rd-dars"), oyna1 = function () {
        dars.classList.add("efirda"); radioOvoz(AUDIO + sv.x.id + ".mp3", function () { dars.classList.remove("efirda"); });
      };
      $("#rd-ust").onclick = oyna1; setTimeout(oyna1, 250);
      $$(".variant").forEach(function (b) { b.onclick = function () {
        if (bosqich !== "savol") return;
        $$(".variant").forEach(function (x) { x.classList.remove("tanlangan"); }); b.classList.add("tanlangan"); tanl = b.getAttribute("data-v"); $("#tekshir").disabled = false; }; });
      $("#tekshir").onclick = function () {
        if (bosqich !== "savol") { si++; return savol(); }
        bosqich = "javob"; var ok = tanl === sv.togri; if (ok) to++;
        signal(ok); radioToxtat();
        $$(".variant").forEach(function (x) { var v = x.getAttribute("data-v"); x.classList.remove("tanlangan"); if (v === sv.togri) x.classList.add("togri"); else if (v === tanl) x.classList.add("xato"); });
        var past = $("#past"); past.className = "dars-past " + (ok ? "togri" : "xato");
        past.innerHTML = '<div class="natija-sarlavha">' + ik(ok ? "circle-check" : "circle-x") + ' ' + t(ok ? "Barakalla!" : "Notoʻgʻri") + '</div>' +
          '<div class="natija-matn"><span class="ar">' + sv.x.ar + '</span> — ' + esc(t(sv.x.uz)) + '</div><button class="tugma" id="tekshir">' + t("Davom etish") + '</button>';
        xatoTugma($(".natija-sarlavha", past), sv.x);
        $("#tekshir").onclick = function () { si++; savol(); };
      };
    }
    function yakun() {
      S.maxsus = S.maxsus || {}; S.maxsus[q.kalit] = true; var mq = xpQosh(15); S.elmas = (S.elmas || 0) + 3 + (mq ? 10 : 0); seriyaUzayt(); effekt(mq ? "maqsad" : "yakun"); saqla();
      bosqich = "yakun";
      ekran('<div class="rd-dars-bosh"><h2>' + t("Radio tinglandi!") + '</h2>' +
        '<p class="rd-natija">' + t("{n} ta savolga toʻgʻri javob").replace("{n}", to + "/" + savollar.length) + ' · +15 XP</p>' +
        (mq ? '<div class="maqsad-banner">' + ik("target") + ' ' + t("Kunlik maqsad bajarildi!") + ' ' + S.maqsad + ' XP</div>' : "") + '</div>',
        '<button class="tugma" id="tekshir">' + t("Davom etish") + '</button>');
      $("#yop").onclick = chiqish;
      $("#tekshir").onclick = function () { orqaga = null; chiz(); };
    }
    tinglash();
  }
  function radioOyna() {
    var kor = radioKorsatuvlar();
    if (!kor.length) return xabar("radio", t("Radio boʻsh"), t("Avval bir nechta suhbatni oching — radio ochilgan suhbatlardan tuziladi."));
    // efir tartibi: aralashtirilgan, oxirgi joy eslab qolinadi
    var R = S.radio || {}, ids = kor.map(function (k) { return k.id; });
    if (!R.tartib || R.tartib.length !== ids.length || R.tartib.some(function (x) { return ids.indexOf(x) < 0; })) R = { tartib: aralash(ids.slice()), k: 0, q: 0 };
    S.radio = R;
    var KM = {}; kor.forEach(function (k) { KM[k.id] = k; });
    var oynayapti = false, tok = null;
    var p = el('<div class="parda"><div class="varaq radio radio2"><div class="rd-sahna">' + radioSvg() + '</div>' +
      '<div class="rd-efir"><span class="rd-live">' + ik("radio") + ' ' + t("EFIRDA") + '</span><b id="rd-korsatuv"></b><small id="rd-raqam"></small></div>' +
      '<div class="radio-ekran"><div class="ar" id="rd-ar"></div><div class="uz" id="rd-uz"></div></div>' +
      '<div class="rd-chiziq"><i id="rd-chiziq"></i></div>' +
      '<div class="radio-boshqar"><button id="rd-old" title="' + t("Oldingi koʻrsatuv") + '">' + ik("skip-back") + '</button><button class="asosiy" id="rd-oyna">' + ik("play") + '</button><button id="rd-key" title="' + t("Keyingi koʻrsatuv") + '">' + ik("skip-forward") + '</button></div>' +
      '<label class="radio-tarjima"><input type="checkbox" id="rd-tr"' + (S.radioTarjima !== false ? " checked" : "") + '> ' + t("Tarjimani koʻrsatish") + '</label>' +
      '<button class="tugma oq" id="rd-yop">' + t("Yopish") + '</button></div></div>');
    modalRoot.innerHTML = ""; modalRoot.appendChild(p);
    function joriy() { return KM[R.tartib[R.k]]; }
    function korsat() {
      var k = joriy(), q = k.q[Math.min(R.q, k.q.length - 1)];
      $("#rd-korsatuv", p).textContent = t(k.nom);
      $("#rd-raqam", p).textContent = t("{n}-koʻrsatuv").replace("{n}", R.k + 1) + " / " + R.tartib.length + " · " + k.cefr;
      $("#rd-ar", p).textContent = q ? (S.harakatsiz ? harakatsiz(q.ar) : q.ar) : "";
      $("#rd-uz", p).textContent = q ? t(q.uz) : ""; $("#rd-uz", p).style.display = S.radioTarjima !== false ? "" : "none";
      $("#rd-chiziq", p).style.width = Math.round(100 * (R.q + (oynayapti ? 1 : 0)) / k.q.length) + "%";
      $("#rd-oyna", p).innerHTML = oynayapti ? ik("pause") : ik("play");
      p.querySelector(".radio2").classList.toggle("efirda", oynayapti);
      p.querySelector(".rd-strelka").setAttribute("transform", "translate(" + Math.round(70 * R.k / Math.max(1, R.tartib.length - 1)) + " 0)");
    }
    function qator() {
      var mening = tok, k = joriy();
      if (R.q >= k.q.length) return keyingiKorsatuv(true);
      korsat();
      if (audio) { audio.pause(); audio.onended = null; }
      radioOvoz(AUDIO + k.q[R.q].id + ".mp3", function () { if (tok !== mening) return; setTimeout(function () { if (tok !== mening) return; R.q++; qator(); }, 700); });
    }
    function efirBoshla(shovqin) {
      var mening = tok = {}; oynayapti = true; korsat();
      if (audio) { audio.pause(); audio.onended = null; } radioToxtat();
      if (shovqin) { radioShovqin(0.9); setTimeout(function () { if (tok === mening) qator(); }, S.effekt ? 1500 : 200); }
      else qator();
    }
    function keyingiKorsatuv(avto) {
      R.k = (R.k + 1) % R.tartib.length; R.q = 0;
      if (R.k === 0) R.tartib = aralash(R.tartib); // hammasi tinglandi — yangi tartib
      saqla(); oynayapti ? efirBoshla(true) : korsat();
    }
    function toxta() { tok = null; oynayapti = false; radioToxtat(); if (audio) { audio.pause(); audio.onended = null; } korsat(); saqla(); }
    $("#rd-oyna", p).onclick = function () { oynayapti ? toxta() : efirBoshla(R.q === 0); };
    $("#rd-key", p).onclick = function () { keyingiKorsatuv(false); };
    $("#rd-old", p).onclick = function () { R.k = (R.k - 1 + R.tartib.length) % R.tartib.length; R.q = 0; saqla(); oynayapti ? efirBoshla(true) : korsat(); };
    $("#rd-tr", p).onchange = function () { S.radioTarjima = this.checked; korsat(); };
    $("#rd-yop", p).onclick = function () { toxta(); yopModal(); };
    orqaga = function () { toxta(); yopModal(); return true; };
    korsat();
  }

  // ================= G: statistika va ulashish =================
  function kalitKun(d) { return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function statistikaOyna() {
    var xk = S.xpKun || {}, faol = 0, jami30 = 0, eng = 0;
    var kal = '<div class="kalendar">';
    for (var k = 34; k >= 0; k--) {
      var d = new Date(Date.now() - k * 864e5), x = xk[kalitKun(d)] || 0, daraja = !x ? 0 : x < S.maqsad / 2 ? 1 : x < S.maqsad ? 2 : 3;
      if (k < 30) { jami30 += x; if (x) faol++; }
      kal += '<i class="d' + daraja + (k === 0 ? " bugun" : "") + '"></i>';
    }
    kal += '</div>';
    Object.keys(xk).forEach(function (q) { eng = Math.max(eng, xk[q]); });
    var mustahkam = Object.keys(S.organilgan).filter(function (id) { return sozKuchi(id) >= 0.75; }).length;
    var html = '<div class="stat-jadval">' +
      [["flame", Math.max(S.engUzunSeriya || 0, S.seriya || 0), "eng uzun seriya"], ["calendar", faol + "/30", "faol kun (30 kun)"], ["zap", jami30, "XP (30 kun)"], ["trophy", eng, "bir kunda eng koʻp XP"],
       ["message-circle", Object.keys(S.suhbatMashq || {}).length, "suhbat mashqi"], ["brain", mustahkam, "mustahkam soʻz"]].map(function (r) {
        return '<div>' + ik(r[0]) + '<b>' + r[1] + '</b><small>' + t(r[2]) + '</small></div>'; }).join("") + '</div>' +
      '<div class="stat-sarlavha">' + t("Soʻnggi 5 hafta") + '</div>' + kal +
      '<div class="kal-izoh"><i class="d0"></i>' + t("dars yoʻq") + ' <i class="d1"></i><i class="d2"></i><i class="d3"></i>' + t("maqsad bajarildi") + '</div>' +
      '<div class="stat-sarlavha">' + t("Shu hafta") + '</div>' + haftaGrafik();
    xabar("chart-column", t("Statistika"), html, [[t("Natijani ulashish"), "", ulashish], [t("Yopish"), "oq", null]]);
  }
  function ulashish() {
    var matn = t("TilBil ilovasida arab tilini oʻrganyapman!") + "\n" + joriySeriya() + " " + t("kunlik seriya") + " · " + S.xp + " XP · " +
      Object.keys(S.organilgan).length + " " + t("ta soʻz va ibora") + " · " + (S.darsSoni || 0) + " " + t("ta dars") + ".";
    if (window.Android && Android.ulash) return Android.ulash(matn, "TilBil");
    if (navigator.share) return navigator.share({ text: matn }).catch(function () {});
    try { navigator.clipboard.writeText(matn); } catch (e) {}
    xabar("check", t("Nusxalandi"), esc(matn));
  }

  // --- Profil ---
  function almash(k, qiymat) {
    return '<button class="kalitcha' + (qiymat ? " on" : "") + '" data-' + k + '="' + (qiymat ? "0" : "1") + '" role="switch" aria-checked="' + !!qiymat + '" aria-label="' + (qiymat ? t("Yoqiq") : t("Oʻchiq")) + '"><i></i></button>';
  }
  function profilEkran() {
    var sozSoni = Object.keys(S.organilgan).length;
    // Minimal profil: statistika bitta qatorda, sozlamalar guruhlangan ixcham roʻyxatda, yoqish/oʻchirish — kalitcha
    function qator(nom, ong, izoh) { return '<div class="pf-qator"><span class="pf-nom">' + nom + (izoh ? '<small>' + izoh + '</small>' : "") + '</span>' + ong + '</div>'; }
    function guruh(sarlavha, ichi) { return '<div class="pf-sarlavha">' + sarlavha + '</div><div class="pf-guruh">' + ichi + '</div>'; }
    function havola(id, matn) { return '<button class="pf-havola" id="' + id + '">' + matn + ik("chevron-right") + '</button>'; }
    var html = '<div class="ekran">' + yuqoriPanel() + '<div class="sahifa pf-sahifa">' +
      '<div class="pf-bosh"><h2>' + t("Profil") + '</h2><div class="pf-ikonlar"><button id="stat-b" title="' + t("Statistika") + '">' + ik("chart-column") + '</button>' +
      '<button id="ulash-b" title="' + t("Ulashish") + '">' + ik("share-2") + '</button></div></div>' +
      '<div class="pf-stat">' +
      '<div><span class="r-olov">' + ik("flame") + '</span><b>' + joriySeriya() + '</b><small>' + t("kunlik seriya") + '</small></div>' +
      '<div><span class="r-xp">' + ik("zap") + '</span><b>' + S.xp + '</b><small>' + t("jami") + " XP" + '</small></div>' +
      '<div><span class="r-kok">' + ik("library") + '</span><b>' + S.darsSoni + '</b><small>' + t("dars oʻtildi") + '</small></div>' +
      '<div><span class="r-yashil">' + ik("a-large-small") + '</span><b>' + sozSoni + '</b><small>' + t("soʻz va ibora") + '</small></div></div>' +
      guruh(t("Oʻqish"),
        qator(t("Darajam"), havola("daraja-s", drNomi(joriyDaraja()))) +
        qator(t("Kunlik maqsad"), havola("maqsad-s", S.maqsad + " XP")) +
        qator(t("Yumshoq rejim"), almash("yu", S.yumshoq), t("Xato qilganda yurak kamaymaydi")) +
        qator(t("Dam olish rejimi"), havola("tatil-s", tatilFaol() ? t("Yoqiq") : t("Oʻchiq")))) +
      guruh(t("Til"),
        qator(t("Kurs"), havola("kurs-s", esc(kursNomi(KURS, S.til)))) +
        (EN ? "" : qator(t("Ilova tili"), '<div class="almash til-almash">' + [["uz", "UZ"], ["en", "EN"], ["ru", "RU"], ["tr", "TR"]].concat(["uz", "en", "ru", "tr"].indexOf(S.til || "uz") < 0 ? [[S.til, S.til.toUpperCase()]] : []).map(function (x) {
          return '<button data-til="' + x[0] + '" class="' + ((S.til || "uz") === x[0] ? "on" : "") + '">' + x[1] + '</button>'; }).join("") + '</div>')) +
        (S.til && S.til !== "uz" ? "" : qator(t("Alifbo"), '<div class="almash"><button data-a="lotin" class="' + (S.alifbo === "lotin" ? "on" : "") +
          '">Lotin</button><button data-a="kirill" class="' + (S.alifbo === "kirill" ? "on" : "") + '">Кирилл</button></div>'))) +
      guruh(t("Ovoz va eslatma"),
        qator(t("Ovoz"), almash("o", S.ovoz)) +
        qator(t("Effekt tovushlari"), almash("ef", S.effekt)) +
        qator(t("Titrash"), almash("ti", S.titroq)) +
        qator(t("Kunlik eslatma"), '<div class="eslatma-q"><input type="time" id="es-vaqt" value="' + (S.eslatmaVaqt || "19:00") + '">' + almash("es", S.eslatma) + '</div>',
          window.Android && Android.eslatma ? "" : t("Faqat Android ilovada ishlaydi"))) +
      guruh(t("Koʻrinish"),
        qator(t("Mavzu"), '<div class="almash"><button data-q="0" class="' + (S.qora ? "" : "on") + '">' + ik("sun") + '</button><button data-q="1" class="' + (S.qora ? "on" : "") + '">' + ik("moon") + '</button></div>') +
        qator(t("Asosiy rang"), '<div class="rang-tanlov">' + Object.keys(RANGLAR).map(function (r) {
          return '<button data-r="' + r + '" class="' + ((S.rang || "yashil") === r ? "on" : "") + '" style="background:' + RANGLAR[r] + '"></button>'; }).join("") + '</div>')) +
      guruh(t("Maʼlumotlar"),
        qator(t("Zaxira nusxa"), havola("zaxira-s", t("Saqlash / tiklash"))) +
        qator(xm(11), '<small>' + xm(12).replace("{n}", TILBIL_XATO_UI.soni()) + '</small>') +
        (EN ? "" : qator(t("Ovozlarni tekshirish"), havola("ovoz-tek", t("Ochish"))))) +
      '<button class="havola pf-tozala" id="tozala">' + t("Taraqqiyotni oʻchirish") + '</button>' +
      '<div class="pf-versiya">TilBil · sinov versiyasi</div>' +
      '</div>' + menyu() + '</div>';
    app.innerHTML = html;
    menyuUlash();
    $$("[data-a]").forEach(function (b) { b.onclick = function () { S.alifbo = b.getAttribute("data-a"); saqla(); chiz(); }; });
    $$("[data-til]").forEach(function (b) { b.onclick = function () { tilQoy(b.getAttribute("data-til")); chiz(); }; });
    $$("[data-q]").forEach(function (b) { b.onclick = function () { S.qora = b.getAttribute("data-q") === "1"; saqla(); chiz(); }; });
    $$("[data-r]").forEach(function (b) { b.onclick = function () { S.rang = b.getAttribute("data-r"); saqla(); chiz(); }; });
    $$("[data-o]").forEach(function (b) { b.onclick = function () { S.ovoz = b.getAttribute("data-o") === "1"; saqla(); chiz(); }; });
    $$("[data-ef]").forEach(function (b) { b.onclick = function () { S.effekt = b.getAttribute("data-ef") === "1"; saqla(); chiz(); if (S.effekt) effekt("togri"); }; });
    $$("[data-ti]").forEach(function (b) { b.onclick = function () { S.titroq = b.getAttribute("data-ti") === "1"; saqla(); chiz(); titrat(40); }; });
    $$("[data-yu]").forEach(function (b) { b.onclick = function () { S.yumshoq = b.getAttribute("data-yu") === "1"; saqla(); chiz(); }; });
    $("#maqsad-s").onclick = maqsadOyna; $("#daraja-s").onclick = darajaOyna; $("#tatil-s").onclick = tatilOyna; $("#zaxira-s").onclick = zaxiraOyna; if ($("#ovoz-tek")) $("#ovoz-tek").onclick = ovozTekshir; $("#kurs-s").onclick = kurslarOyna;
    $("#stat-b").onclick = statistikaOyna; $("#ulash-b").onclick = ulashish;
    function eslatmaQoy() {
      var v = ($("#es-vaqt").value || "19:00").split(":"); S.eslatmaVaqt = $("#es-vaqt").value || "19:00"; saqla();
      try { if (window.Android && Android.eslatma) Android.eslatma(!!S.eslatma, +v[0], +v[1]); } catch (e) {}
    }
    $$("[data-es]").forEach(function (b) { b.onclick = function () { S.eslatma = b.getAttribute("data-es") === "1"; eslatmaQoy(); chiz(); }; });
    $("#es-vaqt").onchange = eslatmaQoy;
    $("#tozala").onclick = function () {
      xabar("triangle-alert", t("Ishonchingiz komilmi?"), t("Barcha XP, seriya va oʻtilgan darslar oʻchib ketadi."),
        [[t("Ha, oʻchirish"), "qizil", function () { var a = S.alifbo; S = yangiHolat(); S.alifbo = a; S.kirgan = true; saqla(); sahifa = "xarita"; chiz(); }],
         [t("Bekor qilish"), "oq", null]]);
    };
  }

  // ---------- Mashqlar yaratish ----------
  function sozlar(ar) {
    if (!EN) return ar.replace(/[؟،.!?]/g, "").trim().split(/\s+/);
    if (SOZ_MAP[ar]) return SOZ_MAP[ar].slice();
    return ar.replace(/[؟،؛.!?,;:«»„“”"。、！？，।¿¡…]/g, " ").replace(/\s[–—-]\s/g, " ").trim().split(/\s+/);
  }
  function kopSozli(it) { return !it.royxat && !it.yoz && sozlar(it.ar).length >= 2; }

  function avvalgiOrganilgan(i) {
    var r = [];
    for (var k = 0; k < i; k++) { var d = DARSLAR[k]; r = r.concat(D.units[d.u].darslar[d.d]); }
    return r.filter(function (id) { return S.organilgan[id] || true; });
  }
  // ===== Chalgʻituvchi variantlar: oʻxshash va adashtiriladigan narsalar birinchi =====
  // (erkak/ayol juftlari, bir guruhdagi soʻzlar: sonlar, ranglar, olmoshlar, kunlar; oʻxshash harflar)
  var JINS_RE = /\s*\((erkak|ayol|qiz|yigit|erkaklar|ayollar)( uchun| jins| jinsi)?\)\s*/g;
  var HARAKAT_RE = /[\u064B-\u0652\u0670\u0640]/g;
  var HARF_GURUH = ["بتثن", "جحخ", "دذ", "رز", "سش", "صض", "طظ", "عغ", "فق", "كل", "هة", "وي"];
  var OXIR = "(?=$|[\\s,(?!.])";
  var SOZ_GURUH = [
    "(men|sen|u|biz|siz|ular|sizlar|ikkalangiz)" + OXIR,
    "\\(\\d+\\)|^(bir|ikki|uch|toʻrt|besh|olti|yetti|sakkiz|toʻqqiz|oʻn|yigirma|oʻttiz|qirq|ellik|yuz|ming|million)" + OXIR,
    "(qizil|koʻk|yashil|sariq|oq|qora|jigarrang|pushti|kulrang|moviy|rang)" + OXIR,
    "(shanba|yakshanba|dushanba|seshanba|chorshanba|payshanba|juma)",
    "(bugun|ertaga|kecha|ertalab|kechqurun|kechasi|hozir|tun|kun|hafta|oy|yil|daqiqa|soat)" + OXIR,
    "(ota|ona|aka|uka|opa|singil|oʻgʻil|qiz|bobo|buvi|xola|amaki|togʻa|oila|erim|xotin|bola|bolalar|qarindoshlar)" + OXIR,
    "(nima|kim|qayerda|qayerdan|qachon|nechta|qanday|nega|qaysi|necha)" + OXIR,
    "(oʻng|chap|yaqin|uzoq|ustida|ichida|oldida|yonida|orqasida|ostida|toʻgʻriga|u yerda|bu yerda|atrofida)" + OXIR,
    "(bu|ana u|shu|bular)" + OXIR,
    "(katta|kichik|uzun|qisqa|baland|past|issiq|sovuq|qimmat|arzon|yangi|eski|yaxshi|yomon|tez|sekin|keng|tor|ogʻir|yengil|oson|qiyin|chiroyli|kattaroq|kichikroq|uzunroq|arzonroq)" + OXIR,
    "(xayrli tong|xayrli kech|salom|assalomu|va alaykum|xush kelibsiz|xayr|rahmat|katta rahmat|arzimaydi|iltimos|kechirasiz|marhamat)",
    "(maktab|masjid|kasalxona|kutubxona|bozor|bank|universitet|restoran|mehmonxona|muzey|bogʻ|uy|oshxona|xona|zavod|dorixona|aeroport|vokzal|bekat|doʻkon|shahar|qishloq|kafe|novvoyxona)" + OXIR,
    "(suv|non|choy|qahva|sut|olma|goʻsht|baliq|shoʻrva|salat|shakar|asal|meva|sabzavot|uzum|anor|apelsin|sharbat|tort)" + OXIR,
    "(koʻylak|shim|poyabzal|palto|kiyim|sumka|soat)" + OXIR,
    "(sigir|qoʻy|mushuk|qushlar|tuya|fil|jirafa|ot|hayvon|eshak)",
    "(qish|bahor|yoz|kuz|qor|yomgʻir|harorat|ob-havo|havo|bulutli)" + OXIR].map(function (x) { return new RegExp("^" + x, "i"); });
  SOZ_GURUH[1] = new RegExp("\\(\\d+\\)|^(bir|ikki|uch|toʻrt|besh|olti|yetti|sakkiz|toʻqqiz|oʻn|yigirma|oʻttiz|qirq|ellik|yuz|ming|million)" + OXIR, "i");
  var ITEM_UNIT = null;
  function itemUnit(id) {
    if (!ITEM_UNIT) { ITEM_UNIT = {}; D.units.forEach(function (u, ui) { u.darslar.forEach(function (l) { l.forEach(function (x) { if (ITEM_UNIT[x] == null) ITEM_UNIT[x] = ui; }); }); }); }
    return ITEM_UNIT[id];
  }
  function arSkelet(s) { return String(s || "").replace(HARAKAT_RE, "").replace(/[أإآ]/g, "ا").trim(); }
  function chalgBall(id, x, maydon) {
    var a = ITEM[id], b = ITEM[x], ball = 0;
    var ua = String(a.uz || "").toLowerCase(), ub = String(b.uz || "").toLowerCase();
    // 1) erkak/ayol jufti: maʼno bir xil, faqat jins farq qiladi (هُوَ / هِيَ, أَنْتَ / أَنْتِ, طَالِب / طَالِبَة)
    var sonA = ua.match(/\d+/), sonB = ub.match(/\d+/);
    if (sonA && sonB && sonA[0] === sonB[0]) return -100; // ٣ va «uch (3)» — ikkalasi ham toʻgʻri boʻlib qoladi
    if (/^\d+$/.test(ua) && /^\d+$/.test(ub)) ball += 14;
    var na = ua.replace(JINS_RE, " ").trim(), nb = ub.replace(JINS_RE, " ").trim();
    if (na && na === nb && ua !== ub) ball += 30;
    else {
      // maʼnosi bir xil yoki ustma-ust tushadigan (sinonim) variantlar — ikkita toʻgʻri javob boʻlib qolmasin
      var qa = na.replace(/\([^)]*\)/g, "").split(/[,;]/).map(function (z) { return z.trim(); }).filter(Boolean);
      var qb = nb.replace(/\([^)]*\)/g, "").split(/[,;]/).map(function (z) { return z.trim(); }).filter(Boolean);
      if (qa.some(function (z) { return qb.indexOf(z) >= 0; })) return -100;
    }
    var sa = arSkelet(a.ar), sb = arSkelet(b.ar);
    if (sa && sa === sb) ball += 25;                                         // faqat harakat farqi
    else if (sa.replace(/[ةه]$/, "") === sb.replace(/[ةه]$/, "") && sa.length > 1) ball += 25; // ـة bilan farq
    // 2) bir maʼno guruhidagi soʻzlar
    for (var g = 0; g < SOZ_GURUH.length; g++) if (SOZ_GURUH[g].test(ua) && SOZ_GURUH[g].test(ub)) { ball += 12; break; }
    // 3) harflar: shakli oʻxshash harflar
    if (x.slice(0, 2) === "h_") {
      if (sa === sb && (yakkaHarf(id) || yakkaHarf(x))) return -100; // ب va بَ — harfning oʻzi, chalgʻituvchi emas
      if ((sa.length === 1) !== (sb.length === 1)) ball -= 10;
      var ha = sa.charAt(0), hb = sb.charAt(0);
      HARF_GURUH.forEach(function (gr) { if (gr.indexOf(ha) >= 0 && gr.indexOf(hb) >= 0) ball += 20; });
    }
    // 4) bir xil tur (soʻz/ibora), uzunligi yaqin, umumiy harflar
    ball += kopSozli(a) === kopSozli(b) ? 4 : -8;
    if (itemUnit(id) != null && itemUnit(id) === itemUnit(x)) ball += 4;
    var la = String(maydon === "ar" ? sa : ua).length, lb = String(maydon === "ar" ? sb : ub).length;
    ball += Math.max(0, 3 - Math.abs(la - lb) / 3);
    var umumiy = 0; for (var k = 0; k < sa.length; k++) if (sb.indexOf(sa.charAt(k)) >= 0) umumiy++;
    ball += Math.min(3, umumiy / 2);
    return ball;
  }
  function chalgituvchi(id, soni, hovuz, maydon) {
    var it = ITEM[id], kor = {}; kor[it[maydon]] = 1; kor[it.uz] = 1;
    var harf = function (x) { return x.slice(0, 2) === "h_"; }, turi = harf(id);
    var hov = {}; hovuz.forEach(function (x) { hov[x] = 1; });
    var nomzod = {};
    hovuz.forEach(function (x) { nomzod[x] = 1; });
    D.items.forEach(function (x) { if (!nomzod[x.id] && chalgBall(id, x.id, maydon) >= 12) nomzod[x.id] = 1; });
    var royxat = Object.keys(nomzod).filter(function (x) { return x !== id && ITEM[x] && harf(x) === turi; }).map(function (x) {
      return { x: x, b: chalgBall(id, x, maydon) + (hov[x] ? 3 : 0) + Math.random() * 4 };
    }).filter(function (o) { return o.b > -50;
    }).sort(function (p, q) { return q.b - p.b; });
    var r = [];
    royxat.forEach(function (o) {
      if (r.length >= soni) return;
      var v = ITEM[o.x][maydon], u = ITEM[o.x].uz;
      if (kor[v] || kor[u]) return; kor[v] = 1; kor[u] = 1; r.push(o.x);
    });
    if (r.length < soni) {
      aralash(D.items.map(function (x) { return x.id; })).forEach(function (x) {
        if (r.length >= soni || x === id || harf(x) !== turi) return;
        var v = ITEM[x][maydon]; if (kor[v]) return; kor[v] = 1; r.push(x);
      });
    }
    return r;
  }

  function darsMashqlari(i) {
    var d = DARSLAR[i], u = D.units[d.u], yangi = u.darslar[d.d];
    var oldin = avvalgiOrganilgan(i);
    var hovuz = [].concat.apply([], u.darslar).concat(oldin);
    var boshi = [], qolgan = [];
    yangi.forEach(function (id) {
      if (!S.organilgan[id]) boshi.push({ tur: "tanishtir", id: id });
      boshi.push({ tur: "ar2uz", id: id });
    });
    var yozildi = 0;
    yangi.forEach(function (id) {
      var it = ITEM[id];
      if (it.tanish) return; // hamma biladigan iboralar: faqat tanishtirish va bitta savol
      if (yakkaHarf(id)) {
        qolgan.push({ tur: "chiz", id: id });
        if (BOGLANMAS.indexOf(it.ar) < 0 || Math.random() < 0.5) qolgan.push({ tur: "shakl", id: id });
        return;
      }
      qolgan.push({ tur: Math.random() < 0.5 ? "tingla" : "uz2ar", id: id });
      if (kopSozli(it)) qolgan.push({ tur: "tartib", id: id });
      if (!yozildi && id.slice(0, 2) !== "h_" && yozsaBoladi(it) && S.organilgan[id]) { qolgan.push({ tur: "yoz", id: id }); yozildi++; }
    });
    if (!yozildi) aralash(oldin).some(function (id) { if (id.slice(0, 2) !== "h_" && yozsaBoladi(ITEM[id])) { qolgan.push({ tur: "yoz", id: id }); return true; } });
    if (yangi.length + oldin.length >= 3) {
      var j = yangi.slice(0, 4);
      aralash(oldin).forEach(function (x) { if (j.length < 4 && j.indexOf(x) < 0) j.push(x); });
      if (j.length >= 3) qolgan.push({ tur: "juft", ids: j });
    }
    aralash(oldin).slice(0, 2).forEach(function (id) {
      qolgan.push({ tur: ["ar2uz", "uz2ar", "tingla"][Math.floor(Math.random() * 3)], id: id });
    });
    return tayyorla(boshi.concat(aralash(qolgan)), hovuz);
  }
  function takrorMashqlari(rejim) {
    var ids = Object.keys(S.organilgan).filter(function (id) { return ITEM[id]; }), tanlov;
    if (rejim === "xato") tanlov = (S.xatolar || []).filter(function (id) { return ITEM[id]; }).slice(-10);
    else {
      var kel = muddatiKelgan(); tanlov = kel.slice(0, 8);
      if (tanlov.length < 8) aralash(ids).sort(function (x, y) { return sozKuchi(x) - sozKuchi(y); }).forEach(function (id) { if (tanlov.length < 8 && tanlov.indexOf(id) < 0) tanlov.push(id); });
    }
    var m = aralash(tanlov).map(function (id) {
      var r = Math.random(), tur = r < 0.25 ? "ar2uz" : r < 0.45 ? "uz2ar" : r < 0.65 ? "tingla" : r < 0.82 ? "yoz" : "tartib";
      if (tur === "tartib" && !kopSozli(ITEM[id])) tur = "ar2uz";
      if (tur === "yoz" && (id.slice(0, 2) === "h_" || !yozsaBoladi(ITEM[id]))) tur = "uz2ar";
      if (yakkaHarf(id) && Math.random() < 0.4) tur = "shakl";
      return { tur: tur, id: id };
    });
    return tayyorla(m, ids);
  }
  function tayyorla(list, hovuz) {
    return list.map(function (m) {
      if (m.tur === "tingla" && (!S.ovoz || !ovBor(m.id))) m.tur = m.id.length % 2 ? "ar2uz" : "uz2ar";
      if (m.tur === "ar2uz") m.var = aralash([m.id].concat(chalgituvchi(m.id, 3, hovuz, "uz")));
      if (m.tur === "uz2ar" || m.tur === "tingla") m.var = aralash([m.id].concat(chalgituvchi(m.id, 3, hovuz, "ar")));
      if (m.tur === "shakl") {
        var harflar = hovuz.concat(D.items.map(function (x) { return x.id; })).filter(function (x) { return yakkaHarf(x) && x !== m.id; });
        var tv = [m.id]; aralash(harflar).map(function (x) { return { x: x, b: chalgBall(m.id, x, "ar") + Math.random() * 6 }; })
          .sort(function (p, q) { return q.b - p.b; }).forEach(function (o) { if (tv.length < 4 && tv.indexOf(o.x) < 0 && ITEM[o.x].ar !== ITEM[m.id].ar) tv.push(o.x); });
        m.var = aralash(tv);
        var sh = BOGLANMAS.indexOf(ITEM[m.id].ar) >= 0 ? [1, 3] : [1, 2, 3];
        m.shakl = sh[Math.floor(Math.random() * sh.length)];
      }
      if (m.tur === "tartib") {
        var togri = sozlar(ITEM[m.id].ar), qosh = [];
        // qoʻshimcha soʻzlar: gapdagi soʻzlarga oʻxshashlari (هُوَ / هِيَ, أَنْتَ / أَنْتِ) birinchi
        aralash(hovuz).map(function (x) { return { x: x, b: chalgBall(m.id, x, "ar") + Math.random() * 6 }; }).sort(function (p, q) { return q.b - p.b; }).map(function (o) { return o.x; }).forEach(function (x) {
          sozlar(ITEM[x].ar).forEach(function (w) { if (qosh.length < 2 && togri.indexOf(w) < 0 && qosh.indexOf(w) < 0) qosh.push(w); });
        });
        m.sozlar = aralash(togri.concat(qosh));
      }
      m.hovuz = hovuz;
      return m;
    });
  }

  // ---------- Dars ekrani ----------
  var L = null; // joriy dars holati

  function darsniBoshla(i, takror, rejim) {
    yurakTikla();
    if (!takror && !S.yumshoq && S.yurak <= 0) return yurakYoq();
    var m = takror ? takrorMashqlari(rejim) : darsMashqlari(i);
    if (!m.length) return xabar("book-open", t(rejim === "xato" ? "Xatolar yoʻq" : "Takrorlash uchun soʻz yoʻq"), t(rejim === "xato" ? "Ajoyib! Hozircha tuzatiladigan xato yoʻq." : "Avval bir nechta dars oʻting."));
    L = { i: i, takror: takror, rejim: rejim, navbat: m, jami: m.length, bajarildi: 0, xato: 0, javob: null };
    mashqChiz();
  }
  function yurakYoq() {
    var bor = Object.keys(S.organilgan).length > 0;
    xabar("heart-crack", t("Yuraklar tugadi"), t("Yangi yurak ") + keyingiYurakDaqiqa() + t(" daqiqadan keyin keladi.") +
      (bor ? " " + t("Yoki takrorlash mashqini bajarib, 1 ta yurak oling.") : ""),
      (bor ? [[t("Takrorlab yurak olish"), "kok", function () { darsniBoshla(-1, true); }]] : []).concat([[t("Keyinroq"), "oq", null]]));
  }
  function darsdanChiq() {
    xabar("door-open", t("Chiqib ketasizmi?"), t("Bu darsdagi natijangiz saqlanmaydi."),
      [[t("Darsda qolish"), "", function () { orqaga = darsdanChiq; }], [t("Chiqish"), "oq", function () { L = null; chiz(); }]]);
    return true;
  }

  function mashqChiz() {
    if (L && !L.boshVaqt) L.boshVaqt = Date.now();
    orqaga = darsdanChiq;
    var m = L.navbat[0];
    L.javob = null;
    var foiz = Math.round(100 * L.bajarildi / (L.bajarildi + L.navbat.length));
    var html = '<div class="dars"><div class="dars-yuqori"><button class="yop" id="yop">' + ik("x") + '</button>' +
      '<div class="chiziq"><i style="width:' + foiz + '%"></i></div>' +
      '<div class="stat yurak">' + (L.takror ? ik("repeat") : L.afsona != null ? ik("crown") + " " + L.xato + "/2" : L.sakrash ? ik("circle-x") + " " + L.xato + "/3" : ik("heart") + " " + S.yurak) + '</div></div><div class="mashq' + (m.id && !ovBor(m.id) ? " jim" : "") + '" id="mashq"></div>' +
      '<div class="dars-past" id="past"><button class="tugma" id="tekshir" disabled>' + t("Tekshirish") + '</button></div></div>';
    app.innerHTML = html;
    $("#yop").onclick = darsdanChiq;
    var joy = $("#mashq"), it = m.id ? ITEM[m.id] : null;

    if (m.tur === "tanishtir") {
      joy.innerHTML = '<div class="karta"><span class="yangi">' + t("YANGI SOʻZ") + '</span>' +
        '<button class="karnay" id="k">' + ik("volume-2") + '</button><div class="ar">' + it.ar + '</div><div class="oq">' + esc(oqT(it.oq)) +
        '</div><div class="uz">' + esc(t(it.uz)) + '</div>' + (it.izoh ? '<div class="izoh">' + ik("lightbulb") + ' ' + esc(t(it.izoh)) + '</div>' : "") +
        (yakkaHarf(it.id) ? shakllarHtml(it.ar) : "") + mikHtml() + '</div>' +
        (L.sakrash || L.afsona != null ? "" : '<button class="bilaman" id="bilaman">' + ik("check-check") + ' ' + t("Bilaman — oʻtkazib yuborish") + '</button>');
      $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id); mikUlash(it.id);
      oyna(it.id);
      var b = $("#tekshir"); b.disabled = false; b.textContent = t("Davom etish");
      b.onclick = function () { L.navbat.shift(); L.bajarildi++; keyingi(); };
      if ($("#bilaman")) $("#bilaman").onclick = function () {
        // soʻz oʻrganilgan hisoblanadi, shu darsdagi boshqa savollari olib tashlanadi
        S.organilgan[it.id] = 1; srsQayd(it.id, true); srsQayd(it.id, true); saqla();
        L.navbat.shift(); L.bajarildi++;
        var oldin = L.navbat.length;
        L.navbat = L.navbat.filter(function (x) { return x.id !== it.id; });
        L.jami -= (oldin - L.navbat.length);
        keyingi();
      };
      return;
    }
    if (m.tur === "talaffuz") {
      joy.innerHTML = '<div class="karta"><span class="yangi talaffuz-belgi">' + ik("mic") + ' ' + t("TALAFFUZ") + '</span>' +
        '<button class="karnay" id="k">' + ik("volume-2") + '</button><div class="ar">' + it.ar + '</div><div class="oq">' + esc(oqT(it.oq)) +
        '</div><div class="uz">' + esc(t(it.uz)) + '</div>' + mikHtml() + '<div class="izoh">' + ik("lightbulb") + ' ' + t("Avval tinglang, soʻng «Oʻzim aytib koʻray»ni bosing. Ovozingiz asl talaffuz bilan ketma-ket eshittiriladi.") + '</div></div>';
      $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id); mikUlash(it.id);
      oyna(it.id);
      var bt = $("#tekshir"); bt.disabled = false; bt.textContent = t("Davom etish");
      bt.onclick = function () { if (mikYozuv && mikYozuv.state === "recording") mikYozuv.stop(); L.navbat.shift(); L.bajarildi++; keyingi(); };
      return;
    }
    if (m.tur === "ar2uz") {
      joy.innerHTML = '<div class="savol">' + t(yakkaHarf(it.id) ? "Bu qaysi harf?" : it.id.slice(0, 2) === "h_" && it.tekshirma ? "Bu qanday oʻqiladi?" : /^[٠-٩]+$/.test(it.ar) ? "Bu qaysi raqam?" : "Bu nima degani?") + '</div><div class="savol-qator"><button class="karnay" id="k">' + ik("volume-2") + '</button>' +
        '<div class="pufak' + (/^[٠-٩]+$/.test(it.ar) ? " raqam" : "") + '"><span class="ar">' + it.ar + '</span></div></div><div class="variantlar">' +
        m.var.map(function (id) { return '<button class="variant" data-id="' + id + '">' + esc(t(ITEM[id].uz)) + '</button>'; }).join("") + '</div>';
      if (sesIpucu(it)) { var kk = $("#k"); if (kk) kk.remove(); } // ovoz javobni aytib qoʻymasin
      else { $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id); oyna(it.id); }
      variantUlash();
    } else if (m.tur === "uz2ar" || m.tur === "tingla") {
      var bosh = m.tur === "tingla"
        ? '<div class="savol">' + t("Eshiting va toʻgʻrisini tanlang") + '</div><button class="karnay katta" id="k">' + ik("volume-2") + '</button>'
        : '<div class="savol">' + t("Arab tilida qanday boʻladi?") + '</div><div class="savol-qator"><div class="pufak" style="font-size:20px;font-weight:800">' + esc(t(it.uz)) + '</div></div>';
      joy.innerHTML = bosh + '<div class="variantlar">' +
        m.var.map(function (id) { return '<button class="variant" data-id="' + id + '"><span class="ar">' + ITEM[id].ar + '</span></button>'; }).join("") + '</div>';
      if (m.tur === "tingla") { $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id); oyna(it.id); }
      variantUlash();
    } else if (m.tur === "tartib") {
      joy.innerHTML = '<div class="savol">' + t("Arab tiliga tarjima qiling") + '</div><div class="savol-qator"><button class="karnay" id="k">' + ik("volume-2") + '</button>' +
        '<div class="pufak" style="font-size:19px;font-weight:800">' + esc(t(it.uz)) + '</div></div>' +
        '<div class="javob-joy" id="jj"></div><div class="sozlar" id="sz">' +
        m.sozlar.map(function (w, n) { return '<button class="soz" data-n="' + n + '"><span class="ar">' + w + '</span></button>'; }).join("") + '</div>';
      $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id);
      var tanlandi = [];
      var yangila = function () {
        $("#jj").innerHTML = tanlandi.map(function (n, k) { return '<button class="soz" data-k="' + k + '"><span class="ar">' + m.sozlar[n] + '</span></button>'; }).join("");
        $$("#sz .soz").forEach(function (b) { b.classList.toggle("ishlatilgan", tanlandi.indexOf(+b.getAttribute("data-n")) >= 0); });
        $$("#jj .soz").forEach(function (b) { b.onclick = function () { if (L.tekshirildi) return; tanlandi.splice(+b.getAttribute("data-k"), 1); yangila(); }; });
        L.javob = tanlandi.length ? tanlandi.map(function (n) { return m.sozlar[n]; }).join(" ") : null;
        $("#tekshir").disabled = !tanlandi.length;
      };
      $$("#sz .soz").forEach(function (b) {
        b.onclick = function () { if (L.tekshirildi) return; var n = +b.getAttribute("data-n"); if (tanlandi.indexOf(n) >= 0) return; tanlandi.push(n); yangila(); };
      });
      $("#tekshir").onclick = function () {
        tekshir(L.javob === sozlar(it.ar).join(" "), it);
      };
      return;
    } else if (m.tur === "juft") {
      juftChiz(m, joy);
      return;
    } else if (m.tur === "chiz") {
      chizishChiz(m, joy, it);
      return;
    } else if (m.tur === "shakl") {
      joy.innerHTML = '<div class="savol">' + t("Bu shakl qaysi harfniki?") + '</div><div class="savol-qator"><div class="pufak shakl-pufak"><span class="ar">' + harfShakli(it.ar, m.shakl) + '</span>' +
        '<small>' + t(SHAKL_NOM[m.shakl]) + '</small></div></div><div class="variantlar">' +
        m.var.map(function (id) { return '<button class="variant" data-id="' + id + '"><span class="ar katta-harf">' + ITEM[id].ar + '</span></button>'; }).join("") + '</div>';
      variantUlash();
    } else if (m.tur === "yoz") {
      yozishChiz(m, joy, it);
      return;
    }
    $("#tekshir").onclick = function () { tekshir(L.javob === it.id, it); };
  }

  // ================= F: yozish, harf shakllari, chizish, talaffuz =================
  var BOGLANMAS = ["ا", "د", "ذ", "ر", "ز", "و"];
  var SHAKL_NOM = ["Alohida", "Soʻz boshida", "Soʻz oʻrtasida", "Soʻz oxirida"];
  // harf, boʻgʻin, choʻziq unli yoki tanvin (lugʻatda soʻz sifatida koʻrsatilmaydi)
  function alifboBirlik(id) {
    if (!id || id.slice(0, 2) !== "h_" || !ITEM[id] || id.indexOf("h_w_") === 0) return false;
    var x = harfYadro(ITEM[id].ar);
    return x.length === 1 || (x.length === 2 && "اوي".indexOf(x.charAt(1)) >= 0);
  }
  function yakkaHarf(id) { return id && id.slice(0, 2) === "h_" && ITEM[id] && ITEM[id].ar.length === 1; }
  function harfShakli(h, n) {
    var T = "\u0640", bog = BOGLANMAS.indexOf(h) < 0;
    if (n === 0) return h;
    if (n === 1) return bog ? h + T : h;
    if (n === 2) return bog ? T + h + T : T + h;
    return T + h;
  }
  function shakllarHtml(h) {
    return '<div class="shakllar">' + [0, 1, 2, 3].map(function (n) {
      return '<div class="shakl"><span class="ar">' + harfShakli(h, n) + '</span><small>' + t(SHAKL_NOM[n]) + '</small></div>';
    }).join("") + '</div>' + (BOGLANMAS.indexOf(h) >= 0 ? '<div class="izoh">' + ik("info") + ' ' + t("Bu harf oʻzidan keyingi harfga ulanmaydi.") + '</div>' : "");
  }
  // Yozma javobni yumshoq solishtirish: harakat, hamza shakllari, ة/ه, ى/ي farqi hisobga olinmaydi
  function enNorm(s) { return String(s || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/[.,!?;:"«»()]/g, " ").replace(/\s+/g, " ").trim(); }
  function arNormYoz(s) {
    if (EN) return enNorm(s);
    return String(s || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/[ىئ]/g, "ي").replace(/ؤ/g, "و")
      .replace(/[؟،.!?,:؛«»"]/g, " ").replace(/\s+/g, " ").trim();
  }
  function yozsaBoladi(it) { if (EN) return false;
    if (/[٠-٩]/.test(it.ar)) return false; var n = arNormYoz(it.ar); return n.length >= 2 && n.length <= 14 && n.split(" ").length <= 2; }
  var KLAVIATURA = [["ض", "ص", "ث", "ق", "ف", "غ", "ع", "ه", "خ", "ح", "ج"], ["ش", "س", "ي", "ب", "ل", "ا", "ت", "ن", "م", "ك", "ط"], ["ذ", "ء", "ر", "ى", "ة", "و", "ز", "ظ", "د", "أ", "إ"]];
  function yozishChiz(m, joy, it) {
    var eshit = S.ovoz;
    joy.innerHTML = '<div class="savol">' + t(eshit ? "Eshitganingizni arabcha yozing" : "Arab tilida yozing") + '</div><div class="savol-qator">' +
      (eshit ? '<button class="karnay" id="k">' + ik("volume-2") + '</button>' : "") + '<div class="pufak" style="font-size:18px;font-weight:800">' + esc(t(it.uz)) + '</div></div>' +
      '<div class="yoz-joy ar" id="yj"></div><div class="yoz-izoh">' + t("Harakatlar (zabar, zer, pesh) shart emas") + '</div>' +
      '<div class="klav">' + KLAVIATURA.map(function (q) { return '<div class="klav-q">' + q.map(function (h) { return '<button class="kl" data-h="' + h + '">' + h + '</button>'; }).join("") + '</div>'; }).join("") +
      '<div class="klav-q"><button class="kl kl-del" data-h="del">' + ik("delete") + '</button><button class="kl kl-bosh" data-h=" ">' + t("boʻsh joy") + '</button></div></div>';
    if (eshit) { $("#k").onclick = function () { oyna(it.id); }; sekinQosh(it.id); oyna(it.id); }
    var matn = "";
    var yangila = function () { $("#yj").textContent = matn; $("#yj").classList.toggle("bosh", !matn); L.javob = matn; $("#tekshir").disabled = !arNormYoz(matn); };
    $$(".kl").forEach(function (b) {
      b.onclick = function () {
        if (L.tekshirildi) return;
        var h = b.getAttribute("data-h");
        if (h === "del") matn = matn.slice(0, -1); else if (h === " ") { if (matn && matn.slice(-1) !== " ") matn += " "; } else matn += h;
        yangila();
      };
    });
    yangila();
    $("#tekshir").onclick = function () { tekshir(arNormYoz(matn) === arNormYoz(it.ar), it); };
  }
  window.__tbYozJavob = function () { var m = L && L.navbat[0]; return m && m.tur === "yoz" ? arNormYoz(ITEM[m.id].ar) : null; };

  // Harfni barmoq bilan chizish: chizilgan chiziq harf shaklini qanchalik qoplaganini tekshiradi
  function chizishChiz(m, joy, it) {
    var O = 260;
    joy.innerHTML = '<div class="savol">' + t("Harfni barmogʻingiz bilan chizing") + '</div><div class="savol-qator"><button class="karnay" id="k">' + ik("volume-2") + '</button>' +
      '<div class="pufak" style="font-weight:800">' + esc(t(it.uz)) + '</div></div>' +
      '<div class="chiz-quti"><canvas id="cz" width="' + O + '" height="' + O + '"></canvas><button class="chiz-tozala" id="czt">' + ik("rotate-ccw") + '</button></div>' +
      '<div class="chiz-xabar" id="czx"></div><button class="havola-kichik chiz-otkaz" id="czo">' + t("Hozir chiza olmayman") + '</button>';
    $("#k").onclick = function () { oyna(it.id); }; oyna(it.id);
    var cv = $("#cz"), g = cv.getContext("2d"), shrift = "190px 'Noto Naskh Arabic','Amiri',serif";
    var foydalanuvchi = document.createElement("canvas"); foydalanuvchi.width = foydalanuvchi.height = O;
    var fg = foydalanuvchi.getContext("2d"), chizildi = false, urinish = 0;
    function harfniChiz(ctx, rang, qalin) {
      ctx.font = shrift; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.direction = "rtl";
      ctx.fillStyle = rang; ctx.fillText(it.ar, O / 2, O / 2 + 10);
      if (qalin) { ctx.lineWidth = qalin; ctx.strokeStyle = rang; ctx.lineJoin = "round"; ctx.strokeText(it.ar, O / 2, O / 2 + 10); }
    }
    function qayta() {
      g.clearRect(0, 0, O, O); harfniChiz(g, document.body.classList.contains("qora") ? "#37464F" : "#E5E5E5");
      g.drawImage(foydalanuvchi, 0, 0);
    }
    qayta();
    var oldingi = null;
    function nuqta(e) { var r = cv.getBoundingClientRect(), p = e.touches ? e.touches[0] : e; return [(p.clientX - r.left) * O / r.width, (p.clientY - r.top) * O / r.height]; }
    function chiz(a, b) {
      fg.strokeStyle = "#1CB0F6"; fg.lineWidth = 20; fg.lineCap = fg.lineJoin = "round";
      fg.beginPath(); fg.moveTo(a[0], a[1]); fg.lineTo(b[0] + 0.01, b[1]); fg.stroke(); qayta();
    }
    function bos(e) { if (L.tekshirildi) return; e.preventDefault(); oldingi = nuqta(e); chiz(oldingi, oldingi); chizildi = true; $("#tekshir").disabled = false; }
    function sur(e) { if (!oldingi) return; e.preventDefault(); var n = nuqta(e); chiz(oldingi, n); oldingi = n; }
    function qoy() { oldingi = null; }
    cv.addEventListener("pointerdown", bos); cv.addEventListener("pointermove", sur); window.addEventListener("pointerup", qoy);
    cv.addEventListener("touchstart", bos, { passive: false }); cv.addEventListener("touchmove", sur, { passive: false }); cv.addEventListener("touchend", qoy);
    function tozala() { fg.clearRect(0, 0, O, O); chizildi = false; $("#tekshir").disabled = true; qayta(); }
    $("#czt").onclick = tozala;
    window.__tbChizTest = function (yaxshi) { // testlar uchun
      if (yaxshi && yaxshi.nuqtalar) { fg.strokeStyle = "#1CB0F6"; fg.lineWidth = 20; fg.lineCap = fg.lineJoin = "round"; fg.beginPath(); yaxshi.nuqtalar.forEach(function (q, k) { if (k) fg.lineTo(q[0], q[1]); else fg.moveTo(q[0], q[1]); }); fg.stroke(); }
      else if (yaxshi && yaxshi.siljish != null) { fg.save(); fg.translate(yaxshi.siljish, yaxshi.siljish); if (yaxshi.kesish) { fg.beginPath(); fg.rect(0, O * yaxshi.kesish, O, O); fg.clip(); } fg.globalAlpha = 1; harfniChiz(fg, "#1CB0F6", 16); fg.restore(); }
      else if (yaxshi === "yarim") { fg.save(); fg.beginPath(); fg.rect(0, O * 0.52, O, O); fg.clip(); harfniChiz(fg, "#1CB0F6", 20); fg.restore(); }
      else if (yaxshi === "qalin") { harfniChiz(fg, "#1CB0F6", 44); }
      else if (yaxshi) { harfniChiz(fg, "#1CB0F6", 14); } else { fg.fillStyle = "#1CB0F6"; fg.fillRect(10, 10, 60, 240); }
      chizildi = true; $("#tekshir").disabled = false; qayta();
    };
    function baho() {
      // Harf shakli katakchalarga boʻlinadi: har bir qismi (masalan ص ning tepasidagi halqasi) alohida chizilgan boʻlishi kerak
      var nm = document.createElement("canvas"); nm.width = nm.height = O; var ng = nm.getContext("2d"); harfniChiz(ng, "#000");
      var zm = document.createElement("canvas"); zm.width = zm.height = O; var zg = zm.getContext("2d"); harfniChiz(zg, "#000", 24);
      var n = ng.getImageData(0, 0, O, O).data, z = zg.getImageData(0, 0, O, O).data, f = fg.getImageData(0, 0, O, O).data;
      var K = 7, kat = O / K, kh = [], kq = [];
      for (var c = 0; c < K * K; c++) { kh.push(0); kq.push(0); }
      var harf = 0, qop = 0, chz = 0, tashqi = 0;
      for (var i = 3; i < n.length; i += 4) {
        var fb = f[i] > 40, px = ((i - 3) / 4) % O, py = Math.floor((i - 3) / 4 / O), ki = Math.min(K - 1, Math.floor(py / kat)) * K + Math.min(K - 1, Math.floor(px / kat));
        if (n[i] > 100) { harf++; kh[ki]++; if (fb) { qop++; kq[ki]++; } }
        if (fb) { chz++; if (z[i] < 60) tashqi++; }
      }
      var katJami = 0, katQop = 0, chegara = harf / (K * K) * 0.35;
      for (var c2 = 0; c2 < K * K; c2++) if (kh[c2] > Math.max(25, chegara)) { katJami++; if (kq[c2] / kh[c2] >= 0.4) katQop++; }
      return { qoplash: harf ? qop / harf : 0, qismlar: katJami ? katQop / katJami : 0, tashqi: chz ? tashqi / chz : 1 };
    }
    function otish() { var b = $("#tekshir"); b.textContent = t("Davom etish"); b.disabled = false; b.onclick = function () { L.navbat.shift(); L.bajarildi++; keyingi(); }; }
    $("#czo").onclick = function () { L.navbat = L.navbat.filter(function (x) { return x.tur !== "chiz"; }); L.bajarildi++; keyingi(); };
    $("#tekshir").onclick = function () {
      if (!chizildi) return;
      var b = baho(), ok = b.qoplash >= 0.65 && b.qismlar >= 0.85 && b.tashqi <= 0.3;
      window.__tbChizBaho = b;
      urinish++;
      if (ok) {
        signal(true); L.tekshirildi = true; oyna(it.id);
        $("#czx").className = "chiz-xabar togri"; $("#czx").innerHTML = ik("circle-check") + " " + t("Ajoyib! Harf toʻgʻri chizildi.");
        otish(); L.tekshirildi = false;
      } else {
        signal(false);
        $("#czx").className = "chiz-xabar xato";
        $("#czx").innerHTML = ik("lightbulb") + " " + t(b.tashqi > 0.3 ? "Chiziq harf shaklidan chiqib ketdi. Kulrang izdan yuring." : b.qismlar < 0.85 ? "Harfning baʼzi qismlari chizilmadi. Kulrang shaklning hammasidan yuring." : "Harfning kulrang shaklini toʻliqroq bosib chizing.");
        if (urinish >= 2) otish(); else { setTimeout(tozala, 700); }
      }
    };
  }

  // Talaffuzni yozib olib, asl ovoz bilan solishtirish
  var mikYozuv = null, mikUrl = null;
  function mikHtml() {
    return '<div class="mik-qator"><button class="mik-tugma" id="mik">' + ik("mic") + '<span>' + t("Oʻzim aytib koʻray") + '</span></button>' +
      '<button class="mik-tugma oq" id="mik-men" hidden>' + ik("play") + '<span>' + t("Mening ovozim") + '</span></button></div>';
  }
  function mikUlash(id) {
    var b = $("#mik"); if (!b) return;
    if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder)) { b.parentNode.style.display = "none"; return; }
    mikUrl = null;
    b.onclick = function () {
      if (mikYozuv && mikYozuv.state === "recording") { mikYozuv.stop(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (oqim) {
        var bolak = [], r = new MediaRecorder(oqim); mikYozuv = r;
        r.ondataavailable = function (e) { if (e.data.size) bolak.push(e.data); };
        r.onstop = function () {
          oqim.getTracks().forEach(function (tr) { tr.stop(); });
          b.classList.remove("yozmoqda"); b.querySelector("span").textContent = t("Qayta yozish");
          if (!bolak.length) return;
          mikUrl = URL.createObjectURL(new Blob(bolak, { type: r.mimeType || "audio/webm" }));
          var men = $("#mik-men"); if (men) { men.hidden = false; men.onclick = solishtir; }
          solishtir();
        };
        r.start(); b.classList.add("yozmoqda"); b.querySelector("span").textContent = t("Toʻxtatish");
        setTimeout(function () { if (r.state === "recording") r.stop(); }, 4000);
      }).catch(function () { xabar("mic-off", t("Mikrofon ruxsati yoʻq"), t("Talaffuzni yozib olish uchun mikrofonga ruxsat bering.")); });
    };
    function solishtir() {
      if (!mikUrl) return;
      try { if (audio) audio.pause(); audio = new Audio(mikUrl); audio.onended = function () { setTimeout(function () { oyna(id); }, 300); }; audio.play().catch(function () {}); } catch (e) {}
    }
  }

  // ================= Konfetti: ketma-ket toʻgʻri javoblarda ekran pastidan ikki tomondan otiladi =================
  var KONF = null;
  function konfetti(kuch) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    if (!KONF) {
      var cv = document.createElement("canvas"); cv.className = "konfetti-qatlam"; document.body.appendChild(cv);
      KONF = { cv: cv, g: cv.getContext("2d"), p: [], ish: false };
    }
    var K = KONF; K.cv.width = W * dpr; K.cv.height = H * dpr; K.g.setTransform(dpr, 0, 0, dpr, 0, 0);
    var RANG = kuch > 1 ? ["#FFC800", "#FFDE59", "#FF9600", "#58CC02", "#1CB0F6", "#CE82FF", "#FF4B4B", "#FFFFFF"] : ["#FF4B4B", "#FFC800", "#58CC02", "#1CB0F6", "#CE82FF", "#FF9600", "#FFFFFF"];
    function oq(x, burchak, soni, kech) {
      for (var i = 0; i < soni; i++) {
        var a = (burchak + (Math.random() - .5) * 28) * Math.PI / 180, v = (H * 0.025 + Math.random() * H * 0.014) * (kuch > 1 ? 1.08 : 1);
        var tur = Math.random(); tur = kuch > 1 && tur < .18 ? "y" : tur < .22 ? "d" : tur < .36 ? "l" : "t";
        K.p.push({ kech: kech + Math.random() * 90, x: x + (Math.random() - .5) * 24, y: H + 10, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
          r: Math.random() * 6.28, vr: (Math.random() - .5) * .35, w: 7 + Math.random() * 6, h: 4 + Math.random() * 5, c: RANG[Math.floor(Math.random() * RANG.length)],
          tur: tur, f: Math.random() * 6.28, umr: 0 });
      }
    }
    var n = kuch > 1 ? 90 : 55;
    oq(W * 0.12, -76, n, 0); oq(W * 0.88, -104, n, 0);
    oq(W * 0.28, -82, n * 0.6, 260); oq(W * 0.72, -98, n * 0.6, 260);
    if (kuch > 1) { oq(W * 0.5, -90, n * 0.5, 520); }
    titrat(kuch > 1 ? [20, 40, 20, 40, 30] : [20, 40, 20]);
    if (K.ish) return; K.ish = true;
    var oldingi = performance.now(), bosh = oldingi;
    (function kadr(hozir) {
      var dt = Math.min(48, hozir - oldingi) / 16.67; oldingi = hozir;
      var g = K.g; g.clearRect(0, 0, W, H);
      var tirik = 0, otgan = hozir - bosh;
      K.p.forEach(function (p) {
        if (p.kech > 0) { p.kech -= dt * 16.67; tirik++; return; }
        p.umr += dt;
        p.vx *= Math.pow(0.975, dt); p.vy = p.vy * Math.pow(0.975, dt) + 0.32 * dt;
        p.x += (p.vx + Math.sin(p.f + p.umr * 0.12) * 0.6) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        var al = p.umr > 110 ? Math.max(0, 1 - (p.umr - 110) / 30) : 1;
        if (al <= 0 || p.y > H + 30) return; tirik++;
        g.save(); g.globalAlpha = al; g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.umr * 0.22 + p.f)); g.fillStyle = p.c;
        if (p.tur === "d") { g.beginPath(); g.arc(0, 0, p.w / 2.6, 0, 6.283); g.fill(); }
        else if (p.tur === "l") { g.fillRect(-p.w, -1.4, p.w * 2, 2.8); }
        else if (p.tur === "y") { g.beginPath(); for (var i = 0; i < 10; i++) { var rr = i % 2 ? p.w * .32 : p.w * .8, aa = i * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(aa) * rr, Math.sin(aa) * rr); } g.closePath(); g.fill(); }
        else g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        g.restore();
      });
      K.p = K.p.filter(function (p) { return p.kech > 0 || (p.umr <= 140 && p.y <= H + 30); });
      if (K.p.length && otgan < 6000) requestAnimationFrame(kadr);
      else { g.clearRect(0, 0, W, H); K.p = []; K.ish = false; }
    })(oldingi);
  }
  function komboBelgi(n) {
    var eski = document.querySelector(".kombo-belgi"); if (eski) eski.remove();
    var e = el('<div class="kombo-belgi' + (n >= 10 ? " oltin" : "") + '">' + ik("flame") + '<b>' + n + '</b><span>' + t("ta ketma-ket toʻgʻri!") + '</span></div>');
    document.body.appendChild(e);
    setTimeout(function () { e.classList.add("ket"); setTimeout(function () { e.remove(); }, 400); }, 1900);
  }
  window.__tbKombo = function (n) { konfetti(n >= 10 ? 2 : 1); komboBelgi(n); };

  function variantUlash() {
    $$(".variant").forEach(function (b) {
      b.onclick = function () {
        if (L.tekshirildi) return;
        $$(".variant").forEach(function (x) { x.classList.remove("tanlangan"); });
        b.classList.add("tanlangan");
        L.javob = b.getAttribute("data-id");
        $("#tekshir").disabled = false;
        var m = L.navbat[0];
        if (m.tur === "uz2ar" && !sesIpucu(ITEM[m.id])) oyna(L.javob);
      };
    });
  }

  function juftChiz(m, joy) {
    var chap = aralash(m.ids), ong = aralash(m.ids);
    joy.innerHTML = '<div class="savol">' + t("Juftlarini toping") + '</div><div class="juft">' +
      chap.map(function (id, n) {
        return '<button class="variant" data-t="ar" data-id="' + id + '"><span class="ar">' + ITEM[id].ar + '</span></button>' +
          '<button class="variant" data-t="uz" data-id="' + ong[n] + '">' + esc(t(ITEM[ong[n]].uz)) + '</button>';
      }).join("") + '</div>';
    var tanlangan = { ar: null, uz: null }, qoldi = m.ids.length;
    $("#tekshir").textContent = t("Davom etish");
    $$(".juft .variant").forEach(function (b) {
      b.onclick = function () {
        if (b.classList.contains("tugadi")) return;
        var tur = b.getAttribute("data-t");
        if (tanlangan[tur]) tanlangan[tur].classList.remove("tanlangan");
        tanlangan[tur] = b; b.classList.add("tanlangan");
        if (tur === "ar" && !sesIpucu(ITEM[b.getAttribute("data-id")])) oyna(b.getAttribute("data-id"));
        if (tanlangan.ar && tanlangan.uz) {
          var a = tanlangan.ar, u = tanlangan.uz;
          tanlangan = { ar: null, uz: null };
          a.classList.remove("tanlangan"); u.classList.remove("tanlangan");
          if (a.getAttribute("data-id") === u.getAttribute("data-id")) {
            if (sesIpucu(ITEM[a.getAttribute("data-id")])) oyna(a.getAttribute("data-id"));
            a.classList.add("togri"); u.classList.add("togri");
            setTimeout(function () { a.classList.remove("togri"); u.classList.remove("togri"); a.classList.add("tugadi"); u.classList.add("tugadi"); }, 350);
            if (--qoldi === 0) {
              signal(true);
              var b2 = $("#tekshir"); b2.disabled = false;
              b2.onclick = function () { L.navbat.shift(); L.bajarildi++; keyingi(); };
            }
          } else {
            signal(false);
            a.classList.add("xato"); u.classList.add("xato");
            setTimeout(function () { a.classList.remove("xato"); u.classList.remove("xato"); }, 500);
          }
        }
      };
    });
  }

  // Ovozi javobni aytib qoʻyadigan savollar (harf nomi, boʻgʻin, raqam): ovoz javobdan keyin chalinadi
  function oq3(it) { return EN && it.oq ? ' <small class="oq3">' + esc(it.oq) + '</small>' : ""; }
  function sesIpucu(it) { return !!it && (yakkaHarf(it.id) || (it.id.slice(0, 2) === "h_" && !!it.tekshirma) || /^[٠-٩]+$/.test(it.ar)); }
  function tekshir(togri, it) {
    L.tekshirildi = true;
    if (it && sesIpucu(it) && (L.navbat[0].tur === "ar2uz" || L.navbat[0].tur === "uz2ar")) oyna(it.id);
    if (it && it.id) srsQayd(it.id, togri);
    var m = L.navbat[0];
    if (m.var) $$(".variant").forEach(function (b) {
      if (b.getAttribute("data-id") === it.id) b.classList.add("togri");
      else if (b.classList.contains("tanlangan") && !togri) b.classList.add("xato");
      b.classList.remove("tanlangan");
    });
    var past = $("#past");
    signal(togri);
    if (togri) {
      if (m.tur !== "tingla" && m.tur !== "ar2uz" && !sesIpucu(it)) oyna(it.id);
      var maqtov = ["Ajoyib!", "Barakalla!", "Zoʻr!", "Toʻgʻri!", "Juda yaxshi!"][Math.floor(Math.random() * 5)];
      past.className = "dars-past togri";
      L.kombo = (L.kombo || 0) + 1;
      if (L.kombo > 0 && L.kombo % 5 === 0) { setTimeout(function () { effekt("kombo"); }, 250); maqtov = L.kombo + " " + t("ta ketma-ket toʻgʻri!"); hisob("kombo", 1); konfetti(L.kombo >= 10 ? 2 : 1); komboBelgi(L.kombo); }
      past.innerHTML = '<div class="natija-sarlavha">' + ik("circle-check") + ' ' + t(maqtov) + '</div>' +
        '<div class="natija-matn"><span class="ar">' + it.ar + '</span>' + oq3(it) + ' — ' + esc(t(it.uz)) + '</div>' +
        '<button class="tugma" id="davom">' + t("Davom etish") + '</button>';
    } else {
      L.xato++; L.kombo = 0;
      if (L.afsona != null) { var ya = $(".dars-yuqori .yurak"); if (ya) ya.innerHTML = ik("crown") + " " + L.xato + "/2"; }
      else if (L.sakrash) { var yx = $(".dars-yuqori .yurak"); if (yx) yx.innerHTML = ik("circle-x") + " " + L.xato + "/3"; }
      else if (!L.takror && !S.yumshoq) { S.yurak = Math.max(0, S.yurak - 1); if (S.yurak === MAX_YURAK - 1) S.yurakVaqt = Date.now(); saqla(); var y = $(".dars-yuqori .yurak"); if (y) y.innerHTML = ik("heart") + " " + S.yurak; }
      var tj = '<span class="ar">' + it.ar + '</span>' + oq3(it) + ' — ' + esc(t(it.uz));
      past.className = "dars-past xato";
      past.innerHTML = '<div class="natija-sarlavha">' + ik("circle-x") + ' ' + t("Notoʻgʻri") + '</div>' +
        '<div class="natija-matn">' + t("Toʻgʻri javob:") + ' ' + tj + '</div>' +
        (it.izoh ? '<div class="natija-izoh">' + ik("lightbulb") + ' ' + esc(t(it.izoh)) + '</div>' : "") +
        (QL[unitKalit(it.id)] ? '<button class="nega-tugma" id="nega">' + ik("book-open-text") + ' ' + t("Nega? Qoidani koʻrish") + '</button>' : "") +
        '<button class="tugma" id="davom">' + t("Tushunarli") + '</button>';
      var qayta = {}; for (var k in m) qayta[k] = m[k];
      if (qayta.var) qayta.var = aralash(qayta.var);
      if (qayta.sozlar) qayta.sozlar = aralash(qayta.sozlar);
      if (!L.sakrash && L.afsona == null) L.navbat.push(qayta);
    }
    xatoTugma($(".natija-sarlavha", past), it);
    if ($("#nega")) $("#nega").onclick = function () { qollanmaOyna(unitKalit(it.id)); };
    $("#davom").onclick = function () {
      L.navbat.shift();
      if (togri) L.bajarildi++;
      L.tekshirildi = false;
      if (L.afsona != null && L.xato >= 2) {
        L = null;
        return xabar("crown", t("Sinov tugadi"), t("2 ta xato qildingiz. Darslarni takrorlab, yana urinib koʻring — siz albatta uddalaysiz!"),
          [[t("Bosh sahifa"), "", function () { chiz(); }]]);
      }
      if (L.sakrash && L.xato >= 3) {
        L = null;
        return xabar("octagon-x", t("Test tugadi"), t("3 ta xato qildingiz. Darslarni ketma-ket oʻting yoki keyinroq yana urinib koʻring."),
          [[t("Bosh sahifa"), "", function () { chiz(); }]]);
      }
      if (!L.takror && !L.sakrash && L.afsona == null && !S.yumshoq && S.yurak <= 0) {
        L = null;
        return xabar("heart-crack", t("Yuraklar tugadi"), t("Dars tugatilmadi. Yuraklar vaqt oʻtishi bilan tiklanadi yoki takrorlash orqali olinadi."),
          [[t("Bosh sahifa"), "", function () { chiz(); }]]);
      }
      keyingi();
    };
  }

  function keyingi() {
    if (L.navbat.length) return mashqChiz();
    darsTugadi();
  }

  // Boʻlimning birinchi darsi xatosiz oʻtilsa — keyingi boʻlimga sakrash taklifi
  function sakrashTavsiyaHtml() {
    if (!L || L.takror || L.sakrash || L.afsona != null || L.xato !== 0 || L.i == null || L.i < 0) return "";
    var d = DARSLAR[L.i]; if (!d || d.d !== 0) return "";
    var u = D.units[d.u], kel = D.units[d.u + 1];
    if (!kel || String(u.id).charAt(0) === "h" || String(kel.id).charAt(0) === "h") return "";
    var j = birinchiDars(kel.id); if (j == null || j < 0 || S.tugagan[DARSLAR[j].kalit]) return "";
    return '<div class="sakra-tav">' + ik("rocket") + '<div><b>' + t("Bu boʻlimni biladiganga oʻxshaysiz!") + '</b><span>' + t("Test topshirib, keyingi boʻlimga oʻtib keting.") + '</span></div>' +
      '<button class="tugma kok" id="sakra-tav" data-i="' + j + '">' + t("Sakrash") + '</button></div>';
  }
  // Ketma-ket 2 ta dars qiyin oʻtsa (aniqlik 80% dan past) — takrorlash taklifi
  function qiyinTavsiyaHtml() {
    if (!L || L.takror || L.sakrash || L.afsona != null || (S.qiyinKetma || 0) < 2) return "";
    S.qiyinKetma = 0; saqla();
    return '<div class="sakra-tav qiyin-tav">' + ik("life-buoy") + '<div><b>' + t("Darslar biroz qiyin boʻlyaptimi?") + '</b><span>' +
      t("Oldingi soʻzlarni takrorlab olsangiz, keyingi darslar osonlashadi.") + '</span><div class="qiyin-tugmalar"><button class="tugma kok" id="qiyin-takror">' +
      t("Takrorlash") + '</button><button class="tugma oq" id="qiyin-daraja">' + t("Darajani tanlash") + '</button></div></div></div>';
  }
  function darsTugadi() {
    var xp = L.afsona != null ? 40 : L.sakrash ? 20 : L.takror ? 5 : 10 + (L.xato === 0 ? 5 : 0);
    var qoshildi = 0;
    var aniqlik = Math.round(100 * L.jami / (L.jami + L.xato));
    var yangiKunSeriya = seriyaUzayt();
    var mqBajarildi = xpQosh(xp); S.darsSoni++;
    hisob("dars", 1); if (L.takror) hisob("takror", 1); if (aniqlik >= 90) hisob("aniq", 1);
    if (L.xato === 0 && !L.sakrash && L.afsona == null) { hisob("hatosiz", 1); S.hatosizJami = (S.hatosizJami || 0) + 1; }
    var elmasOldi = (L.xato === 0 ? 10 : 5) + (mqBajarildi ? 10 : 0); S.elmas = (S.elmas || 0) + elmasOldi;
    if (L.takror) {
      if (L.maxsus) { S.maxsus = S.maxsus || {}; S.maxsus[L.maxsus] = true; }
      if (L.rejim === "xato" && L.tuzatildi) S.xatolar = (S.xatolar || []).filter(function (id) { return !L.tuzatildi[id]; });
      S.yurak = Math.min(MAX_YURAK, S.yurak + 1);
      var dt = DARSLAR[L.i]; S.yulduz = S.yulduz || {};
      if (dt) S.yulduz[dt.kalit] = Math.max(S.yulduz[dt.kalit] || 0, L.xato === 0 ? 3 : L.xato <= 2 ? 2 : 1);
    }
    else if (L.afsona != null) {
      S.afsona = S.afsona || {}; S.afsona[D.units[L.afsona].id] = bugun(); elmasOldi += 30; S.elmas += 30;
    }
    else if (L.sakrash) {
      suhbatlarniOtkaz(L.i);
      for (var k = 0; k < L.i; k++) {
        var dk = DARSLAR[k];
        S.tugagan[dk.kalit] = true;
        D.units[dk.u].darslar[dk.d].forEach(function (id) { if (!S.organilgan[id]) { S.organilgan[id] = true; qoshildi++; } });
      }
    }
    else {
      var d = DARSLAR[L.i];
      S.qiyinKetma = aniqlik < 80 ? (S.qiyinKetma || 0) + 1 : 0;
      S.tugagan[d.kalit] = true;
      S.yulduz = S.yulduz || {};
      S.yulduz[d.kalit] = Math.max(S.yulduz[d.kalit] || 0, L.xato === 0 ? 3 : L.xato <= 2 ? 2 : 1);
      D.units[d.u].darslar[d.d].forEach(function (id) { S.organilgan[id] = true; });
    }
    saqla(); var rz = rozetlarTekshir();
    var yangiSeriya = !!yangiKunSeriya, bosqich = SERIYA_BOSQICH.indexOf(yangiKunSeriya) >= 0;
    effekt(mqBajarildi ? "maqsad" : "yakun"); titrat([30, 60, 30]);
    var sarlavha = t(L.afsona != null ? "Afsonaviy daraja!" : L.sakrash ? "Test topshirildi!" : L.takror ? "Takrorlash tugadi!" : L.xato === 0 ? "Mukammal dars!" : "Dars tugadi!");
    var soniya = L.boshVaqt ? Math.max(1, Math.round((Date.now() - L.boshVaqt) / 1000)) : 0;
    var mukammal = L.xato === 0;
    app.innerHTML = '<div class="dars"><div class="yakun yangi-yakun"><div class="yakun-qahramon"><div class="yakun-kubok">' + ik(L.xato === 0 ? "trophy" : "party-popper") + '</div>' +
      '<i class="uchqun-y u1"></i><i class="uchqun-y u2"></i><i class="uchqun-y u3"></i></div>' +
      '<h1>' + (mukammal && !L.afsona && !L.sakrash ? t("0 ta xato!") : sarlavha) + '</h1>' +
      (L.sakrash ? '<p>' + t("Lugʻatga qoʻshildi: ") + qoshildi + t(" ta soʻz va ibora") + '</p>' : "") +
      (L.takror ? '<p>' + t("+1 yurak oldingiz") + '</p>' : "") +
      '<div class="kartochkalar">' +
      '<div class="kartochka" style="border-color:#FFC800"><b style="background:#FFC800">' + t("Jami") + " XP" + '</b><div style="color:#E5A800">' + ik("zap") + ' <span data-son="' + xp + '">0</span></div></div>' +
      '<div class="kartochka" style="border-color:#20B486"><b style="background:#20B486">' + t(mukammal ? "Aʼlo" : "Aniqlik") + '</b><div style="color:#20B486">' + ik("target") + ' <span data-son="' + aniqlik + '" data-qosh="%">0%</span></div></div>' +
      (soniya ? '<div class="kartochka" style="border-color:#1CB0F6"><b style="background:#1CB0F6">' + t("Vaqt") + '</b><div style="color:#1CB0F6">' + ik("clock") + ' <span data-vaqt="' + soniya + '">0:00</span></div></div>' : "") +
      '<div class="kartochka" style="border-color:#CE82FF"><b style="background:#CE82FF">' + t("Elmas") + '</b><div style="color:#A560E8">' + ik("gem") + ' +<span data-son="' + elmasOldi + '">0</span></div></div>' +
      '</div>' + sakrashTavsiyaHtml() + qiyinTavsiyaHtml() + rozetHtml(rz) + (mqBajarildi ? '<div class="maqsad-banner">' + ik("target") + ' ' + t("Kunlik maqsad bajarildi!") + ' ' + S.maqsad + ' XP</div>' : "") +
      (bosqich ? '<div class="seriya-bosqich">' + ik("flame") + '<b>' + yangiKunSeriya + '</b><span>' + t("kunlik seriya! Ajoyib natija.") + '</span></div>' :
        yangiSeriya ? '<p style="color:#FF9600;font-weight:800">' + t("Kunlik seriya davom etmoqda! Ertaga ham keling.") + '</p>' : "") +
      '</div><div class="dars-past yakun-past" style="border:0"><button class="tugma oq ulash-kv" id="yakun-ulash">' + ik("share-2") + '</button><button class="tugma" id="davom">' + t("Davom etish") + '</button></div></div>';
    // Duolingo uslubidagi kirish animatsiyasi: qiyshiq tasma, qahramon va katta yozuv
    var rang = L.afsona != null ? "#FFC800" : mukammal ? "#58CC02" : "#1CB0F6";
    var intro = el('<div class="yakun-intro" style="--r:' + rang + '"><div class="intro-tasma"></div><div class="intro-qahramon"><div class="yakun-kubok katta">' + ik(L.afsona != null ? "crown" : L.xato === 0 ? "trophy" : "party-popper") + '</div></div>' +
      '<div class="intro-yozuv">' + esc(sarlavha) + '</div>' + [1, 2, 3, 4, 5, 6].map(function (k) { return '<i class="intro-yulduz y' + k + '"></i>'; }).join("") + '</div>');
    document.body.appendChild(intro);
    var tugadi = false;
    function davomi() {
      if (tugadi) return; tugadi = true;
      intro.classList.add("ket"); setTimeout(function () { intro.remove(); }, 450);
      $$(".kartochkalar .kartochka").forEach(function (k, n) { setTimeout(function () { k.classList.add("chiq"); effekt("togri"); sanash(k); }, 450 + n * 320); });
    }
    function sanash(k) {
      var s = $("[data-son]", k), v = $("[data-vaqt]", k), b = performance.now();
      (function q(now) {
        var p = Math.min(1, (now - b) / 650);
        if (s) s.textContent = Math.round(+s.getAttribute("data-son") * p) + (s.getAttribute("data-qosh") || "");
        if (v) { var x = Math.round(+v.getAttribute("data-vaqt") * p); v.textContent = Math.floor(x / 60) + ":" + ("0" + x % 60).slice(-2); }
        if (p < 1) requestAnimationFrame(q);
      })(b);
    }
    intro.onclick = davomi; setTimeout(davomi, 1700);
    if ($("#qiyin-takror")) $("#qiyin-takror").onclick = function () { intro.remove(); L = null; darsniBoshla(-1, true); };
    if ($("#qiyin-daraja")) $("#qiyin-daraja").onclick = function () { intro.remove(); L = null; sahifa = "xarita"; chiz(); darajaOyna(); };
    if ($("#sakra-tav")) $("#sakra-tav").onclick = function () { var j = +this.getAttribute("data-i"); intro.remove(); L = null; sahifa = "xarita"; chiz(); sakrashTaklif(j); };
    $("#yakun-ulash").onclick = function () {
      var m = t("TilBil'da arab tili darsini tugatdim!") + " " + xp + " XP, " + aniqlik + "% " + t("aniqlik") + (soniya ? ", " + Math.floor(soniya / 60) + ":" + ("0" + soniya % 60).slice(-2) : "") + ". " + joriySeriya() + " " + t("kunlik seriya!");
      if (window.Android && Android.ulash) Android.ulash(m, "TilBil"); else if (navigator.share) navigator.share({ text: m }).catch(function () {});
    };
    orqaga = function () { intro.remove(); L = null; chiz(); return true; };
    $("#davom").onclick = function () { intro.remove(); L = null; sahifa = "xarita"; chiz.birinchi = false; chiz(); };
  }

  // ---------- Logo ----------
  var LOGO_SVG = '<svg class="belgi" viewBox="0 0 120 120"><defs><clipPath id="lg-k"><rect x="4" y="4" width="112" height="112" rx="30"/></clipPath></defs>' +
    '<g clip-path="url(#lg-k)"><rect x="4" y="4" width="112" height="112" fill="#FFC20E"/>' +
    '<g fill="#FFD54A" opacity=".6"><polygon points="20,8 33,15.5 33,30.5 20,38 7,30.5 7,15.5"/><polygon points="100,82 113,89.5 113,104.5 100,112 87,104.5 87,89.5"/><polygon points="14,92 27,99.5 27,114.5 14,122 1,114.5 1,99.5"/><polygon points="106,2 119,9.5 119,24.5 106,32 93,24.5 93,9.5"/></g></g>' +
    '<image href="logo.png" x="22" y="23" width="76" height="74"/></svg>';

  // ---------- Android orqaga tugmasi ----------
  window.tbOrqaga = function () {
    if (modalRoot.innerHTML && orqaga) return !!orqaga();
    if (orqaga) return !!orqaga();
    return false;
  };

  window.__tbJoriy = function () { return L && L.navbat[0]; };
  window.__tbSakrash = function (g) { sakrashTesti(darajaBoshi(g)); return L.navbat.map(function (m) { return m.tur + " " + ITEM[m.id].ar + " = " + ITEM[m.id].uz + " [" + drGuruh(D.units[itemUnit(m.id)].cefr) + "]"; }); };
  window.__tbRadioDars = function () { var r = yolQur().tekis.filter(function (x) { return x.x === "radio"; }); radioDars(r[0]); return r.length; };
  window.__tbChizOch = function (id) { L = { i: -1, takror: true, navbat: [{ tur: "chiz", id: id }], jami: 1, bajarildi: 0, xato: 0, javob: null }; mashqChiz(); };
  window.__tbChalg = function (uz, maydon) { var id = null; D.items.forEach(function (x) { if (!id && x.uz === uz) id = x.id; }); if (!id) return null; return [ITEM[id][maydon]].concat(chalgituvchi(id, 3, [], maydon).map(function (x) { return ITEM[x][maydon] + " = " + ITEM[x].uz; })); };
  setInterval(function () { if (!L && S.yurak < MAX_YURAK) { var y = S.yurak; yurakTikla(); if (y !== S.yurak && S.kirgan && !modalRoot.innerHTML) chiz(); } }, 60000);
  chiz();
})();
