"""ui_yangi.txt, ui_ona.txt -> web/ui.js (interfeys yozuvlari: kk, ky, tg va hamma kurslar uchun yangi matnlar)"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(D, "../../app/src/main/assets/web")
T = {t: {} for t in ("ru", "tr", "en", "kk", "ky", "tg")}; bor = open(os.path.join(W, "tarjima.js"), encoding="utf-8").read(); src = open(os.path.join(W, "app.js"), encoding="utf-8").read()
for f, til in (("ui_yangi.txt", ["ru", "tr", "en", "kk", "ky", "tg"]), ("ui_ona.txt", ["kk", "ky", "tg"])):
    for l in open(os.path.join(D, f), encoding="utf-8"):
        l = l.strip("\n")
        if not l.strip() or l[0] == "#": continue
        p = [a.strip() for a in l.split(" | ")]
        assert len(p) == len(til) + 1 and all(p), (f, l[:80])
        if p[0] not in src: print("app.js da yoʻq:", p[0][:60])
        for t, v in zip(til, p[1:]):
            T[t][p[0]] = v
            if t in ("kk", "ky", "tg") and re.search("[a-zA-Zʻ]", re.sub(r"\{n\}|XP|CEFR|TilBil|[AB]\d", "", v)): print("harf", t, v)
import runpy; _n = runpy.run_path(os.path.join(D, "ona2", "nomlar.py")); T["en"].update(zip(_n["UI3"], _n["UI3T"]["en"]))   # inglizchasi tushib qolgan 3 yozuv
open(os.path.join(W, "ui.js"), "w", encoding="utf-8").write("/* tools/kurs/ui_yasa.py */\n(function () { var T = window.TILBIL_TARJIMA = window.TILBIL_TARJIMA || {}, X = %s; for (var l in X) { T[l] = T[l] || {}; for (var k in X[l]) T[l][k] = X[l][k]; } })();\n" % json.dumps(T, ensure_ascii=False, separators=(",", ":")))
print({t: len(v) for t, v in T.items()})
