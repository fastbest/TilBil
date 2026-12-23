#!/usr/bin/env python3
"""qolda/*.txt (index|en|ru) + natija.json -> app/src/main/assets/web/tarjima.js"""
import json, glob, os, re, sys

D = os.path.dirname(os.path.abspath(__file__))
L = json.load(open(os.path.join(D, "kalitlar.json")))
by_i = {x["i"]: x for x in L}
en, ru = {}, {}

# natija.json (Gemini) first; manual overrides it
try:
    nat = json.load(open(os.path.join(D, "natija.json")))
    for k, v in nat.items():
        if v.get("en"): en[k] = v["en"]
        if v.get("ru"): ru[k] = v["ru"]
except FileNotFoundError:
    pass

bad = 0
ekstra = set()
for f in sorted(glob.glob(os.path.join(D, "qolda", "kalit_*.txt"))):
    for line in open(f, encoding="utf-8"):
        p = line.rstrip("\n").split("|")
        if len(p) == 3: en[p[0]], ru[p[0]] = p[1], p[2]; ekstra.add(p[0])
for f in sorted(glob.glob(os.path.join(D, "qolda", "[0-9a-z]*.txt"))):
    if os.path.basename(f).startswith(("kalit_", "tr_")): continue
    for n, line in enumerate(open(f, encoding="utf-8"), 1):
        line = line.rstrip("\n")
        if not line.strip(): continue
        p = line.split("|")
        if len(p) != 3:
            print("FORMAT", os.path.basename(f), n, line[:60]); bad += 1; continue
        i = int(p[0])
        if i not in by_i:
            print("NO INDEX", os.path.basename(f), i); bad += 1; continue
        k = by_i[i]["k"]
        en[k], ru[k] = p[1].strip(), p[2].strip()

# paragraphs: join sentence translations
def gap_bol(s):
    return [x for x in re.split(r"(?<=[.!?])\s+(?=[A-ZʼÀ-ÿʻʼ«ОʻA-Za-zА-Яа-я0-9«])", s) if x]

for x in L:
    k = x["k"]
    if k in en and k in ru: continue
    qs = gap_bol(k)
    if len(qs) > 1 and all(q in en and q in ru for q in qs):
        en[k] = " ".join(en[q] for q in qs)
        ru[k] = " ".join(ru[q] for q in qs)

# placeholder check
for k in list(en):
    for d in (en, ru):
        if k in d and k.count("{n}") != d[k].count("{n}"):
            print("PLACEHOLDER", repr(k[:50]), repr(d[k][:50])); bad += 1

yoq = {}
for x in L:
    if x["k"] not in en or x["k"] not in ru:
        yoq.setdefault(x["tur"], []).append(x)
for t, v in yoq.items():
    print("MISSING", t, len(v))
    if "-v" in sys.argv:
        for x in v: print("   ", x["i"], "|", x["k"][:90])

keys = {x["k"] for x in L} | ekstra
out = {"en": {k: en[k] for k in en if k in keys}, "ru": {k: ru[k] for k in ru if k in keys}}
# Turkcha interfeys (hozircha ingliz kursi uchun): qolda/tr_ui.txt — «uz|tr»
out["tr"] = {}
TRF = [l for f in ("tr_kurs.txt", "tr_ui.txt") for l in open(os.path.join(D, "qolda", f), encoding="utf-8")]
for line in TRF:
    p = line.rstrip("\n").split("|", 1)
    if len(p) == 2 and p[1]: out["tr"][p[0]] = p[1]
p = os.path.join(D, "..", "..", "app", "src", "main", "assets", "web", "tarjima.js")
with open(p, "w", encoding="utf-8") as fh:
    fh.write("/* TilBil: English & Russian translations (auto-built by tools/tarjima/qurish.py) */\n")
    fh.write("window.TILBIL_TARJIMA=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n")
print("en", len(out["en"]), "ru", len(out["ru"]), "tr", len(out["tr"]), "of", len(keys), "bad", bad)
