// Interfeys tillari. Har qator: kod|til nomi|18 ta matn (tartib: T() dagi raqamlar)
// 0 oson 1 oʻrta 2 qiyin 3 alifbo 4 yodlangan 5 oʻrganilmoqda 6 zaif 7 hali yoʻq 8 zaiflarni mashq 9 mashq
// 10 harfni bosing 11 toʻgʻri 12 xato 13 koʻproq adashadi 14 hali soʻralmagan 15 sozlamalar 16 til 17 tizim tili
var TILLAR={};`
uz|Oʻzbekcha|Oson|Oʻrta|Qiyin|Alifbo|Yodlangan|Oʻrganilmoqda|Zaif|Hali yoʻq|Zaif harflarni mashq qilish|Mashq qilish|Harfni bosing: ovozi va natijasi chiqadi|Toʻgʻri|Xato|Koʻproq adashadi|Hali soʻralmagan|Sozlamalar|Til|Tizim tili
uz-Cyrl|Ўзбекча|Осон|Ўрта|Қийин|Алифбо|Ёдланган|Ўрганилмоқда|Заиф|Ҳали йўқ|Заиф ҳарфларни машқ қилиш|Машқ қилиш|Ҳарфни босинг: овози ва натижаси чиқади|Тўғри|Хато|Кўпроқ адашади|Ҳали сўралмаган|Созламалар|Тил|Тизим тили
tr|Türkçe|Kolay|Orta|Zor|Alfabe|Ezberlendi|Öğreniliyor|Zayıf|Henüz yok|Zayıf harfleri çalış|Alıştırma yap|Harfe dokun: sesi ve sonucu çıkar|Doğru|Hata|En çok karışan|Henüz sorulmadı|Ayarlar|Dil|Sistem dili
en|English|Easy|Medium|Hard|Alphabet|Memorised|Learning|Weak|Not yet|Practise weak letters|Practise|Tap a letter to hear it and see its results|Correct|Mistakes|Often confused with|Not asked yet|Settings|Language|System language
ru|Русский|Легко|Средне|Трудно|Алфавит|Выучено|Изучается|Слабо|Ещё нет|Повторить слабые буквы|Тренировка|Нажмите на букву: звук и результат|Верно|Ошибки|Чаще путает с|Ещё не спрашивали|Настройки|Язык|Язык системы
`.trim().split("\n").forEach(function(q){var a=q.split("|");TILLAR[a[0]]={nom:a[1],s:a.slice(2)}});
var ONGDAN=["ar","fa","ur","ps","ug","ckb","he"];
// harf nomlari (HARF tartibida)
var NOMLAR={
 uz:"alif bā tā sā jīm ḥā xā dāl ẕāl rā zāy sīn shīn ṣād ḍād ṭā ẓā ʼayn gʻayn fā qāf kāf lām mīm nūn hā vāv yā",
 tr:"elif be te se cim ha hı dal zel ra ze sin şın sad dad tı zı ayn gayn fe kaf kef lam mim nun he vav ye",
 en:"alif bā tā thā jīm ḥā khā dāl dhāl rā zāy sīn shīn ṣād ḍād ṭā ẓā ʿayn ghayn fā qāf kāf lām mīm nūn hā wāw yā",
 ar:"ألف باء تاء ثاء جيم حاء خاء دال ذال راء زاي سين شين صاد ضاد طاء ظاء عين غين فاء قاف كاف لام ميم نون هاء واو ياء",
 ru:"алиф ба та са джим ха ха даль заль ра зай син шин сад дад та за айн гайн фа каф кяф лям мим нун ха вав йа"};
function nomTuri(t){if(ONGDAN.indexOf(t)>=0&&t!=="he")return"ar";if(t==="uz")return"uz";if(["tr","az","tk","ku"].indexOf(t)>=0)return"tr";if(["ru","uz-Cyrl","kk","ky","tg","tt","uk","bg","sr"].indexOf(t)>=0)return"ru";return"en"}
function tizimTili(){var l=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"]);
 for(var i=0;i<l.length;i++){var c=String(l[i]).replace(/_/g,"-"),p=c.split("-"),b=p[0].toLowerCase();
  b={nb:"no",nn:"no","in":"id",iw:"he",tl:"fil",hr:"bs",kmr:"ku"}[b]||b;
  if(b==="uz"&&/cyrl/i.test(c))return"uz-Cyrl";
  if(b==="zh"&&/hant|-tw|-hk|-mo/i.test(c))return"zh-Hant";
  if(b==="sr"&&/latn/i.test(c))return"bs";
  if(TILLAR[b])return b}
 return"en"}
var tilTanlov="";try{tilTanlov=localStorage.getItem("harf_til")||""}catch(e){}
if(!TILLAR[tilTanlov])tilTanlov="";
var til=tilTanlov||tizimTili();
function T(i){return TILLAR[til].s[i]}
