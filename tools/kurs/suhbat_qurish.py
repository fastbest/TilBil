#!/usr/bin/env python3
"""suhbat.txt -> suhbat.json (en, tr, ru, ko kurslari uchun umumiy suhbat va oʻqish matnlari). Ilovaga hali kirmaydi."""
import json, os, re, sys
from okunish import oqilish
D = os.path.dirname(os.path.abspath(__file__)); T = ["uz", "tr", "ru", "en", "ko"]
OD = {"a": ("e", "Aziz", "Aziz", "Азиз", "Aziz", "아지즈"), "s": ("e", "Sardor", "Sardor", "Сардор", "Sardor", "사르도르"),
      "m": ("a", "Madina", "Madina", "Мадина", "Madina", "마디나"), "z": ("a", "Zarina", "Zarina", "Зарина", "Zarina", "자리나")}
TEK = {"uz": "[Ѐ-ӿ가-힣]", "tr": "[Ѐ-ӿ가-힣]", "ru": "[a-zA-Z가-힣]", "en": "[Ѐ-ӿ가-힣ğışçöüʻ]", "ko": "[a-zA-ZЀ-ӿ]"}
R, u, x, xato = [], None, None, 0
for n, l in enumerate(open(os.path.join(D, "suhbat.txt"), encoding="utf-8"), 1):
    l = l.strip()
    if not l or l[0] == "#": continue
    p = [v.strip() for v in l.split("|")]
    if l.startswith("@s"):
        assert len(p) == 8, n
        u = {"id": "u" + p[0][2:].strip(), "cefr": p[1], "ikon": p[2], "nom": dict(zip(T, p[3:])), "boshqa": None, "qatorlar": [], "matn": []}; R.append(u); continue
    if l.startswith("@x"): u["boshqa"] = {"jins": p[0][2:].strip(), "nom": dict(zip(T, p[1:]))}; continue
    if len(p) != 6 or not all(p) or p[0] not in "asmzxM" or p[0] == "x" and not u["boshqa"]: print(n, "FORMAT", l[:80]); xato += 1; continue
    g = dict(zip(T, p[1:]))
    for t in T:
        if re.search(TEK[t], g[t]): print(n, "YOZUV", t, g[t]); xato += 1
    if len({v[-1] in "?" for v in g.values()}) > 1: print(n, "SAVOL BELGISI farqli:", g["uz"], "|", g["en"])
    g["oq"] = oqilish(g["ko"])
    if p[0] == "M": g["id"] = "%s_m%d" % (u["id"], len(u["matn"]) + 1); u["matn"].append(g)
    else: g["id"] = "%s_%d" % (u["id"], len(u["qatorlar"]) + 1); g["k"] = p[0]; u["qatorlar"].append(g)
json.dump({"odamlar": {k: {"jins": v[0], "nom": dict(zip(T, v[1:]))} for k, v in OD.items()}, "mavzular": R}, open(os.path.join(D, "suhbat.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(R), "mavzu", sum(len(r["qatorlar"]) for r in R), "suhbat qatori", sum(len(r["matn"]) for r in R), "matn gapi;",
      {t: sum(len(q[t]) for r in R for q in r["qatorlar"] + r["matn"]) for t in T[1:]}, "muammo:", xato); sys.exit(bool(xato))
