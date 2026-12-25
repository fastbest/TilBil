"""h1.txt, h2.txt -> web/hikoya.js (arab kursi hikoyalari, 7 tilda)"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(D, "../../../app/src/main/assets/web")
TIL = ["uz", "tr", "ru", "en", "kk", "ky", "tg"]
ikon = open(os.path.join(W, "ikonlar.js"), encoding="utf-8").read()
H = []; muammo = 0
def xato(*a):
    global muammo; muammo += 1; print("XATO", *a)
def T(p, l):
    if len(p) != 7 or not all(p): xato("7 til emas", len(p), l[:70])
    d = dict(zip(TIL, p))
    for t in ("ru", "kk", "ky", "tg"):
        if re.search("[A-Za-z]", d.get(t, "")): xato("lotin harfi", t, d[t][:60])
    for t in ("uz", "tr", "en"):
        if re.search("[А-Яа-я]", d.get(t, "")): xato("kirill harfi", t, d[t][:60])
    if re.search("[oOgG]['’ʼ]|[a-z]['’][a-z]", d.get("uz", "")): xato("uz tutuq", d["uz"][:60])
    if re.search("[ғқұһі]", d["ky"].lower()) or re.search("[ңөүұі]", d["tg"].lower()) or re.search("[ӣӯҷҳ]", d["kk"].lower()): xato("begona harf", l[:60])
    return d
def A(s):  # harakat tekshiruvi: har bir undosh (choʻziq unli va hamza tayanchidan tashqari) belgilanganmi
    if re.search("[a-zA-Z|]", s): xato("arabcha emas", s)
    for w in s.split():
        x = re.sub(r"[؟،.!:؛ـ]", "", w); x = re.sub("^(وَ|فَ|بِ|لِ|كَ)?ا?لْ?(?=[\u0621-\u064A]\u0651)", "", x)
        for m in re.finditer("[\u0621-\u063A\u0641-\u064A](?![\u064B-\u0652])", x):
            c, i = m.group(), m.start()
            if c in "اىآ" : continue
            if c in "وي" and i and x[i-1] in "\u064F\u0650": continue
            if c == "ل" and i <= 3: continue
            if c == "ة" or i == len(x) - 1: 
                print("  oxiri belgisiz:", w); break
            print("  belgisiz:", c, w)
    return s
for f in ("h1.txt", "h2.txt"):
    for l in open(os.path.join(D, f), encoding="utf-8"):
        l = l.strip()
        if not l or l[0] == "#": continue
        k, p = l[0], [x.strip() for x in l[2:].split(" | ")]
        if k == "H":
            h = {"id": p[0], "cefr": p[1], "ikon": p[2], "ar": A(p[3]), "nom": T(p[4:], l), "gap": [], "soz": [], "sav": []}; H.append(h)
            if '"%s":' % p[2] not in ikon: xato("ikon yoʻq", p[2])
        elif k == "L": h["gap"].append({"ar": A(p[0]), "t": T(p[1:], l)})
        elif k == "S":
            if p[-1] != "-" and '"%s":' % p[-1] not in ikon: xato("ikon yoʻq", p[-1])
            h["soz"].append(dict({"ar": A(p[0]), "oq": p[1], "t": T(p[2:9], l)}, **({} if p[-1] == "-" else {"ikon": p[-1]})))
        elif k == "Q":
            v = [A(x.strip()) for x in p[1].split(" ; ")]
            if len(set(v)) != 3: xato("3 variant emas", l[:60])
            h["sav"].append({"tur": "savol", "ar": A(p[0]), "v": v, "d": int(p[2]) - 1, "t": T(p[3:], l)})
        elif k == "T": h["sav"].append({"tur": "togri", "ar": A(p[0]), "j": int(p[1]), "d": int(p[2]) - 1})
        else: xato("qator", l[:50])
for h in H:
    if not 5 <= len(h["gap"]) <= 11 or len(h["soz"]) != 6 or [s["tur"] for s in h["sav"]] != ["savol", "savol", "togri"]: xato("tuzilish", h["id"], len(h["gap"]), len(h["soz"]))
    for s in h["sav"]:
        if s["d"] >= len(h["gap"]): xato("dalil", h["id"])
open(os.path.join(W, "hikoya.js"), "w", encoding="utf-8").write("/* tools/kurs/hikoya/yasa.py */\nwindow.TILBIL_HIKOYA = %s;\n" % json.dumps(H, ensure_ascii=False, separators=(",", ":")))
print(len(H), "hikoya,", sum(len(h["gap"]) for h in H), "gap,", sum(len(h["soz"]) for h in H), "soʻz; muammo:", muammo, "; ovoz uchun", sum(len(g["ar"]) for h in H for g in h["gap"]), "belgi")
# lugat.txt -> window.TILBIL_LUG (soʻzni bosganda chiqadigan tarjima)
M = []; K = {}
def norm(s): return re.sub("[أإآٱ]", "ا", re.sub("[\u064B-\u0652\u0670]", "", s)).replace("ى", "ي").replace("ة", "ه")
for l in open(os.path.join(D, "lugat.txt"), encoding="utf-8"):
    l = l.strip()
    if not l or l[0] == "#": continue
    p = [x.strip() for x in l.split(" | ")]; T(p[1:], l); M.append(p[1:])
    for f in p[0].split():
        k = f if re.search("[\u064B-\u0652]", f) else norm(f)
        if k in K: xato("lugʻat takror", k)
        K[k] = len(M) - 1
        if k != norm(f) and f in ("مِن", "كَتَب", "كُتُب", "ابْنَة", "شَعَرَا"): K.setdefault(norm(f), len(M) - 1)  # qolganlari faqat harakat bilan
open(os.path.join(W, "hikoya.js"), "a", encoding="utf-8").write("window.TILBIL_LUG = %s;\n" % json.dumps({"k": K, "m": M}, ensure_ascii=False, separators=(",", ":")))
print("lugʻat:", len(M), "maʼno,", len(K), "shakl; muammo:", muammo)
