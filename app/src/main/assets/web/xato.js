/* Xato haqida xabar: kun davomida telefonda toʻplanadi, keyingi kun ilova ochilganda hammasi bitta soʻrovda yuboriladi. */
(function () {
  "use strict";
  var KEY = "tilbil_xatolar", KUNIGA = 30, JAMI = 200, IZOH = 200;
  // [tugma, savol, tarjima, ovoz, javobim, boshqa, izoh joyi, saqlash, tanlang, rahmat, yopish, sozlama nomi, kutmoqda]
  var M = {
    uz: ["Xato bormi?", "Muammo nimada?", "Tarjima notoʻgʻri", "Ovoz notoʻgʻri yoki yoʻq", "Mening javobim ham toʻgʻri", "Boshqa muammo", "Toʻgʻrisi qanday? (ixtiyoriy, shaxsiy maʼlumot yozmang)", "Saqlash", "Avval bittasini tanlang", "Rahmat! Xabaringiz saqlandi.", "Yopish", "Xato xabarlari", "Kutmoqda: {n}"],
    tr: ["Hata bildir", "Sorun nedir?", "Çeviri yanlış", "Ses yanlış veya gelmiyor", "Benim cevabım da doğru", "Başka bir sorun", "Doğrusu nasıl olmalı? (isteğe bağlı, kişisel bilgi yazmayın)", "Kaydet", "Önce birini seçin", "Teşekkürler! Bildiriminiz kaydedildi.", "Kapat", "Hata bildirimleri", "Bekleyen: {n}"],
    ru: ["Сообщить об ошибке", "В чём проблема?", "Неверный перевод", "Звук неверный или его нет", "Мой ответ тоже верный", "Другая проблема", "Как правильно? (необязательно, без личных данных)", "Сохранить", "Сначала выберите вариант", "Спасибо! Сообщение сохранено.", "Закрыть", "Сообщения об ошибках", "Ожидает: {n}"],
    en: ["Report a mistake", "What's wrong?", "The translation is wrong", "The audio is wrong or missing", "My answer is also correct", "Something else", "What should it be? (optional, no personal details)", "Save", "Choose one first", "Thank you! Your report is saved.", "Close", "Mistake reports", "Waiting: {n}"],
    kk: ["Қате бар ма?", "Мәселе неде?", "Аударма қате", "Дыбыс қате немесе жоқ", "Менің жауабым да дұрыс", "Басқа мәселе", "Дұрысы қандай? (міндетті емес, жеке дерек жазбаңыз)", "Сақтау", "Алдымен біреуін таңдаңыз", "Рақмет! Хабарыңыз сақталды.", "Жабу", "Қате туралы хабарлар", "Күтуде: {n}"],
    ky: ["Ката барбы?", "Көйгөй эмнеде?", "Котормо туура эмес", "Үн туура эмес же жок", "Менин жообум да туура", "Башка көйгөй", "Туурасы кандай? (милдеттүү эмес, жеке маалымат жазбаңыз)", "Сактоо", "Адегенде бирин тандаңыз", "Рахмат! Билдирүүңүз сакталды.", "Жабуу", "Ката тууралуу билдирүүлөр", "Күтүүдө: {n}"],
    tg: ["Хато ҳаст?", "Мушкил дар чист?", "Тарҷума нодуруст аст", "Овоз нодуруст ё нест", "Ҷавоби ман ҳам дуруст аст", "Мушкили дигар", "Дурусташ чӣ гуна аст? (ихтиёрӣ, маълумоти шахсӣ нанависед)", "Нигоҳ доштан", "Аввал якеро интихоб кунед", "Раҳмат! Хабаратон нигоҳ дошта шуд.", "Пӯшидан", "Хабарҳои хато", "Дар интизор: {n}"],
    es: ["Informar de un error", "¿Cuál es el problema?", "La traducción es incorrecta", "El audio es incorrecto o no suena", "Mi respuesta también es correcta", "Otro problema", "¿Cómo debería ser? (opcional, sin datos personales)", "Guardar", "Primero elige una opción", "¡Gracias! Tu aviso se ha guardado.", "Cerrar", "Avisos de errores", "Pendientes: {n}"],
    pt: ["Informar um erro", "Qual é o problema?", "A tradução está errada", "O áudio está errado ou não toca", "Minha resposta também está certa", "Outro problema", "Como deveria ser? (opcional, sem dados pessoais)", "Salvar", "Primeiro escolha uma opção", "Obrigado! Seu aviso foi salvo.", "Fechar", "Avisos de erros", "Pendentes: {n}"],
    it: ["Segnala un errore", "Qual è il problema?", "La traduzione è sbagliata", "L’audio è sbagliato o manca", "Anche la mia risposta è giusta", "Un altro problema", "Come dovrebbe essere? (facoltativo, senza dati personali)", "Salva", "Prima scegli un’opzione", "Grazie! La segnalazione è salvata.", "Chiudi", "Segnalazioni di errori", "In attesa: {n}"],
    fr: ["Signaler une erreur", "Quel est le problème ?", "La traduction est fausse", "Le son est faux ou absent", "Ma réponse est juste aussi", "Autre problème", "Que faudrait-il écrire ? (facultatif, sans données personnelles)", "Enregistrer", "Choisissez d’abord une option", "Merci ! Votre signalement est enregistré.", "Fermer", "Erreurs signalées", "En attente : {n}"],
    de: ["Fehler melden", "Was stimmt nicht?", "Die Übersetzung ist falsch", "Der Ton ist falsch oder fehlt", "Meine Antwort ist auch richtig", "Etwas anderes", "Wie wäre es richtig? (freiwillig, keine persönlichen Daten)", "Speichern", "Bitte zuerst etwas auswählen", "Danke! Deine Meldung ist gespeichert.", "Schließen", "Fehlermeldungen", "Wartend: {n}"],
    pl: ["Zgłoś błąd", "Na czym polega problem?", "Tłumaczenie jest błędne", "Dźwięk jest błędny lub go brak", "Moja odpowiedź też jest poprawna", "Inny problem", "Jak powinno być? (opcjonalnie, bez danych osobowych)", "Zapisz", "Najpierw wybierz jedną opcję", "Dziękujemy! Zgłoszenie zapisano.", "Zamknij", "Zgłoszenia błędów", "Oczekuje: {n}"],
    hi: ["ग़लती बताएँ", "समस्या क्या है?", "अनुवाद ग़लत है", "आवाज़ ग़लत है या नहीं आती", "मेरा जवाब भी सही है", "कोई और समस्या", "सही क्या होना चाहिए? (वैकल्पिक, निजी जानकारी न लिखें)", "सहेजें", "पहले एक विकल्प चुनें", "धन्यवाद! आपकी सूचना सहेज ली गई।", "बंद करें", "ग़लतियों की सूचनाएँ", "बाक़ी: {n}"],
    ko: ["오류 신고", "무엇이 문제인가요?", "번역이 틀렸어요", "소리가 틀리거나 안 나와요", "제 답도 맞아요", "다른 문제", "어떻게 고쳐야 할까요? (선택 사항, 개인정보는 쓰지 마세요)", "저장", "먼저 하나를 고르세요", "감사합니다! 신고가 저장되었어요.", "닫기", "오류 신고 내역", "대기 중: {n}"],
    ja: ["間違いを報告", "何が問題ですか？", "翻訳が間違っている", "音声が間違っている、または出ない", "私の答えも正しい", "その他の問題", "正しくは？（任意。個人情報は書かないでください）", "保存", "まず一つ選んでください", "ありがとうございます。報告を保存しました。", "閉じる", "間違いの報告", "送信待ち：{n}"],
    zh: ["报告错误", "有什么问题？", "翻译有误", "声音有误或没有声音", "我的答案也对", "其他问题", "正确的应该是什么？（选填，请勿填写个人信息）", "保存", "请先选择一项", "谢谢！您的反馈已保存。", "关闭", "错误反馈", "待发送：{n}"],
    fa: ["گزارش خطا", "مشکل چیست؟", "ترجمه اشتباه است", "صدا اشتباه است یا پخش نمی‌شود", "پاسخ من هم درست است", "مشکل دیگر", "درستش چیست؟ (اختیاری، اطلاعات شخصی ننویسید)", "ذخیره", "اول یکی را انتخاب کنید", "ممنون! گزارش شما ذخیره شد.", "بستن", "گزارش‌های خطا", "در انتظار: {n}"],
    ar: ["الإبلاغ عن خطأ", "ما المشكلة؟", "الترجمة خاطئة", "الصوت خاطئ أو لا يعمل", "إجابتي صحيحة أيضًا", "مشكلة أخرى", "ما الصواب؟ (اختياري، لا تكتب بيانات شخصية)", "حفظ", "اختر واحدة أولًا", "شكرًا! تم حفظ بلاغك.", "إغلاق", "بلاغات الأخطاء", "قيد الانتظار: {n}"]
  };
  var TUR = [["tarjima", "languages"], ["ovoz", "volume-2"], ["javob", "circle-check"], ["boshqa", "message-circle"]];
  function kun() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }
  function oqi() { var h = null; try { h = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) {} h = h && typeof h === "object" ? h : {}; h.q = Array.isArray(h.q) ? h.q : []; return h; }
  function yoz(h) { try { localStorage.setItem(KEY, JSON.stringify(h)); return true; } catch (e) { return false; } }
  function uuid() {
    var b = new Uint8Array(16); crypto.getRandomValues(b); b[6] = b[6] & 15 | 64; b[8] = b[8] & 63 | 128;
    var s = Array.prototype.map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    return s.slice(0, 8) + "-" + s.slice(8, 12) + "-" + s.slice(12, 16) + "-" + s.slice(16, 20) + "-" + s.slice(20);
  }
  function qosh(x) {
    var h = oqi(), b = kun();
    h.q = h.q.filter(function (y) { return !(y.kun === b && y.id === x.id && y.kurs === x.kurs && y.til === x.til && y.tur === x.tur); }); // bir xil xabar takrorlanmaydi
    if (h.q.filter(function (y) { return y.kun === b; }).length >= KUNIGA) h.q.splice(h.q.map(function (y) { return y.kun; }).indexOf(b), 1);
    x.kun = b; h.q.push(x); while (h.q.length > JAMI) h.q.shift();
    return yoz(h);
  }
  var band = false;
  // Oʻtgan kunlarning hamma xabari — bitta soʻrov, kuniga koʻpi bilan bir marta
  function yubor() {
    var c = window.TILBIL_XATO || {}, h = oqi(), b = kun();
    if (band || !c.url || !c.kalit || navigator.onLine === false) return Promise.resolve(false);
    if (!h.p) {
      if (h.oxirgi === b) return Promise.resolve(false);
      var x = h.q.filter(function (y) { return y.kun !== b; });
      if (!x.length) return Promise.resolve(false);
      h.p = { id: uuid(), x: x }; h.q = h.q.filter(function (y) { return y.kun === b; }); yoz(h); // id oʻzgarmaydi: javob yoʻqolsa ham ikki marta yozilmaydi
    }
    band = true;
    var v = ""; try { v = window.Android && Android.versiya ? Android.versiya() : "veb"; } catch (e) {}
    var a = new AbortController(), tm = setTimeout(function () { a.abort(); }, 20000);
    var bosh = { "Content-Type": "application/json", apikey: c.kalit, Prefer: "return=minimal" };
    if (c.kalit.indexOf("eyJ") === 0) bosh.Authorization = "Bearer " + c.kalit; // eski (JWT) anon kalit
    return fetch(c.url.replace(/\/+$/, "") + "/rest/v1/tilbil_xato", { method: "POST", signal: a.signal, headers: bosh, body: JSON.stringify({ id: h.p.id, versiya: String(v).slice(0, 40), xabarlar: h.p.x }) })
      .then(function (r) { if (!r.ok && r.status !== 409) throw new Error(r.status); var g = oqi(); delete g.p; g.oxirgi = b; yoz(g); return true; })
      .catch(function () { return false; }).then(function (r) { clearTimeout(tm); band = false; return r; });
  }
  window.TILBIL_XATO_UI = {
    yubor: yubor,
    soni: function () { var h = oqi(); return h.q.length + (h.p ? h.p.x.length : 0); },
    matn: function (til, i) { return (M[til] || M.en)[i]; },
    turlar: TUR, qosh: qosh, IZOH: IZOH
  };
  document.addEventListener("visibilitychange", function () { if (!document.hidden) yubor(); });
  window.addEventListener("online", yubor);
  setTimeout(yubor, 4000);
})();
