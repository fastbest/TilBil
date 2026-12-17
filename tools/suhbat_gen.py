import json
import sys; sys.path.insert(0, "/home/claude/gen")
from suhbat_data2 import D1, D2
from suhbat_data3 import D3, D4
O = {"aziz": ["عَزِيز", "Aziz", "e"], "sardor": ["سَرْدَار", "Sardor", "e"], "jasur": ["جَاسُور", "Jasur", "e"],
     "madina": ["مَدِينَة", "Madina", "a"], "zarina": ["زَرِينَة", "Zarina", "a"], "nilufar": ["نِيلُوفَر", "Nilufar", "a"],
     "shifokor": ["الطَّبِيبُ", "Shifokor", "e"], "sindarov": ["سِنْدَارُوف", "Sindarov", "e"]}
KOD = {"a": "aziz", "s": "sardor", "j": "jasur", "m": "madina", "z": "zarina", "n": "nilufar", "sh": "shifokor", "sd": "sindarov"}
def kod(lst):
    return [(m[0], m[1], m[2], m[3], [(sn, [(KOD[k], a, u) for k, a, u in q]) for sn, q in m[4]], m[5]) for m in lst]
M = [
 ("s1", "Tanishuv", "التَّعَارُفُ", "handshake", [
   ("Ikki doʻst tanishadi", [
    ("aziz", "السَّلَامُ عَلَيْكُمْ.", "Assalomu alaykum."),
    ("sardor", "وَعَلَيْكُمُ السَّلَامُ.", "Va alaykum assalom."),
    ("aziz", "أَنَا عَزِيز. مَا اسْمُكَ؟", "Men Azizman. Ismingiz nima?"),
    ("sardor", "اِسْمِي سَرْدَار.", "Ismim Sardor."),
    ("aziz", "مِنْ أَيْنَ أَنْتَ يَا سَرْدَار؟", "Qayerliksiz, Sardor?"),
    ("sardor", "أَنَا مِنْ أَنْدِجَان. وَأَنْتَ؟", "Men Andijondanman. Siz-chi?"),
    ("aziz", "أَنَا مِنْ طَشْقَنْد. تَشَرَّفْنَا.", "Men Toshkentdanman. Tanishganimdan xursandman."),
    ("sardor", "الشَّرَفُ لِي. مَعَ السَّلَامَةِ.", "Men ham. Xayr.")]),
   ("Yangi talaba", [
    ("madina", "صَبَاحُ الْخَيْرِ.", "Xayrli tong."),
    ("zarina", "صَبَاحُ النُّورِ.", "Xayrli tong (javob)."),
    ("madina", "أَنَا مَدِينَة. مَنْ أَنْتِ؟", "Men Madinaman. Siz kimsiz?"),
    ("zarina", "أَنَا زَرِينَة. أَنَا طَالِبَةٌ جَدِيدَةٌ.", "Men Zarinaman. Yangi talabaman."),
    ("madina", "أَهْلًا وَسَهْلًا. كَيْفَ حَالُكِ؟", "Xush kelibsiz. Ahvolingiz qanday?"),
    ("zarina", "بِخَيْرٍ، وَالْحَمْدُ لِلَّهِ. وَأَنْتِ؟", "Yaxshi, Allohga hamd. Siz-chi?"),
    ("madina", "أَنَا بِخَيْرٍ. هَلْ أَنْتِ مِنْ سَمَرْقَنْد؟", "Yaxshiman. Samarqanddanmisiz?"),
    ("zarina", "لَا، أَنَا مِنْ فَرْغَانَة.", "Yoʻq, men Fargʻonadanman.")])],
  ("e", "أَنَا عَزِيز. أَنَا طَالِبٌ. أَنَا مِنْ طَشْقَنْد. صَدِيقِي سَرْدَار مِنْ أَنْدِجَان. هُوَ طَالِبٌ أَيْضًا.",
   "Men Azizman. Men talabaman. Men Toshkentdanman. Doʻstim Sardor Andijondan. U ham talaba.")),
 ("s2", "Sinfda", "فِي الْفَصْلِ", "library", [
   ("Bu nima?", [
    ("aziz", "مَا هَذَا؟", "Bu nima?"),
    ("sardor", "هَذَا كِتَابٌ.", "Bu kitob."),
    ("aziz", "وَمَا ذَلِكَ؟", "Anavi-chi?"),
    ("sardor", "ذَلِكَ قَلَمٌ.", "Anavi qalam."),
    ("aziz", "هَلْ هَذَا كِتَابُكَ؟", "Bu sizning kitobingizmi?"),
    ("sardor", "نَعَمْ، هَذَا كِتَابِي.", "Ha, bu mening kitobim."),
    ("aziz", "وَهَلْ ذَلِكَ الْقَلَمُ لَكَ؟", "Anavi qalam ham siznikimi?"),
    ("sardor", "لَا، ذَلِكَ قَلَمُ الْأُسْتَاذِ.", "Yoʻq, u ustozning qalami.")]),
   ("Sumka qayerda?", [
    ("madina", "مَا هَذِهِ؟", "Bu nima?"),
    ("zarina", "هَذِهِ مِسْطَرَةٌ.", "Bu chizgʻich."),
    ("madina", "وَمَا تِلْكَ؟", "Anavi-chi?"),
    ("zarina", "تِلْكَ سَبُّورَةٌ.", "Anavi doska."),
    ("madina", "هَلْ هَذِهِ حَقِيبَتُكِ؟", "Bu sizning sumkangizmi?"),
    ("zarina", "نَعَمْ، هَذِهِ حَقِيبَتِي.", "Ha, bu mening sumkam."),
    ("madina", "أَيْنَ دَفْتَرُكِ؟", "Daftaringiz qayerda?"),
    ("zarina", "دَفْتَرِي فِي الْحَقِيبَةِ.", "Daftarim sumkada.")])],
  ("e", "هَذَا فَصْلِي. فِي الْفَصْلِ سَبُّورَةٌ وَمَكْتَبٌ وَكَرَاسِيُّ. هَذَا مَكْتَبُ الْأُسْتَاذِ. عَلَى الْمَكْتَبِ كِتَابٌ وَقَلَمٌ.",
   "Bu mening sinfim. Sinfda doska, stol va stullar bor. Bu ustozning stoli. Stol ustida kitob va qalam bor.")),
 ("s3", "Uyda", "فِي الْبَيْتِ", "house", [
   ("Uying qayerda?", [
    ("sardor", "أَيْنَ بَيْتُكَ يَا عَزِيز؟", "Uyingiz qayerda, Aziz?"),
    ("aziz", "بَيْتِي قَرِيبٌ مِنَ الْمَسْجِدِ.", "Uyim masjidga yaqin."),
    ("sardor", "هَلْ بَيْتُكَ كَبِيرٌ؟", "Uyingiz kattami?"),
    ("aziz", "نَعَمْ، بَيْتِي كَبِيرٌ. فِيهِ أَرْبَعُ غُرَفٍ.", "Ha, katta. Unda toʻrtta xona bor."),
    ("sardor", "وَهَلْ فِيهِ حَدِيقَةٌ؟", "Bogʻi ham bormi?"),
    ("aziz", "نَعَمْ، فِيهِ حَدِيقَةٌ صَغِيرَةٌ.", "Ha, kichkina bogʻi bor."),
    ("sardor", "مَا شَاءَ اللَّهُ!", "Mashaalloh!")]),
   ("Telefonda", [
    ("zarina", "أَيْنَ أَنْتِ الْآنَ يَا مَدِينَة؟", "Hozir qayerdasiz, Madina?"),
    ("madina", "أَنَا فِي الْمَطْبَخِ.", "Oshxonadaman."),
    ("zarina", "وَأَيْنَ أُمُّكِ؟", "Onangiz-chi?"),
    ("madina", "أُمِّي فِي غُرْفَةِ الْجُلُوسِ.", "Onam mehmonxonada."),
    ("zarina", "هَلْ غُرْفَتُكِ وَاسِعَةٌ؟", "Xonangiz kengmi?"),
    ("madina", "لَا، غُرْفَتِي صَغِيرَةٌ وَلَكِنَّهَا جَمِيلَةٌ.", "Yoʻq, xonam kichkina, lekin chiroyli.")])],
  ("e", "هَذَا بَيْتُنَا. بَيْتُنَا فِي أَنْدِجَان. فِي الْبَيْتِ مَطْبَخٌ وَحَمَّامٌ وَثَلَاثُ غُرَفٍ. أَمَامَ الْبَيْتِ حَدِيقَةٌ جَمِيلَةٌ.",
   "Bu bizning uyimiz. Uyimiz Andijonda. Uyda oshxona, hammom va uchta xona bor. Uy oldida chiroyli bogʻ bor.")),
]
DARAJA = {}
for m in M: DARAJA[m[0]] = 1
X1, X2 = kod(D1), kod(D2)
for m in X1: DARAJA[m[0]] = 1
for m in X2: DARAJA[m[0]] = 2
X3, X4 = kod(D3), kod(D4)
for m in X3: DARAJA[m[0]] = 3
for m in X4: DARAJA[m[0]] = 4
M = M + X1 + X2 + X3 + X4
out = {"odamlar": {k: {"ar": v[0], "uz": v[1], "jins": v[2]} for k, v in O.items()}, "mavzular": []}
for mid, nom, ar, ikon, sl, matn in M:
    n_ = int(mid[1:]); cefr = "A1" if n_ <= 8 else "A1+" if n_ <= 15 else "A2" if n_ <= 22 else "A2+" if n_ <= 30 else "B1" if n_ <= 38 else "B1+" if n_ <= 45 else "B2" if n_ <= 53 else "B2+"
    m = {"id": mid, "daraja": DARAJA[mid], "cefr": cefr, "nom": nom, "ar": ar, "ikon": ikon, "suhbatlar": []}
    for si, (snom, q) in enumerate(sl, 1):
        m["suhbatlar"].append({"nom": snom, "qatorlar": [
            {"id": "%s_%d_%d" % (mid, si, qi), "k": k, "jins": O[k][2], "ar": a, "uz": u}
            for qi, (k, a, u) in enumerate(q, 1)]})
    m["matn"] = {"id": mid + "_m", "jins": matn[0], "ar": matn[1], "uz": matn[2]}
    out["mavzular"].append(m)
open("/home/claude/tilbil/app/src/main/assets/web/suhbat.js", "w", encoding="utf-8").write(
    "window.TILBIL_SUHBAT = " + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
n = sum(len(s["qatorlar"]) for m in out["mavzular"] for s in m["suhbatlar"]) + len(out["mavzular"])
c = sum(len(q["ar"]) for m in out["mavzular"] for s in m["suhbatlar"] for q in s["qatorlar"]) + sum(len(m["matn"]["ar"]) for m in out["mavzular"])
print(n, "ovoz,", c, "belgi")

import collections
for d in (1, 2, 3, 4):
    c = sum(len(q["ar"]) for m in out["mavzular"] if m["daraja"] == d for s in m["suhbatlar"] for q in s["qatorlar"]) + sum(len(m["matn"]["ar"]) for m in out["mavzular"] if m["daraja"] == d)
    print("daraja", d, c, "belgi")
