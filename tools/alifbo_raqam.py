#!/usr/bin/env python3
"""Alifbo boʻlimlarini kengaytirish (boʻgʻinlar, birinchi soʻzlar, choʻziq unlilar, al-)
va noldan boshlovchilar uchun «Raqamlar» boʻlimini qoʻshish. Bir marta ishga tushiriladi."""
import json, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "app", "src", "main", "assets", "web")


def oqi(p, nom):
    r = open(os.path.join(WEB, p), encoding="utf-8").read()
    return json.loads(r[r.index("{"): r.rindex("}") + 1])


def yoz(p, nom, d):
    open(os.path.join(WEB, p), "w", encoding="utf-8").write(nom + " = " + json.dumps(d, ensure_ascii=False, indent=1) + ";\n")


D = oqi("data.js", "TILBIL_DATA")
Q = oqi("qollanma.js", "TILBIL_QOLLANMA")
ITEM = {x["id"]: x for x in D["items"]}
if any(u["id"] == "r1" for u in D["units"]):
    raise SystemExit("Allaqachon qoʻshilgan")

yangi = []


def it(id, ar, oq, uz, izoh=None, ses=None, **k):
    if id in ITEM:
        return id
    x = {"id": id, "ar": ar, "oq": oq, "uz": uz}
    if izoh: x["izoh"] = izoh
    if ses: x["ses"] = ses
    x.update(k)
    ITEM[id] = x
    yangi.append(x)
    return id


# ---- Boʻgʻinlar: harf + harakat ----
# (id qismi, harf, fatha/kasra/zamma oʻqilishi)
H = {
    "ba": ("ب", "ba", "bi", "bu"), "ta": ("ت", "ta", "ti", "tu"), "tha": ("ث", "s̱a", "s̱i", "s̱u"),
    "ja": ("ج", "ja", "ji", "ju"), "ha": ("ح", "ḥa", "ḥi", "ḥu"), "xa": ("خ", "xa", "xi", "xu"),
    "da": ("د", "da", "di", "du"), "za": ("ذ", "ẕa", "ẕi", "ẕu"), "ra": ("ر", "ra", "ri", "ru"),
    "zy": ("ز", "za", "zi", "zu"), "sa": ("س", "sa", "si", "su"), "sha": ("ش", "sha", "shi", "shu"),
    "sod": ("ص", "ṣa", "ṣi", "ṣu"), "zod": ("ض", "ḍa", "ḍi", "ḍu"), "to": ("ط", "ṭa", "ṭi", "ṭu"),
    "zo": ("ظ", "ẓa", "ẓi", "ẓu"), "ayn": ("ع", "ʼa", "ʼi", "ʼu"), "gay": ("غ", "gʻa", "gʻi", "gʻu"),
    "fa": ("ف", "fa", "fi", "fu"), "qa": ("ق", "qa", "qi", "qu"), "ka": ("ك", "ka", "ki", "ku"),
    "la": ("ل", "la", "li", "lu"), "ma": ("م", "ma", "mi", "mu"), "na": ("ن", "na", "ni", "nu"),
    "hh": ("ه", "ha", "hi", "hu"), "va": ("و", "va", "vi", "vu"), "ya": ("ي", "ya", "yi", "yu"),
}
BELGI = {"a": "\u064e", "i": "\u0650", "u": "\u064f"}


def bogin(k, v):
    harf, a, i, u = H[k]
    oq = {"a": a, "i": i, "u": u}[v]
    ar = harf + BELGI[v]
    return it("h_%s_%s" % (k, v), ar, oq, oq, ses="، ".join([ar] * 3), tekshirma=True)


def soz(id, ar, oq, uz, izoh=None):
    return it(id, ar, oq, uz, izoh)


# Mavjud boʻgʻinlarni qayta ishlatamiz (h_ba_a ... h_ka_u)
for k, v in [("ba", "a"), ("ba", "i"), ("ba", "u"), ("ma", "a"), ("ma", "i"), ("ma", "u"), ("ka", "a"), ("ka", "i"), ("ka", "u")]:
    ITEM["h_%s_%s" % (k, v)]["oq"] = ITEM["h_%s_%s" % (k, v)]["oq"]

ITEM["h_ma_a"]["uz"] = "ma"; ITEM["h_ka_a"]["uz"] = "ka"

U = {u["id"]: u for u in D["units"]}

# h1: ب ت ث ج ح خ
U["h1"]["darslar"] += [
    ["h_ba_a", bogin("ta", "a"), bogin("tha", "a"), bogin("ja", "a"), bogin("ha", "a"), bogin("xa", "a")],
    ["h_ba_i", "h_ba_u", bogin("ta", "i"), bogin("tha", "u"), bogin("ja", "i"), bogin("ha", "u"), bogin("xa", "i")],
    [soz("h_w_ab", "أَبٌ", "abun", "ota", "Soʻz oxiridagi ikki zamma (ـٌ) — tanvin, «-un» deb oʻqiladi."),
     soz("h_w_ax", "أَخٌ", "axun", "aka, uka"),
     soz("h_w_taj", "تَاجٌ", "taajun", "toj", "Harakatli harfdan keyingi ا unlini choʻzadi: تَا — «taa»."),
     soz("h_w_bahatha", "بَحَثَ", "bahasa", "izladi", "Uchala harf ham fatha bilan: ba-ḥa-s̱a."),
     soz("h_w_thabata", "ثَبَتَ", "s̱abata", "mustahkam turdi")],
]
# h2: د ذ ر ز س ش ص
U["h2"]["darslar"] += [
    [bogin("da", "a"), bogin("za", "a"), bogin("ra", "a"), bogin("zy", "a"), bogin("sa", "a"), bogin("sha", "a"), bogin("sod", "a")],
    [bogin("da", "u"), bogin("za", "i"), bogin("ra", "u"), bogin("zy", "i"), bogin("sa", "u"), bogin("sha", "i"), bogin("sod", "u")],
    [soz("h_w_darasa", "دَرَسَ", "darasa", "oʻqidi (dars qildi)"),
     soz("h_w_xaraja", "خَرَجَ", "xaraja", "chiqdi"),
     soz("h_w_shariba", "شَرِبَ", "shariba", "ichdi", "Oʻrtadagi harf kasra bilan: sha-ri-ba."),
     soz("h_w_sabara", "صَبَرَ", "ṣabara", "sabr qildi"),
     soz("h_w_harasa", "حَرَسَ", "ḥarasa", "qoʻriqladi")],
]
# h3: ض ط ظ ع غ ف ق
U["h3"]["darslar"] += [
    [bogin("zod", "a"), bogin("to", "a"), bogin("zo", "a"), bogin("ayn", "a"), bogin("gay", "a"), bogin("fa", "a"), bogin("qa", "a")],
    [bogin("zod", "i"), bogin("to", "u"), bogin("zo", "u"), bogin("ayn", "i"), bogin("gay", "u"), bogin("fa", "i"), bogin("qa", "u")],
    [soz("h_w_fataha", "فَتَحَ", "fataḥa", "ochdi"),
     soz("h_w_tabaxa", "طَبَخَ", "ṭabaxa", "pishirdi"),
     soz("h_w_arafa", "عَرَفَ", "ʼarafa", "bildi, tanidi"),
     soz("h_w_garasa", "غَرَسَ", "gʻarasa", "ekdi (daraxt)"),
     soz("h_w_saqata", "سَقَطَ", "saqaṭa", "yiqildi")],
]
# h4: ك ل م ن ه و ي
U["h4"]["darslar"] += [
    ["h_ka_a", bogin("la", "a"), "h_ma_a", bogin("na", "a"), bogin("hh", "a"), bogin("va", "a"), bogin("ya", "a")],
    ["h_ka_i", "h_ka_u", "h_ma_i", "h_ma_u", bogin("la", "i"), bogin("na", "u"), bogin("hh", "u")],
    [soz("h_w_kataba", "كَتَبَ", "kataba", "yozdi"),
     soz("h_w_zahaba", "ذَهَبَ", "ẕahaba", "ketdi"),
     soz("h_w_jalasa", "جَلَسَ", "jalasa", "oʻtirdi"),
     soz("h_w_valad", "وَلَدٌ", "valadun", "oʻgʻil bola"),
     soz("h_w_yad", "يَدٌ", "yadun", "qoʻl")],
]
# h5: choʻziq unlilar, tanvin, sukun/shadda, al- va ta marbuta
U["h5"]["darslar"] = [
    [it("h_baa", "بَا", "baa", "baa (choʻziq)", "Fathadan keyin ا — «a» choʻziladi: baa.", ses="بَا، بَا، بَا", tekshirma=True),
     it("h_bii", "بِي", "bii", "bii (choʻziq)", "Kasradan keyin ي — «i» choʻziladi: bii.", ses="بِي، بِي، بِي", tekshirma=True),
     it("h_buu", "بُو", "buu", "buu (choʻziq)", "Zammadan keyin و — «u» choʻziladi: buu.", ses="بُو، بُو، بُو", tekshirma=True),
     it("h_naa", "نَا", "naa", "naa (choʻziq)", ses="نَا، نَا، نَا", tekshirma=True),
     it("h_nii", "نِي", "nii", "nii (choʻziq)", ses="نِي، نِي، نِي", tekshirma=True),
     it("h_nuu", "نُو", "nuu", "nuu (choʻziq)", ses="نُو، نُو، نُو", tekshirma=True)],
    [it("h_tan_un", "بٌ", "bun", "bun (tanvin)", "Ikki zamma — «-un».", ses="بٌ، بٌ، بٌ", tekshirma=True),
     it("h_tan_in", "بٍ", "bin", "bin (tanvin)", "Ikki kasra — «-in».", ses="بٍ، بٍ، بٍ", tekshirma=True),
     it("h_tan_an", "بًا", "ban", "ban (tanvin)", "Ikki fatha — «-an». Odatda ortidan ا yoziladi, lekin u oʻqilmaydi.", ses="بًا، بًا، بًا", tekshirma=True),
     "h_ka_a", "h_bab", "h_qalam"],
    ["h_bint", "h_umm", "h_shams", "h_ward", "h_kitab"],
    [it("h_al_bab", "الْبَابُ", "al-baabu", "eshik (aniq: «al-»)", "ال — «al-» aniqlik qoʻshimchasi. ب — oy harfi, ل oʻqiladi: al-baab."),
     it("h_al_qamar", "الْقَمَرُ", "al-qamaru", "oy (osmondagi)", "ق — oy harfi: ل aniq eshitiladi."),
     it("h_ash_shams", "الشَّمْسُ", "ash-shamsu", "quyosh (aniq: «al-»)", "ش — quyosh harfi: ل oʻqilmaydi, ش ikki marta aytiladi."),
     it("h_an_nur", "النُّورُ", "an-nuuru", "nur", "ن — quyosh harfi: «an-nuur»."),
     it("h_madrasa", "مَدْرَسَةٌ", "madrasatun", "maktab", "Soʻz oxiridagi ة — ta marbuta. Toʻxtaganda «h» kabi, ulanganda «t» deb oʻqiladi.")],
]
# ---- Raqamlar (Pre-A1) ----
RQ = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"]
SOZ = ["صِفْر", "وَاحِد", "اثْنَان", "ثَلَاثَة", "أَرْبَعَة", "خَمْسَة", "سِتَّة", "سَبْعَة", "ثَمَانِيَة", "تِسْعَة"]
OQ = ["sifr", "vaahid", "isnaan", "s̱alaas̱a", "arbaʼa", "xamsa", "sitta", "sabʼa", "s̱amaaniya", "tisʼa"]
IZ = {0: "Arabcha nol — kichik nuqta: ٠", 1: "Raqamlar ham chapdan oʻngga oʻqiladi: ١٢ = 12.", 2: "٢ (2) va ٣ (3) ni adashtirmang: ٣ da tepasida ikki tishcha bor.",
      4: "٤ (4) va ٦ (6) oʻxshash — ٤ ning tepasida ikki burilish bor.", 5: "٥ — beshi kichik doirachaga oʻxshaydi. Uni ٠ (nol) bilan adashtirmang.",
      6: "٦ — ٧ ning teskarisi emas: tepasi chapga egilgan.", 7: "٧ — V harfiga oʻxshaydi.", 8: "٨ — ٧ ning teskarisi (ochiq tomoni pastda)."}
dig = [it("r_%d" % n, RQ[n], OQ[n], str(n), IZ.get(n), ses=SOZ[n]) for n in range(10)]
dig10 = it("r_10", "١٠", "ʼashara", "10", "Ikki xonali sonlar ham chapdan oʻngga: ١٠ = 10.", ses="عَشَرَة")
sifr = it("r_sifr", "صِفْرٌ", "sifrun", "nol (0)")
O = [("r_11", "أَحَدَ عَشَرَ", "ahada ʼashara", "oʻn bir (11)", "11–19: birlik + عَشَرَ (oʻn)."),
     ("r_12", "اثْنَا عَشَرَ", "isnaa ʼashara", "oʻn ikki (12)", None),
     ("r_13", "ثَلَاثَةَ عَشَرَ", "s̱alaas̱ata ʼashara", "oʻn uch (13)", None),
     ("r_14", "أَرْبَعَةَ عَشَرَ", "arbaʼata ʼashara", "oʻn toʻrt (14)", None),
     ("r_15", "خَمْسَةَ عَشَرَ", "xamsata ʼashara", "oʻn besh (15)", None),
     ("r_16", "سِتَّةَ عَشَرَ", "sittata ʼashara", "oʻn olti (16)", None),
     ("r_17", "سَبْعَةَ عَشَرَ", "sabʼata ʼashara", "oʻn yetti (17)", None),
     ("r_18", "ثَمَانِيَةَ عَشَرَ", "s̱amaaniyata ʼashara", "oʻn sakkiz (18)", None),
     ("r_19", "تِسْعَةَ عَشَرَ", "tisʼata ʼashara", "oʻn toʻqqiz (19)", None)]
onlar = [it(a, b, c, d, e) for a, b, c, d, e in O]
T = [("r_50", "خَمْسُونَ", "xamsuuna", "ellik (50)", None), ("r_60", "سِتُّونَ", "sittuuna", "oltmish (60)", None),
     ("r_70", "سَبْعُونَ", "sabʼuuna", "yetmish (70)", None), ("r_80", "ثَمَانُونَ", "s̱amaanuuna", "sakson (80)", None),
     ("r_90", "تِسْعُونَ", "tisʼuuna", "toʻqson (90)", None),
     ("r_100", "مِائَةٌ", "miʼatun", "yuz (100)", "مِائَة — yozilgan ا oʻqilmaydi: «miʼa»."),
     ("r_1000", "أَلْفٌ", "alfun", "ming (1000)", None)]
tt = {a: it(a, b, c, d, e) for a, b, c, d, e in T}
# 20, 30, 40 — mavjud soʻzlar (w8_2..w8_4) ga raqam qoʻshamiz
for wid, n in [("w8_2", 20), ("w8_3", 30), ("w8_4", 40)]:
    if ITEM[wid]["uz"].find("(") < 0:
        ITEM[wid]["uz"] += " (%d)" % n
ITEM["w8_2"]["izoh"] = ITEM["w8_2"].get("izoh") or "Oʻnliklar -uuna bilan tugaydi: ʼishruuna (20), s̱alaas̱uuna (30)."
raqam = {"id": "r1", "nom": "Raqamlar", "tavsif": "٠ ١ ٢ ٣ · 0–1000", "rang": "#1CB0F6", "ikon": "١٢", "cefr": "Pre-A1",
         "darslar": [dig[:5], dig[5:] + [dig10],
                     [sifr, "u4_1", "u4_2", "u4_3", "u4_4", "u4_5"], ["u4_6", "u4_7", "u4_8", "u4_9", "u4_10"],
                     onlar[:5], onlar[5:] + ["w8_2"],
                     ["w8_3", "w8_4", tt["r_50"], tt["r_60"], tt["r_70"]], [tt["r_80"], tt["r_90"], tt["r_100"], tt["r_1000"]]]}
idx = [u["id"] for u in D["units"]].index("h5")
D["units"].insert(idx + 1, raqam)

# yangi itemlarni harf itemlari orasiga (boʻgʻinlar h_ dan keyin) qoʻshamiz
oxirgi_h = max(i for i, x in enumerate(D["items"]) if x["id"].startswith("h_"))
D["items"][oxirgi_h + 1:oxirgi_h + 1] = yangi
yoz("data.js", "window.TILBIL_DATA", D)

# ---- Qoʻllanma: harflar jadvali ----
TOVUSH = {
    "h_alif": "Choʻziq «aa» uchun ishlatiladi, hamza (ء) uchun tayanch boʻladi.",
    "h_ba": "Oʻzbekcha «b».", "h_ta": "Oʻzbekcha «t».",
    "h_tha": "Inglizcha «think» dagi «th»: til uchi tishlar orasida.",
    "h_jim": "Oʻzbekcha «j» (joʻja dagi kabi).",
    "h_ha": "Boʻgʻizdan, nafasni siqib chiqariladigan kuchli «h». Oʻzbek tilida yoʻq.",
    "h_xa": "Oʻzbekcha «x».", "h_dal": "Oʻzbekcha «d».",
    "h_zal": "Inglizcha «this» dagi «th»: til tishlar orasida, ovoz bilan.",
    "h_ra": "Oʻzbekcha «r».", "h_zay": "Oʻzbekcha «z».", "h_sin": "Oʻzbekcha «s».", "h_shin": "Oʻzbekcha «sh».",
    "h_sod": "Qalin «s»: til orqasi koʻtariladi, ogʻiz «toʻla».",
    "h_zod": "Qalin «d». Arab tiliga xos harf.",
    "h_to": "Qalin «t».", "h_zo": "Qalin «ẕ» (til tishlar orasida, qalin).",
    "h_ayn": "Boʻgʻizni siqib chiqariladigan tovush. Oʻzbek tilida yoʻq — koʻp tinglang.",
    "h_gayn": "Oʻzbekcha «gʻ».", "h_fa": "Oʻzbekcha «f».",
    "h_qof": "Til orqasi bilan chuqur «q». «g» yoki «k» emas.",
    "h_kof": "Oʻzbekcha «k».", "h_lam": "Oʻzbekcha «l».", "h_mim": "Oʻzbekcha «m».", "h_nun": "Oʻzbekcha «n».",
    "h_hha": "Yengil «h», nafas bilan (ح dan yumshoq).",
    "h_vav": "Undosh «v» (w) yoki choʻziq «uu».", "h_ya": "Undosh «y» yoki choʻziq «ii».",
}
BOGLANMAS = set("ادذرزو")


def shakllar(h):
    if h in BOGLANMAS:
        return [h, h, "ـ" + h, "ـ" + h]
    return [h, h + "ـ", "ـ" + h + "ـ", "ـ" + h]


def arsk(s):
    return "".join(ch for ch in s if not ("\u064b" <= ch <= "\u0652" or ch == "\u0670"))


def misol_top(h):
    for x in D["items"]:
        if x["id"].startswith("h_") and not x["id"].startswith("h_w_"):
            continue
        sk = arsk(x["ar"]).replace("أ", "ا").replace("إ", "ا")
        if 2 <= len(sk) <= 6 and " " not in sk and sk.startswith(h) and "(" not in x["uz"]:
            return {"ar": x["ar"], "uz": x["uz"], "id": x["id"]}
    for x in D["items"]:
        sk = arsk(x["ar"])
        if 2 <= len(sk) <= 6 and " " not in sk and h in sk and not x["id"].startswith("h_") and "(" not in x["uz"]:
            return {"ar": x["ar"], "uz": x["uz"], "id": x["id"]}
    return None


for u in ["h1", "h2", "h3", "h4"]:
    jad = []
    for lid in U[u]["darslar"][0] + U[u]["darslar"][1]:
        x = ITEM[lid]
        if not (lid.startswith("h_") and len(x["ar"]) == 1):
            continue
        jad.append({"id": lid, "ar": x["ar"], "nom": x["uz"], "tovush": TOVUSH[lid], "shakl": shakllar(x["ar"]), "misol": misol_top(x["ar"])})
    Q[u]["harflar"] = jad

Q["h1"]["qoidalar"] += [
    {"nom": "Harf 4 xil koʻrinishda yoziladi",
     "izoh": "Arab harflari soʻzda qoʻshni harflarga ulanib yoziladi. Shuning uchun bitta harfning 4 ta shakli bor: alohida, soʻz boshida, oʻrtasida va oxirida. Pastdagi jadvalda har bir harfning shakllari bor.",
     "misollar": [{"ar": "ب · بـ · ـبـ · ـب", "uz": "Bā: alohida · boshida · oʻrtasida · oxirida", "id": "h_ba"}]},
    {"nom": "Boʻgʻin: harf + harakat",
     "izoh": "Harfga harakat qoʻyilsa, boʻgʻin hosil boʻladi. Fatha (ـَ) — «a», kasra (ـِ) — «i», zamma (ـُ) — «u». Avval boʻgʻinlarni, keyin ulardan soʻzlarni oʻqiymiz.",
     "misollar": [{"ar": "بَ", "uz": "ba", "id": "h_ba_a"}, {"ar": "تِ", "uz": "ti", "id": "h_ta_i"}, {"ar": "بَحَثَ", "uz": "ba-ḥa-s̱a — izladi", "id": "h_w_bahatha"}]},
]
Q["h2"]["qoidalar"].append(
    {"nom": "Ulanmaydigan harfdan keyin",
     "izoh": "د ذ ر ز dan keyingi harf yangi soʻz boshlanayotgandek, «boshida» shaklida yoziladi. Masalan, دَرَسَ da ر dan keyin س alohida turibdi.",
     "misollar": [{"ar": "دَرَسَ", "uz": "da-ra-sa — oʻqidi", "id": "h_w_darasa"}, {"ar": "خَرَجَ", "uz": "xa-ra-ja — chiqdi", "id": "h_w_xaraja"}]})
Q["h3"]["qoidalar"].append(
    {"nom": "Qalin harfdan keyingi unli",
     "izoh": "ص ض ط ظ ق dan keyin fatha «o» ga yaqinroq, qalin eshitiladi: طَ — «ṭa», lekin ogʻiz toʻla. ت va ط ni, س va ص ni juft qilib tinglab, farqini sezing.",
     "misollar": [{"ar": "تَ", "uz": "ta (ingichka)", "id": "h_ta_a"}, {"ar": "طَ", "uz": "ṭa (qalin)", "id": "h_to_a"}, {"ar": "سَ", "uz": "sa (ingichka)", "id": "h_sa_a"}, {"ar": "صَ", "uz": "ṣa (qalin)", "id": "h_sod_a"}]})
Q["h4"]["qoidalar"].append(
    {"nom": "Endi istalgan soʻzni oʻqiy olasiz",
     "izoh": "28 ta harfning hammasini bildingiz! Harakatli soʻzni boʻgʻinlarga boʻlib oʻqing: كَتَبَ — ka-ta-ba.",
     "misollar": [{"ar": "كَتَبَ", "uz": "ka-ta-ba — yozdi", "id": "h_w_kataba"}, {"ar": "جَلَسَ", "uz": "ja-la-sa — oʻtirdi", "id": "h_w_jalasa"}]})
Q["h5"]["qoidalar"] += [
    {"nom": "Choʻziq unlilar: ا و ي",
     "izoh": "Fathadan keyin ا, kasradan keyin ي, zammadan keyin و kelsa, unli ikki baravar choʻziladi: بَا — baa, بِي — bii, بُو — buu.",
     "misollar": [{"ar": "بَا", "uz": "baa", "id": "h_baa"}, {"ar": "بِي", "uz": "bii", "id": "h_bii"}, {"ar": "بُو", "uz": "buu", "id": "h_buu"}]},
    {"nom": "ال: quyosh va oy harflari",
     "izoh": "ال dan keyin oy harflari kelsa ل oʻqiladi (al-baab). Quyosh harflari (ت ث د ذ ر ز س ش ص ض ط ظ ل ن) kelsa, ل oʻqilmaydi va keyingi harf ikki marta aytiladi (ash-shams).",
     "misollar": [{"ar": "الْقَمَرُ", "uz": "al-qamar — oy", "id": "h_al_qamar"}, {"ar": "الشَّمْسُ", "uz": "ash-shams — quyosh", "id": "h_ash_shams"}]},
    {"nom": "ة — ta marbuta",
     "izoh": "Soʻz oxiridagi ة (ikki nuqtali ه) koʻpincha ayol jinsini bildiradi. Toʻxtab oʻqilsa «h»/«a», davom etib oʻqilsa «t» eshitiladi: مَدْرَسَةٌ — madrasatun.",
     "misollar": [{"ar": "مَدْرَسَةٌ", "uz": "madrasatun — maktab", "id": "h_madrasa"}]},
]
Q["r1"] = {"sarlavha": "Arabcha raqamlar va sonlar", "qoidalar": [
    {"nom": "Raqamlar chapdan oʻngga",
     "izoh": "Arab yozuvi oʻngdan chapga yozilsa ham, raqamlar chapdan oʻngga yoziladi: ٢٠٢٦ = 2026. Arab davlatlarida bu raqamlar (٠١٢٣) ham, biz biladigan raqamlar (0123) ham ishlatiladi.",
     "misollar": [{"ar": "١ ٢ ٣ ٤ ٥", "uz": "1 2 3 4 5", "id": "r_1"}, {"ar": "٦ ٧ ٨ ٩ ١٠", "uz": "6 7 8 9 10", "id": "r_10"}]},
    {"nom": "Adashtiriladigan raqamlar",
     "izoh": "٠ (nol) — nuqta, ٥ (besh) — doiracha. ٢ (2) da bitta, ٣ (3) da ikkita tishcha. ٧ (7) va ٨ (8) bir-birining teskarisi. ٤ (4) va ٦ (6) ga diqqat qiling.",
     "misollar": [{"ar": "٠ — ٥", "uz": "0 — 5", "id": "r_0"}, {"ar": "٢ — ٣", "uz": "2 — 3", "id": "r_3"}, {"ar": "٧ — ٨", "uz": "7 — 8", "id": "r_8"}]},
    {"nom": "11 dan 19 gacha",
     "izoh": "Birlik + عَشَرَ (oʻn): ثَلَاثَةَ عَشَرَ — oʻn uch. Faqat 11 (أَحَدَ عَشَرَ) va 12 (اثْنَا عَشَرَ) biroz boshqacha.",
     "misollar": [{"ar": "أَحَدَ عَشَرَ", "uz": "oʻn bir (11)", "id": "r_11"}, {"ar": "خَمْسَةَ عَشَرَ", "uz": "oʻn besh (15)", "id": "r_15"}]},
    {"nom": "Oʻnliklar, yuz va ming",
     "izoh": "Oʻnliklar -uuna bilan tugaydi: ثَلَاثُونَ (30), خَمْسُونَ (50). 20 — عِشْرُونَ. 100 — مِائَة, 1000 — أَلْف.",
     "misollar": [{"ar": "عِشْرُونَ", "uz": "yigirma (20)", "id": "w8_2"}, {"ar": "مِائَةٌ", "uz": "yuz (100)", "id": "r_100"}, {"ar": "أَلْفٌ", "uz": "ming (1000)", "id": "r_1000"}]},
]}
# qoʻllanma kalitlari tartibi: r1 ni h5 dan keyin
Q2 = {}
for k, v in Q.items():
    if k == "r1": continue
    Q2[k] = v
    if k == "h5": Q2["r1"] = Q["r1"]
yoz("qollanma.js", "window.TILBIL_QOLLANMA", Q2)
print("yangi item:", len(yangi))
