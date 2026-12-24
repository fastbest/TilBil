#!/usr/bin/env python3
"""b2.txt + b2_qoida_<til>.txt -> b2.json (en, tr, ru, ko kurslarining B2 / B2+ boʻlimlari). Ilovaga hali kirmaydi."""
import json, os, re, sys
from okunish import oqilish
D = os.path.dirname(os.path.abspath(__file__)); T = ["uz", "tr", "ru", "en", "ko"]
ONA = {"en": ["uz", "ru", "tr"], "tr": ["uz", "ru", "en"], "ru": ["uz", "tr", "en"], "ko": ["uz", "ru", "tr"]}
TEK = {"uz": "[Ѐ-ӿ가-힣]", "tr": "[Ѐ-ӿ가-힣ʻ]", "ru": "[a-zA-Z가-힣ʻ]", "en": "[Ѐ-ӿ가-힣ğışçöüʻ]", "ko": "[a-zA-ZЀ-ӿ]"}
TUR = {"L": "lugat", "M": "matn", "T+": "togri", "T-": "togri", "S": "munozara", "Y": "yozma"}
KUT = {"lugat": 12, "suhbat": 8, "matn": 5, "togri": 3, "munozara": 1, "yozma": 1}
R, u, xato = [], None, 0
def x(*a):
    global xato; xato += 1; print(*a)
for n, l in enumerate(open(os.path.join(D, "b2.txt"), encoding="utf-8"), 1):
    l = l.strip()
    if not l or l[0] == "#": continue
    p = [v.strip() for v in l.split("|")]
    if l.startswith("@s"):
        assert len(p) == 8, n
        u = dict({"id": "b2_" + p[0][2:].strip(), "cefr": p[1], "ikon": p[2], "nom": dict(zip(T, p[3:])), "qoida": {}}, **{k: [] for k in KUT}); R.append(u); continue
    if len(p) != 6 or not all(p) or p[0] not in list("asmz") + list(TUR): x(n, "FORMAT", l[:80]); continue
    g = dict(zip(T, p[1:])); b = TUR.get(p[0], "suhbat")
    for t in T:
        if re.search(TEK[t], g[t]): x(n, "YOZUV", t, g[t])
    if b != "lugat" and len({v.endswith("?") for v in g.values()}) > 1: print(n, "savol belgisi farqli:", g["uz"], "|", g["en"], "|", g["ko"])
    g["oq"] = oqilish(g["ko"]); g["id"] = "%s_%s%d" % (u["id"], {"munozara": "d"}.get(b, b[0]), len(u[b]) + 1)
    if b == "suhbat": g["k"] = p[0]
    if b == "togri": g["javob"] = p[0] == "T+"
    u[b].append(g)
for u in R:
    for k, v in KUT.items():
        if len(u[k]) != v: x(u["id"], k, len(u[k]), "kerak", v)
L = [g for u in R for g in u["lugat"]]
for t in T:
    s = [g[t].lower() for g in L]
    for d in sorted({a for a in s if s.count(a) > 1}): x("TAKROR", t, d)
for til, ona in ONA.items():
    f = os.path.join(D, "b2_qoida_%s.txt" % til); cur = None
    if not os.path.exists(f): x("yoʻq", f); continue
    for n, l in enumerate(open(f, encoding="utf-8"), 1):
        l = l.strip()
        if not l or l[0] == "#": continue
        p = [v.strip() for v in l.split("|")]
        if l.startswith("@g"): cur = R[int(p[0][2:]) - 1]["qoida"][til] = {"sarlavha": dict(zip(ona, p[1:4])), "izoh": {}, "misollar": []}; assert len(p) == 4, (til, n)
        elif p[0] == "Q": cur["izoh"] = dict(zip(ona, p[1:4])); assert len(p) == 4, (til, n)
        elif p[0] == "G" and len(p) == 5:
            m = dict({til: p[1]}, **dict(zip(ona, p[2:])))
            for t in m:
                if re.search(TEK[t], m[t]): x(til, n, "YOZUV", t, m[t])
            if til == "ko": m["oq"] = oqilish(p[1])
            cur["misollar"].append(m)
        else: x(til, n, "FORMAT", l[:80])
    if til == "ko":  # inglizcha matnlar alohida faylda
        for l in open(os.path.join(D, "b2_qoida_ko_en.txt"), encoding="utf-8"):
            if l[0] == "#": continue
            p = [v.strip() for v in l.split(" | ")]; c = R[int(p[0]) - 1]["qoida"]["ko"]; assert len(p) == 7, l[:60]
            c["sarlavha"]["en"], c["izoh"]["en"] = p[1], p[2]
            for m, v in zip(c["misollar"], p[3:]): m["en"] = v
    for u in R:
        if len(u["qoida"].get(til, {}).get("misollar", [])) < 4: x(til, u["id"], "qoida misoli kam")
json.dump(R, open(os.path.join(D, "b2.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(R), "boʻlim;", {k: sum(len(u[k]) for u in R) for k in KUT}, "belgi:",
      {t: sum(len(g[t]) for u in R for k in ("lugat", "suhbat", "matn") for g in u[k]) + sum(len(m[t]) for u in R for m in u["qoida"].get(t, {}).get("misollar", [])) for t in ONA}, "muammo:", xato); sys.exit(bool(xato))
