"""12 yangi ona tili uchun tarjima qilinadigan hamma matnlar -> manba.json [{n,b,en,ru,k:[kalitlar]}] (takrorsiz)"""
import json, os, re, subprocess, sys
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, ".."); W = os.path.join(K, "../../app/src/main/assets/web")
sys.path.insert(0, os.path.join(K, "yangi")); import contextlib, io
with contextlib.redirect_stdout(io.StringIO()): import qurish as q
J = lambda *p: json.load(open(os.path.join(K, *p), encoding="utf-8"))
js = "var window=globalThis;window.window=window;var fs=require('fs'),vm=require('vm');['tarjima.js','ui.js','hikoya.js'].forEach(f=>vm.runInThisContext(fs.readFileSync(process.argv[1]+'/'+f,'utf8')));console.log(JSON.stringify([window.TILBIL_TARJIMA.en,window.TILBIL_TARJIMA.ru,window.TILBIL_TARJIMA.kk,window.TILBIL_HIKOYA,window.TILBIL_LUG]))"
EN, RU, KK, HK, LUG = json.loads(subprocess.run(["node", "-e", js, W], capture_output=True, text=True, check=True).stdout)
A = []; yoq = []
def q_(b, k, en, ru): A.append((b, k, en, ru)) if en else yoq.append((b, k))
for f in ("ui_yangi.txt", "ui_ona.txt"):
    for l in open(os.path.join(K, f), encoding="utf-8"):
        if l.strip() and l[0] != "#": u = l.split(" | ")[0].strip(); q_("ui", "u:" + u, EN.get(u), RU.get(u))
X = J("ilova_matn.json")
for k, v in X["umumiy"].items(): q_("ui", "x:" + k, v["en"], v["ru"])
AK = J("ona", "arab_kalit.json")
for b, L in AK["boʻlim"].items():
    for u in L: q_("ar_" + b, "a:" + u, EN.get(u), RU.get(u))
for b in "de fr es it pt pl zh ja uz fa hi".split():
    T = J(b, "toliq.json")
    for i, r in enumerate(T["qoidalar"], 1): q_("qoida", "q:%s_q%d" % (b, i), r["izoh"]["en"], r["izoh"]["ru"])
    for v in T.get("yozuv", []):
        q_("yozuv", "q:" + v["id"], v["nom"]["en"], v["nom"]["ru"])
        if v["qoida"]: q_("yozuv", "q:" + v["id"] + "q", v["qoida"]["en"], v["qoida"]["ru"])
        for g in (g for d in v["darslar"] for g in d):
            if not g.get("harf"): q_("yozuv", "q:" + g["id"], g["en"], g["ru"])
            if g.get("izoh"): q_("yozuv", "q:" + g["id"] + "i", g["izoh"]["en"], g["izoh"]["ru"])
for h in HK:
    q_("hikoya", "h:%s" % h["id"], h["nom"]["en"], h["nom"]["ru"])
    for i, g in enumerate(h["gap"]): q_("hikoya", "h:%s_g%d" % (h["id"], i), g["t"]["en"], g["t"]["ru"])
    for i, g in enumerate(h["soz"]): q_("hksoz", "h:%s_s%d" % (h["id"], i), g["t"]["en"], g["t"]["ru"])
    for i, g in enumerate(h["sav"]):
        if g.get("t"): q_("hikoya", "h:%s_q%d" % (h["id"], i), g["t"]["en"], g["t"]["ru"])
for i, m in enumerate(LUG["m"]): q_("lugat", "l:%d" % i, m[3], m[2])
# umumiy darslarda bor matn -> avtomatik
UM = {}
for n, u in enumerate(q.U, 1):
    for i, g in enumerate((g for d in u["d"] for g in d), 1): UM.setdefault((g["en"].lower(), g["ru"].lower()), "%d_%d" % (n, i))
for m in q.SU:
    for g in m["qatorlar"] + m["matn"]: UM.setdefault((g["en"].lower(), g["ru"].lower()), g["id"])
for m in q.B2:
    for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma"):
        for g in m[b]: UM.setdefault((g["en"].lower(), g["ru"].lower()), g["id"])
M = {}; avto = {}
for b, k, en, ru in A:
    p = (en.lower(), (ru or "").lower())
    if p in UM: avto[k] = UM[p]; continue
    M.setdefault(p, {"b": b, "en": en, "ru": ru, "k": []})["k"].append(k)
L = list(M.values())
for u, i in AK["umumiy"].items(): avto["a:" + u] = i
if __name__ == "__main__":
    f = os.path.join(D, "manba.json")
    if os.path.exists(f) and "--yangila" not in sys.argv: sys.exit("manba.json bor (raqamlar oʻzgarmasin)")
    json.dump({"m": L, "avto": avto}, open(f, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    from collections import Counter, OrderedDict
    C = OrderedDict()
    for a in L: c = C.setdefault(a["b"], [0, 0]); c[0] += 1; c[1] += len(a["en"])
    print(len(A), "→", len(L), "avto", len(avto), "inglizchasi yoʻq", len(yoq), yoq[:5]); print(dict(C)); print("jami belgi", sum(c[1] for c in C.values()))
