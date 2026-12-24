#!/usr/bin/env python3
"""Hamma kurslarning ovozga beriladigan matni -> tools/ses_matn/<til>.tsv  (fayl, ovoz, daraja, tur, matn, oqilish, uz)
Bir xil ovoz + bir xil matn faqat bir marta yoziladi (kredit tejaladi). Arab kursi va ingliz A1 ning ovozi tayyor, bu yerda yoʻq."""
import csv, json, os, re
from okunish import oqilish
D = os.path.dirname(os.path.abspath(__file__)); O = os.path.join(D, "../ses_matn"); os.makedirs(O, exist_ok=True)
L = lambda *p: json.load(open(os.path.join(D, *p), encoding="utf-8"))
YIL = {"uz": {"2007-yilda": "ikki ming yettinchi yilda"}, "pl": {"2007 roku": "dwa tysiące siódmym roku"}, "fa": {"۲۰۰۷": "دو هزار و هفت"}, "hi": {"2007": "दो हज़ार सात"}, "en": {"2007": "two thousand and seven", "1990": "nineteen ninety", "2020": "twenty twenty", "2040": "twenty forty"}, "tr": {"2007'de": "iki bin yedide"}, "ru": {"2007 году": "две тысячи седьмом году"}, "ko": {"2007년": "이천칠 년", "7대": "칠대"},
       "de": {"2007": "zweitausendsieben"}, "fr": {"2007": "deux mille sept"}, "es": {"2007": "dos mil siete"}, "it": {"2007": "duemilasette"}, "pt": {"2007": "dois mil e sete"}, "zh": {"2007年": "二零零七年"}, "ja": {"2007年": "二千七年"}}
JAMO = dict(zip("ㅏㅑㅓㅕㅗㅛㅜㅠㅡㅣㅐㅔ", "아야어여오요우유으이애에")); JAMO.update(zip("ㄱㄴㄷㄹㅁㅂㅅㅈㅊㅋㅌㅍㅎㄲㄸㅃㅆㅉ", "그느드르므브스즈츠크트프흐끄뜨쁘쓰쯔")); JAMO["ㅇ"] = "응"
def toza(t, til, kana=None):
    if til == "ko" and t in JAMO: return JAMO[t]
    t = re.sub(r"\s*[(（][^)）]*[)）]", "", t).replace("«", "").replace("»", "").strip(); t = re.sub(r"(\w)-$", r"\1", t)
    for a, b in YIL[til].items(): t = t.replace(a, b)
    if til == "ja" and kana and len(t) <= 2 and re.search("[一-鿿]", t): t = re.sub(r"（[^）]*）", "", kana)  # yakka kanji: oʻqilishi aniq boʻlsin
    return t
JK = {"a": "erkak", "s": "erkak", "m": "ayol", "z": "ayol", "M": "erkak"}
def kurs(til):
    q = []  # (id, ovoz, daraja, tur, matn, oqilish, uz)
    if til == "en":
        for x in L("../eng/ovozsiz.json"): q.append((x["id"], "erkak", x["id"][:2].upper(), "ibora", x["ar"], "", x["uz"]))
    elif til in ("tr", "ru", "ko"):
        k = L(til, "kurs.json"); M = {x["id"]: x for x in k["items"]}
        for u in k["units"]:
            for i in (i for d in u["darslar"] for i in d): x = M[i]; q.append((i, "ayol" if x["ar"] == "я была" else "erkak", u["cefr"][:2], "ibora", x["ar"], x.get("oq", ""), x["uz"]))
    if til in ("en", "tr", "ru", "ko"):
        for m in L("suhbat.json")["mavzular"]:
            for g in m["qatorlar"] + m["matn"]:
                k = g.get("k", "M"); q.append(("%s_%s" % (til, g["id"]), {"a": "ayol", "e": "erkak"}[m["boshqa"]["jins"]] if k == "x" else JK[k], m["cefr"], "suhbat" if "k" in g else "matn", g[til], g["oq"] if til == "ko" else "", g["uz"]))
        for m in L("b2.json"):
            for b in ("lugat", "suhbat", "matn", "togri", "munozara"):
                for g in m[b]: q.append(("%s_%s" % (til, g["id"]), JK[g.get("k", "M")], m["cefr"], {"lugat": "ibora", "togri": "mashq", "munozara": "mashq"}.get(b, b), g[til], g["oq"] if til == "ko" else "", g["uz"]))
            for n, g in enumerate(m["qoida"][til]["misollar"], 1): q.append(("%s_%s_q%d" % (til, m["id"], n), "erkak", m["cefr"], "qoida", g[til], g.get("oq", ""), g["uz"]))
    else:
        j = L(til, "toliq.json"); r = lambda g: g.get("kana") or g.get("oq", "")
        for v in j.get("yozuv", []):  # harf, ton, ieroglif darslari; q[7] = tayyor ovoz matni
            for g in (g for d in v["darslar"] for g in d): q.append((g["id"], "erkak", "A1", "yozuv", g["matn"], r(g), g["uz"], g.get("ovoz")))
        for v in j["birliklar"]:
            for g in (g for d in v["darslar"] for g in d): q.append((g["id"], "erkak", v["cefr"][:2], "ibora", g["matn"], r(g), g["uz"]))
        for m in j["suhbatlar"]:
            for g in m["qatorlar"]: q.append((g["id"], ({"a": "ayol", "e": "erkak"}[m["boshqa"]["jins"]] if g["k"] == "x" else JK[g["k"]]), m["cefr"], "matn" if g["k"] == "M" else "suhbat", g["matn"], r(g), g["uz"]))
        for m in j["b2"]:
            for b in ("lugat", "suhbat", "matn", "togri", "munozara"):
                for g in m[b]: q.append((g["id"], JK[g.get("k", "M")], m["cefr"], {"lugat": "ibora", "togri": "mashq", "munozara": "mashq"}.get(b, b), g["matn"], r(g), g["uz"]))
    return q
def umumiy(til):
    """kk/ky/tg uchun ochiladigan en, ru, ko kurslarining umumiy roʻyxatdagi qoʻshimcha gaplari"""
    import sys; sys.path.insert(0, os.path.join(D, "yangi")); import qurish as Q
    U = L("../eng" if til == "en" else til, "umumiy.json"); r = []
    for n, u in enumerate(Q.U, 1):
        for i, g in enumerate((g for d in u["d"] for g in d), 1): k = "%d_%d" % (n, i); r.append(("%s_q%s" % (til, k), "erkak", u["cefr"][:2], "ibora", U[k]["matn"], U[k].get("oq", ""), g["uz"]))
    return r
def tayyor_en():
    return {("erkak", toza(l.split("|")[1].strip(), "en")): "a1_" + l.split("|")[0].strip() for l in open(os.path.join(D, "../eng/a1.txt"), encoding="utf-8") if "|" in l and l[0] not in "#@"}
S = {}; TAR = ["A1", "A2", "B1", "B2", "B2+"]
for til in ("en", "tr", "ru", "ko", "de", "fr", "es", "it", "pt", "zh", "ja", "uz", "pl", "fa", "hi"):
    bor = tayyor_en() if til == "en" else {}; R = []; bir = []
    for i, o, d, t, m, oq, uz, *ov in kurs(til) + (umumiy(til) if til in ("en", "ru", "ko") else []):
        s = ov and ov[0] or toza(m, til, oq); assert s and not re.search(r"\d", s), (til, i, m)
        if (o, s) in bor: bir.append((i, bor[o, s])); continue
        bor[o, s] = i; R.append((i, o, d, t, s, oq, uz))
    assert len({r[0] for r in R}) == len(R), til
    R.sort(key=lambda r: (TAR.index(r[2]), {"yozuv": -1, "ibora": 0, "suhbat": 1, "matn": 2, "qoida": 3, "mashq": 4}[r[3]]))
    with open(os.path.join(O, til + ".tsv"), "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f, delimiter="\t", lineterminator="\n"); w.writerow(["fayl", "ovoz", "daraja", "tur", "matn", "oqilish", "uz"]); w.writerows(R)
    json.dump(dict(bir), open(os.path.join(O, til + "_bir_xil.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    S[til] = {"qator": len(R), "bir_xil": len(bir), **{d: sum(len(r[4]) for r in R if r[2] == d) for d in TAR}, "A1_ibora": sum(len(r[4]) for r in R if r[2] == "A1" and r[3] in ("ibora", "yozuv")), "jami": sum(len(r[4]) for r in R)}
json.dump(S, open(os.path.join(O, "hisob.json"), "w"), indent=1)
for t, v in S.items(): print(t, v)
print("JAMI", sum(v["jami"] for v in S.values()), sum(v["qator"] for v in S.values()))
