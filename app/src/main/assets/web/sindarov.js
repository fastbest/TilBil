/* Sindarov — shaxmatchi rahbar. «ses» — ElevenLabs v3 uchun hissiyot teglari bilan matn. */
(function () {
  var G = {
    salom: [
      "[cheerfully] Assalomu alaykum! Qani, bugun ham bir partiya oʻynaymizmi?",
      "[warmly] Xush kelibsiz! Doskani tayyorlab qoʻydim, birinchi yurish sizdan.",
      "[thoughtful] Hmm... Bugun qaysi soʻzlarni oʻrganamiz ekan? Qani, boshladik!",
      "[excited] Voy, yana keldingizmi? Qoyil! Shaxmatda ham, tilda ham eng muhimi har kungi mashq."
    ],
    kombo: [
      "[excited] Ana bu boshqa gap! Xuddi shaxmatdagidek, chiroyli yurish qildingiz!",
      "[laughs] Voy-boʻ, ketma-ket beshta! Raqibingiz qochib qoldi-ku!",
      "[impressed] Qoyil! Bunaqa oʻyinni grossmeysterlar ham maqtaydi.",
      "[cheerfully] Zoʻr ketyapsiz! Toʻxtamang, hujumni davom ettiramiz!",
      "[proudly] Mana bu haqiqiy kombinatsiya! Barakalla!"
    ],
    xato: [
      "[warmly] Hechqisi yoʻq, doʻstim. Eng zoʻr shaxmatchilar ham xato qiladi. Muhimi, keyingi yurish.",
      "[thoughtful] Hmm... Shoshilmang. Bir nafas oling, keyin yana oʻylab koʻring.",
      "[sighs] Ehh, bu safar sal adashdik. Lekin xatodan oʻrganganni hech kim yengolmaydi.",
      "[gently] Qoʻrqmang. Har bir xato keyingi gʻalabaga bir qadam.",
      "[thoughtful] Hmm, qiziq... Toʻgʻri javobni yana bir marta oʻqib qoʻying, esda qoladi.",
      "[encouragingly] Shaxmatda ham baʼzan dona boy beramiz. Oʻyin hali tugamadi!"
    ],
    yakun: [
      "[proudly] Barakalla! Bugungi darsni aʼlo bitirdingiz. Ertaga yana kutaman!",
      "[cheerfully] Yaxshi partiya boʻldi! Dam oling, ertaga davom ettiramiz.",
      "[warmly] Rahmat, bugun ham mehnat qildingiz. Har bir dars oldinga bir yurish.",
      "[satisfied] Hmm, yomon emas, yomon emas! Sekin-asta, lekin ishonch bilan oldinga."
    ],
    mukammal: [
      "[excited] Voy! Birorta ham xato yoʻq! Bu toza gʻalaba, mat!",
      "[laughs] Ha-ha, mukammal! Men ham bunaqa oʻynay olmasdim.",
      "[proudly] Xatosiz dars! Siz bilan faxrlanaman, doʻstim.",
      "[amazed] Qoyil qoldim! Xuddi chempionlardek oʻynadingiz."
    ],
    seriya: [
      "[excited] Seriya davom etyapti! Har kungi kichik yurish katta gʻalabaga olib boradi.",
      "[warmly] Bugun ham keldingiz. Mana shu sabr hammasidan muhim.",
      "[cheerfully] Olovni oʻchirmang! Ertaga ham shu yerda uchrashamiz."
    ],
    sandiq: [
      "[excited] Sandiq ochildi! Mana sizga mukofot, halol topgansiz!",
      "[curious] Hmm, ichida nima bor ekan? Voy, elmaslar!",
      "[cheerfully] Sovgʻa! Mehnatning mevasi shirin boʻladi."
    ],
    afsona: [
      "[excited] Afsonaviy! Bu boʻlimni toʻliq zabt etdingiz!",
      "[proudly] Oltin toj sizniki! Endi bu boʻlim sizning shohligingiz."
    ]
  };
  var R = {};
  Object.keys(G).forEach(function (tur) {
    R[tur] = G[tur].map(function (s, n) {
      return { id: "sd_" + tur + "_" + (n + 1), ses: s, matn: s.replace(/\[[^\]]*\]\s*/g, "") };
    });
  });
  window.TILBIL_SINDAROV = R;
})();
