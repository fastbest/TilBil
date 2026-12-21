#!/usr/bin/env python3
"""tools/eng/a1.txt + qollanma.txt -> app/src/main/assets/web/en/{data,tarjima,qollanma}.js"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__))
WEB = os.path.join(D, "..", "..", "app", "src", "main", "assets", "web", "en")
RANG = ["#20B486", "#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#2B70C9", "#00CD9C", "#E58A00", "#D9480F", "#7048E8"]
items, units, ru, tr = [], [], {}, {}
def tarj(uz, r, t):
    if uz: ru[uz] = r; tr[uz] = t
u = None
for n, line in enumerate(open(os.path.join(D, "a1.txt"), encoding="utf-8"), 1):
    line = line.rstrip("\n")
    if not line.strip() or line.startswith("#"): continue
    if line.startswith("@unit"):
        p = [x.strip() for x in line[5:].split("|")]
        u = {"id": p[0], "nom": p[1], "tavsif": p[4], "rang": RANG[len(units) % len(RANG)], "ikon": p[7], "cefr": p[8], "darslar": [[]]}
        tarj(p[1], p[2], p[3]); tarj(p[4], p[5], p[6]); units.append(u); continue
    if line.strip() == "--": u["darslar"].append([]); continue
    p = [x.strip() for x in line.split("|")]
    assert len(p) in (5, 8), (n, line)
    it = {"id": p[0], "ar": p[1], "uz": p[2]}
    tarj(p[2], p[3], p[4])
    if len(p) == 8: it["izoh"] = p[5]; tarj(p[5], p[6], p[7])
    assert p[0] not in {x["id"] for x in items}, p[0]
    items.append(it); u["darslar"][-1].append(p[0])
ids = {x["id"] for x in items}
QL = {}
g = None
for line in open(os.path.join(D, "qollanma.txt"), encoding="utf-8"):
    line = line.rstrip("\n")
    if not line.strip() or line.startswith("#"): continue
    p = [x.strip() for x in line.split("|")]
    if line.startswith("@g"):
        k = p[0][2:].strip(); g = QL[k] = {"sarlavha": p[1], "qoidalar": []}; tarj(p[1], p[2], p[3]); continue
    assert len(p) == 7, line
    tarj(p[0], p[1], p[2]); tarj(p[3], p[4], p[5])
    mis = []
    for i in p[6].split(","):
        i = i.strip(); assert i in ids, i
        it = next(x for x in items if x["id"] == i); mis.append({"ar": it["ar"], "uz": it["uz"], "id": i})
    g["qoidalar"].append({"nom": p[0], "izoh": p[3], "misollar": mis})
cefr = {"A1": "Oddiy kundalik iboralar: salomlashish, tanishuv, oila, narsalar.", "A1+": "Raqamlar, vaqt, bozor, yoʻl soʻrash: oddiy savol-javoblar."}
os.makedirs(WEB, exist_ok=True)
def yoz(f, v, ism):
    open(os.path.join(WEB, f), "w", encoding="utf-8").write("window.%s = %s;\n" % (ism, json.dumps(v, ensure_ascii=False, indent=1)))
yoz("data.js", {"til": "en", "items": items, "units": units, "cefr": cefr}, "TILBIL_DATA")
yoz("qollanma.js", QL, "TILBIL_QOLLANMA")
open(os.path.join(WEB, "tarjima.js"), "w", encoding="utf-8").write(
    "/* Ingliz kursi tarjimalari (tools/eng/qurish.py) */\n(function () { var T = window.TILBIL_TARJIMA = window.TILBIL_TARJIMA || {}; var X = " +
    json.dumps({"ru": ru, "tr": tr}, ensure_ascii=False, separators=(",", ":")) +
    "; ['ru', 'tr'].forEach(function (l) { T[l] = T[l] || {}; for (var k in X[l]) T[l][k] = X[l][k]; }); })();\n")
print(len(units), "unit", len(items), "item", sum(len(d) for u in units for d in [u["darslar"]]), "dars", len(QL), "qollanma")
