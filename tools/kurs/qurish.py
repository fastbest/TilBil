#!/usr/bin/env python3
"""Yangi kurslar (tr, ru, ko): xom.txt + qollanma.txt -> <til>/kurs.json va tekshiruv.
Bu kurslar hali ilovaga KIRMAYDI: ovozi yaratilgach, web/<til>/ papkasiga chiqariladi.
idlar.json: nishon matn -> doimiy id (qator qoʻshilsa ham ovoz fayli nomi oʻzgarmaydi)."""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__))
K = {"tr": (["uz", "ru", "en"], 0), "ru": (["uz", "tr", "en"], 0), "ko": (["uz", "ru", "tr"], 1)}
jami = 0
def oqi(p):
    for n, l in enumerate(open(p, encoding="utf-8"), 1):
        l = l.rstrip("\n")
        if l.strip() and l[0] != "#": yield n, l
for til, (ona, oq) in K.items():
    P = os.path.join(D, til); ip = os.path.join(P, "idlar.json")
    IDS = json.load(open(ip, encoding="utf-8")) if os.path.exists(ip) else {}
    nxt = max([int(v.split("_")[1]) for v in IDS.values()] or [0]) + 1
    items, units, T, xato = [], [], {o: {} for o in ona[1:]}, 0
    def tarj(vals, n):
        global jami
        for o, v in zip(ona[1:], vals[1:]):
            if T[o].get(vals[0], v) != v: print(til, n, "ZIDDIYAT", o, vals[0], "=>", T[o][vals[0]], "/", v); jami += 1
            T[o].setdefault(vals[0], v)
    u = None
    for n, l in ((f + ":" + str(n), l) for f in ("xom.txt", "a2.txt", "b1.txt") if os.path.exists(os.path.join(P, f)) for n, l in oqi(os.path.join(P, f))):
        if l.startswith("@unit"):
            p = [x.strip() for x in l[5:].split("|")]; assert len(p) == 8, (til, n, len(p))
            u = {"id": "%s%d" % (til, len(units) + 1), "nom": p[0], "tavsif": p[3], "ikon": p[6], "cefr": p[7], "darslar": [[]]}
            tarj(p[:3], n); tarj(p[3:6], n); units.append(u); continue
        if l.strip() == "--": u["darslar"].append([]); continue
        p = [x.strip() for x in l.split("|")]
        if len(p) not in (4 + oq, 7 + oq) or not all(p): print(til, n, "FORMAT", len(p), l[:70]); jami += 1; continue
        if p[0] not in IDS: IDS[p[0]] = "%s_%03d" % (til, nxt); nxt += 1
        i = IDS[p[0]]
        if any(x["id"] == i for x in items): print(til, n, "TAKROR", p[0]); jami += 1; continue
        it = {"id": i, "ar": p[0]}
        if oq: it["oq"] = p[1]
        g = p[1 + oq:4 + oq]; it["uz"] = g[0]; tarj(g, n)
        if len(p) == 7 + oq: it["izoh"] = p[4 + oq]; tarj(p[4 + oq:], n)
        if til == "ru" and re.search("[a-zA-Z]", p[0]) or til == "ko" and not re.search("[ㄱ-ㅣ가-힣]", p[0]): print(til, n, "YOZUV", p[0]); jami += 1
        items.append(it); u["darslar"][-1].append(i)
    for v in units:
        for d in v["darslar"]:
            if not 5 <= len(d) <= 8: print(til, v["nom"], "dars uzunligi", len(d))
    # bir dars ichida bir xil maʼno boʻlmasin (test savolida ikki toʻgʻri javob chiqadi)
    M = {x["id"]: x for x in items}
    for v in units:
        for d in v["darslar"]:
            m = [M[i]["uz"] for i in d]
            for x in set(m):
                if m.count(x) > 1: print(til, v["nom"], "BIR XIL MAʼNO", x); jami += 1
    Q, g = {}, None
    for n, l in oqi(os.path.join(P, "qollanma.txt")):
        p = [x.strip() for x in l.split("|")]
        if l.startswith("@g"):
            g = Q[til + p[0][2:].strip()] = {"sarlavha": p[1], "qoidalar": []}; tarj(p[1:4], n); continue
        assert len(p) == 7, (til, n, len(p), l[:60])
        tarj(p[:3], n); tarj(p[3:6], n); mis = []
        for x in p[6].split(";"):
            if x.strip() not in IDS: print(til, n, "MISOL YOʻQ", x); jami += 1; continue
            it = M[IDS[x.strip()]]; mis.append({"ar": it["ar"], "uz": it["uz"], "id": it["id"]})
        g["qoidalar"].append({"nom": p[0], "izoh": p[3], "misollar": mis})
    json.dump(IDS, open(ip, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    json.dump({"til": til, "onatillar": ona, "items": items, "units": units, "qollanma": Q, "tarjima": T}, open(os.path.join(P, "kurs.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(til, len(units), "boʻlim", sum(len(x["darslar"]) for x in units), "dars", len(items), "ibora", sum(len(x["qoidalar"]) for x in Q.values()), "qoida; ovoz uchun", sum(len(x["ar"]) for x in items), "belgi")
print("muammo:", jami); sys.exit(1 if jami else 0)
