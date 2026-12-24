#!/usr/bin/env python3
"""yangi/<til>.txt + umumiy.txt + suhbat.json + b2.json -> ../<til>/toliq.json   (python3 yangi/qurish.py [til ...])
<til>.txt:  =N birlik gaplari / ...   =sN suhbat: nom [/ boshqa odam] / qatorlar ...   =bN B2: nom / 30 qator   =g N|bN | uz | tr | ru | en | misol ;; misol"""
import json, os, re, sys, collections
from harf import yozuv
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, "..")
NOM = {"de": ("Nemis tili", "Almanca", "Немецкий", "German"), "fr": ("Fransuz tili", "Fransızca", "Французский", "French"), "es": ("Ispan tili", "İspanyolca", "Испанский", "Spanish"),
       "it": ("Italyan tili", "İtalyanca", "Итальянский", "Italian"), "pt": ("Portugal tili", "Portekizce", "Португальский", "Portuguese"), "zh": ("Xitoy tili", "Çince", "Китайский", "Chinese"), "ja": ("Yapon tili", "Japonca", "Японский", "Japanese"),
       "uz": ("Oʻzbek tili", "Özbekçe", "Узбекский", "Uzbek"), "pl": ("Polyak tili", "Lehçe", "Польский", "Polish"), "fa": ("Fors tili", "Farsça", "Персидский", "Persian"), "hi": ("Hind tili", "Hintçe", "Хинди", "Hindi")}
# "turk tili / Turkiya" soʻzlari shu til va davlatga almashadi: (uz til, uz -cha, uz -ga), (tr til, tr -m, tr -e), (ru язык, по-, в), (en til, davlat)
ALM = {"uz": (("Oʻzbek til", "Oʻzbekcha", "Oʻzbekistonga"), ("Özbekçe", "Özbekçem", "Özbekistan'a"), ("узбекский", "по-узбекски", "в Узбекистане"), ("Uzbek", "Uzbekistan")),
 "pl": (("Polyak til", "Polyakcha", "Polshaga"), ("Lehçe", "Lehçem", "Polonya'ya"), ("польский", "по-польски", "в Польше"), ("Polish", "Poland")),
 "fa": (("Fors til", "Forscha", "Eronga"), ("Farsça", "Farsçam", "İran'a"), ("персидский", "по-персидски", "в Иране"), ("Persian", "Iran")),
 "hi": (("Hind til", "Hindcha", "Hindistonga"), ("Hintçe", "Hintçem", "Hindistan'a"), ("хинди", "на хинди", "в Индии"), ("Hindi", "India")),
 "de": (("Nemis til", "Nemischa", "Germaniyaga"), ("Almanca", "Almancam", "Almanya'ya"), ("немецкий", "по-немецки", "в Германии"), ("German", "Germany")),
 "fr": (("Fransuz til", "Fransuzcha", "Fransiyaga"), ("Fransızca", "Fransızcam", "Fransa'ya"), ("французский", "по-французски", "во Франции"), ("French", "France")),
 "es": (("Ispan til", "Ispancha", "Ispaniyaga"), ("İspanyolca", "İspanyolcam", "İspanya'ya"), ("испанский", "по-испански", "в Испании"), ("Spanish", "Spain")),
 "it": (("Italyan til", "Italyancha", "Italiyaga"), ("İtalyanca", "İtalyancam", "İtalya'ya"), ("итальянский", "по-итальянски", "в Италии"), ("Italian", "Italy")),
 "pt": (("Portugal til", "Portugalcha", "Braziliyaga"), ("Portekizce", "Portekizcem", "Brezilya'ya"), ("португальский", "по-португальски", "в Бразилии"), ("Portuguese", "Brazil")),
 "zh": (("Xitoy til", "Xitoycha", "Xitoyga"), ("Çince", "Çincem", "Çin'e"), ("китайский", "по-китайски", "в Китае"), ("Chinese", "China")),
 "ja": (("Yapon til", "Yaponcha", "Yaponiyaga"), ("Japonca", "Japoncam", "Japonya'ya"), ("японский", "по-японски", "в Японии"), ("Japanese", "Japan"))}
BELGI = {"uz": r"[^a-zA-Zʻʼ\s.,!?;:0-9—–-]", "pl": r"[^a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻş\s.,!?;:'0-9()–—-]", "fa": r"[a-zA-Zа-яёʻيك٠-٩]", "hi": r"[a-zA-Zа-яё؀-ۿ]",
 "x": "","de": r"[^a-zA-ZäöüÄÖÜßéş\s.,!?;:'’0-9()–—-]", "fr": r"[^a-zA-ZàâäçéèêëîïôöùûüœæÀÂÇÉÈÊÎÔŒş\s.,!?;:'’0-9()–—«»-]", "es": r"[^a-zA-ZáéíóúüñÁÉÍÓÚÑş\s.,!?¡¿;:'0-9()–—-]",
 "it": r"[^a-zA-ZàèéìòùÀÈÉÌÒÙş\s.,!?;:'’0-9()–—-]", "pt": r"[^a-zA-ZáâãàçéêíóôõúÁÂÃÀÇÉÊÍÓÔÕÚş\s.,!?;:'0-9()–—-]", "zh": r"[a-zàâäçéèêëîïôöùûüœßña-z.,!?ぁ-んァ-ヶ가-힣Ѐ-ӿ]", "ja": r"[a-zA-Z.,!?가-힣Ѐ-ӿ]"}
def bir(s): return [v.strip() for v in s.strip().split(" / ")]
def almash(til, g):
    a = ALM[til]; g = dict(g)
    if g["tr"].startswith("Türkiye'nin en"): return g
    for x, y in (("Turk til", a[0][0]), ("Turkcha", a[0][1]), ("Turkiyaga", a[0][2])): g["uz"] = g["uz"].replace(x, y)
    for x, y in (("Türkçem ", a[1][1] + " "), ("Türkçe ", a[1][0] + " "), ("Türkiye'ye", a[1][2])): g["tr"] = g["tr"].replace(x, y)
    for x, y in (("турецкий", a[2][0]), ("по-турецки", a[2][1]), ("в Турции", a[2][2])): g["ru"] = g["ru"].replace(x, y)
    for x, y in (("Turkish", a[3][0]), ("Türkiye", a[3][1])): g["en"] = g["en"].replace(x, y)
    return g
U = []
for l in open(os.path.join(D, "umumiy.txt"), encoding="utf-8"):
    l = l.rstrip("\n")
    if not l or l[0] == "#": continue
    if l[0] == "@": p = [v.strip() for v in l[1:].split("|")]; U.append({"cefr": p[1], "ikon": p[2], "nom": dict(zip(("uz", "ru", "en"), p[3:])), "d": [[]]})
    elif l == "--": U[-1]["d"].append([])
    else: U[-1]["d"][-1].append(dict(zip(("uz", "tr", "ru", "en"), [v.strip() for v in l.split("|")])))
SU = json.load(open(os.path.join(K, "suhbat.json"), encoding="utf-8"))["mavzular"]; B2 = json.load(open(os.path.join(K, "b2.json"), encoding="utf-8")); T4 = ("uz", "tr", "ru", "en")
def qur(til):
    x = [0]; S = {}; G = []
    def xato(*a): x[0] += 1; print(til, *a)
    k = None
    for l in open(os.path.join(D, til + ".txt"), encoding="utf-8"):
        l = l.strip()
        if not l or l[0] == "#": continue
        m = re.match(r"=(g|[sb]?\d+)\s+(.*)", l)
        if not m: xato("FORMAT", l[:60]); continue
        if m[1] == "g": G.append([v.strip() for v in m[2].split("|")])
        else: S.setdefault(m[1], []).extend(bir(m[2]))
    def tek(a, en, joy, sav=True):
        b = re.search(BELGI[til], a)
        if b: xato(joy, "BELGI", b[0], a)
        if sav and a.rstrip().endswith(("?", "？", "؟")) != re.sub(r" \(.*\)$", "", en).endswith("?"): print(til, joy, "savol belgisi farqli:", a, "|", en)
    OQ = {}
    for k in S:
        for i, a in enumerate(S[k]):
            if "~" in a: a, r = a.split("~"); S[k][i] = a = a.strip(); OQ.setdefault(a, r.strip())
    J = {"til": til, "nom": dict(zip(T4, NOM[til])), "birliklar": [], "suhbatlar": [], "b2": [], "qoidalar": []}; hamma = set()
    for n, u in enumerate(U, 1):
        kerak = [g for d in u["d"] for g in d]; bor = S.get(str(n), [])
        if len(kerak) != len(bor):
            xato("birlik", n, "bor", len(bor), "kerak", len(kerak))
            for i in range(max(len(kerak), len(bor))): print("   ", i + 1, bor[i] if i < len(bor) else "-", "|", kerak[i]["en"] if i < len(kerak) else "-")
            continue
        i = 0; v = {"id": "%s_u%d" % (til, n), "cefr": u["cefr"], "ikon": u["ikon"], "nom": u["nom"], "darslar": []}
        for d in u["d"]:
            q = []
            for g in d:
                tek(bor[i], g["en"], "u%d.%d" % (n, i + 1)); i += 1; q.append(dict(almash(til, g), id="%s_%d_%d" % (til, n, i), matn=bor[i - 1]))
                hamma.add(bor[i - 1])
            v["darslar"].append(q)
        J["birliklar"].append(v)
    c = collections.Counter(g["matn"].lower() for v in J["birliklar"] for d in v["darslar"] for g in d)
    if [a for a in c if c[a] > 1]: print(til, "takror:", " ; ".join(a for a in c if c[a] > 1))
    for n, m in enumerate(SU, 1):
        q = m["qatorlar"] + m["matn"]; bor = S.get("s%d" % n, []); bosh = 2 if m["boshqa"] else 1
        if len(bor) != len(q) + bosh: xato("suhbat", n, "bor", len(bor), "kerak", len(q) + bosh); print("   ", "\n    ".join("%s | %s" % (a, b["en"]) for a, b in zip(bor[bosh:], q))); continue
        z = []
        for a, g in zip(bor[bosh:], q): tek(a, g["en"], "s%d" % n); hamma.add(a); z.append(dict({t: g[t] for t in T4}, id="%s_%s" % (til, g["id"]), matn=a, k=g.get("k", "M")))
        J["suhbatlar"].append({"id": "%s_s%d" % (til, n), "cefr": m["cefr"], "ikon": m["ikon"], "nom": dict({t: m["nom"][t] for t in T4}, **{til: bor[0]}), "boshqa": m["boshqa"] and {"jins": m["boshqa"]["jins"], "nom": bor[1]}, "qatorlar": z})
    for n, m in enumerate(B2, 1):
        q = [(b, g) for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma") for g in m[b]]; bor = S.get("b%d" % n, [])
        if len(bor) != len(q) + 1: xato("b2", n, "bor", len(bor), "kerak", len(q) + 1); print("   ", "\n    ".join("%s | %s" % (a, b["en"]) for a, (_, b) in zip(bor[1:], q))); continue
        v = {"id": "%s_b%d" % (til, n), "cefr": m["cefr"], "ikon": m["ikon"], "nom": dict({t: m["nom"][t] for t in T4}, **{til: bor[0]})}
        for a, (b, g) in zip(bor[1:], q):
            tek(a, g["en"], "b%d" % n); hamma.add(a); h = dict({t: g[t] for t in T4}, id="%s_%s" % (til, g["id"]), matn=a)
            for e in ("k", "javob"):
                if e in g: h[e] = g[e]
            v.setdefault(b, []).append(h)
        J["b2"].append(v)
    for g in G:
        if len(g) != 6 or not all(g): xato("QOIDA", g[:2]); continue
        ms = [v.strip() for v in g[5].split(";;")]
        for a in ms:
            if a not in hamma: xato("misol topilmadi", g[0], a)
        J["qoidalar"].append({"joy": g[0], "izoh": dict(zip(T4, g[1:5])), "misollar": ms})
    f = os.path.join(D, "okunish.json")
    if til in ("zh", "ja") and os.path.exists(f):  # pinyin / kana + romaji (okunish_yasa.py)
        o = json.load(open(f, encoding="utf-8"))[til]; o.update(json.load(open(os.path.join(D, "okunish_tuzat.json"), encoding="utf-8"))[til])
        def qosh(v):
            if isinstance(v, list): [qosh(a) for a in v]
            elif isinstance(v, dict):
                if isinstance(v.get("matn"), str):
                    r = o.get(v["matn"])
                    if r is None: xato("oʻqilishi yoʻq", v["matn"])
                    elif til == "zh": v["oq"] = r
                    else: v["kana"], v["oq"] = r
                [qosh(a) for a in v.values()]
        qosh([J["birliklar"], J["suhbatlar"], J["b2"]])
    if OQ:
        def qoy(v):
            if isinstance(v, list): [qoy(a) for a in v]
            elif isinstance(v, dict):
                if isinstance(v.get("matn"), str) and v["matn"] in OQ: v["oq"] = OQ[v["matn"]]
                [qoy(a) for a in v.values()]
        qoy([J["birliklar"], J["suhbatlar"], J["b2"]])
        for v in J["birliklar"]:
            for d in v["darslar"]:
                for g in d:
                    if "oq" not in g: xato("oʻqilishi yoʻq", g["matn"])
        for m in J["suhbatlar"]:
            for g in m["qatorlar"]:
                if "oq" not in g: xato("oʻqilishi yoʻq", g["matn"])
    if til == "hi":
        from hi_oq import oq as hoq
        def qoh(v):
            if isinstance(v, list): [qoh(a) for a in v]
            elif isinstance(v, dict):
                if isinstance(v.get("matn"), str): v["oq"] = hoq(v["matn"])
                [qoh(a) for a in v.values()]
        qoh([J["birliklar"], J["suhbatlar"], J["b2"]])
    y = yozuv(til, xato)
    if y: J["yozuv"] = y
    os.makedirs(os.path.join(K, til), exist_ok=True)
    json.dump(J, open(os.path.join(K, til, "toliq.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(til, "ibora", sum(len(d) for v in J["birliklar"] for d in v["darslar"]), "suhbat", len(J["suhbatlar"]), "b2", len(J["b2"]), "qoida", len(J["qoidalar"]), "muammo:", x[0]); return x[0]
if __name__ == "__main__": sys.exit(bool(sum(qur(t) for t in (sys.argv[1:] or [t for t in NOM if os.path.exists(os.path.join(D, t + ".txt"))]))))
