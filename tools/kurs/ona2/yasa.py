"""12 yangi ona tili: umumiy darslar matni (toliq.json dan) + ona2/<til>.json -> ilova fayllari"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, ".."); W = os.path.join(K, "../../app/src/main/assets/web")
import importlib.util
_s = importlib.util.spec_from_file_location("ona2_nomlar", os.path.join(D, "nomlar.py")); N = importlib.util.module_from_spec(_s); _s.loader.exec_module(N)
J = lambda *p: json.load(open(os.path.join(K, *p), encoding="utf-8"))
MANBA = json.load(open(os.path.join(D, "manba.json"), encoding="utf-8")); TARTIB = "es pt it fr de pl hi ko ja zh fa ar".split()
def toliqmi(t):
    f = os.path.join(D, t + ".json")
    if not os.path.exists(f): return False
    T = json.load(open(f, encoding="utf-8"))
    for r in MANBA["m"]:
        if t == "ar" and not any(k[:2] in ("q:", "u:", "x:") for k in r["k"]) and (r["b"].startswith("ar_") or r["b"] in ("hikoya", "hksoz", "lugat")): continue
        for k in r["k"]:
            if k not in T and not k.startswith("q:%s_" % t): return False
    return t != "ar" or os.path.exists(os.path.join(D, "ar_umumiy.json"))
YANGI = [t for t in TARTIB if toliqmi(t)]
TJ = {t: json.load(open(os.path.join(D, t + ".json"), encoding="utf-8")) for t in YANGI}
qavs = lambda s: re.sub(r"\s+", " ", s).strip()
def umumiy(t, q):
    """u1..u28, 1_1.., s1.., s1_x, suhbat va B2 qatorlari"""
    if t == "ar": S = J("ona2", "ar_umumiy.json")
    else:
        S = {}
        if t == "ko":
            S.update({k: v["matn"] for k, v in J("ko", "umumiy.json").items()})
            for n, m in enumerate(q.SU, 1):
                S["s%d" % n] = m["nom"]["ko"]
                if m["boshqa"]: S["s%d_x" % n] = m["boshqa"]["nom"]["ko"]
                for g in m["qatorlar"] + m["matn"]: S[g["id"]] = g["ko"]
            for n, m in enumerate(q.B2, 1):
                S["b%d" % n] = m["nom"]["ko"]
                for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma"):
                    for g in m[b]: S[g["id"]] = g["ko"]
        else:
            T = J(t, "toliq.json")
            for n, u in enumerate(T["birliklar"], 1):
                for i, g in enumerate((g for d in u["darslar"] for g in d), 1): S["%d_%d" % (n, i)] = g["matn"]
            for n, (m, bk) in enumerate(zip(T["suhbatlar"], q.SU), 1):
                S["s%d" % n] = m["nom"][t]
                if bk["boshqa"]: S["s%d_x" % n] = m["boshqa"]["nom"]
                A = [g for g in m["qatorlar"] if g["k"] != "M"]; M = [g for g in m["qatorlar"] if g["k"] == "M"]
                assert len(A) == len(bk["qatorlar"]) and len(M) == len(bk["matn"]), (t, n)
                for g, b in list(zip(A, bk["qatorlar"])) + list(zip(M, bk["matn"])): S[b["id"]] = g["matn"]
            for n, (m, bk) in enumerate(zip(T["b2"], q.B2), 1):
                S["b%d" % n] = m["nom"][t]
                for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma"):
                    assert len(m[b]) == len(bk[b]), (t, n, b)
                    for g, x in zip(m[b], bk[b]): S[x["id"]] = g["matn"]
    for n, a in enumerate(N.BOLIM[t], 1): S["u%d" % n] = a
    S = {k: qavs(v) for k, v in S.items()}
    return S
def umumiy_yozuv(t): return {k[2:]: v for k, v in TJ[t].items() if k.startswith("x:")}
def qoida(t): return {k[2:]: v for k, v in TJ[t].items() if k.startswith("q:")}
def avto_qosh(S):
    """manba dagi «avto» kalitlar: umumiy darslarda bor matnlar"""
    for t in YANGI:
        for k, i in MANBA["avto"].items(): TJ[t].setdefault(k, S[t].get(i))
def hikoya_maketi():
    import subprocess
    js = "var window=globalThis;require('vm').runInThisContext(require('fs').readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify([window.TILBIL_HIKOYA,window.TILBIL_LUG.m.length]))"
    return json.loads(subprocess.run(["node", "-e", js, os.path.join(W, "hikoya.js")], capture_output=True, text=True, check=True).stdout)
def yoz_web(S):
    avto_qosh(S); dumps = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    os.makedirs(os.path.join(W, "kurs/ui"), exist_ok=True); os.makedirs(os.path.join(W, "kurs/ar"), exist_ok=True)
    HK, ln = hikoya_maketi(); yoq = {}
    for t in YANGI:
        T = TJ[t]; ui = {k[2:]: v for k, v in T.items() if k.startswith("u:")}; ui.update(zip(N.UI3, N.UI3T[t]))
        open(os.path.join(W, "kurs/ui", t + ".js"), "w", encoding="utf-8").write("(window.TILBIL_TARJIMA=window.TILBIL_TARJIMA||{}).%s=%s;\n" % (t, dumps(ui)))
        if t == "ar": continue
        a = {k[2:]: v for k, v in T.items() if k.startswith("a:")}; bosh = [k for k, v in a.items() if not v]; assert not bosh, (t, bosh[:3])
        g = lambda k: T.get(k) or yoq.setdefault(t, []).append(k)
        h = {x["id"]: [g("h:%s" % x["id"]), [g("h:%s_g%d" % (x["id"], i)) for i in range(len(x["gap"]))], [g("h:%s_s%d" % (x["id"], i)) for i in range(len(x["soz"]))], [g("h:%s_q%d" % (x["id"], i)) if v.get("t") else 0 for i, v in enumerate(x["sav"])]] for x in HK}
        l = [g("l:%d" % i) for i in range(ln)]
        open(os.path.join(W, "kurs/ar", t + ".js"), "w", encoding="utf-8").write(
            "(function(){var T=(window.TILBIL_TARJIMA=window.TILBIL_TARJIMA||{}),t=%s,X=%s,H=%s;T[t]=T[t]||{};for(var k in X)T[t][k]=X[k];window.TILBIL_LUGT={t:t,m:%s};\n(window.TILBIL_HIKOYA||[]).forEach(function(h){var x=H[h.id];if(!x)return;h.nom[t]=x[0];h.gap.forEach(function(g,i){g.t[t]=x[1][i]});h.soz.forEach(function(g,i){g.t[t]=x[2][i]});h.sav.forEach(function(g,i){if(g.t)g.t[t]=x[3][i]})})})();\n" % (dumps(t), dumps(a), dumps(h), dumps(l)))
    open(os.path.join(W, "kurs/nomlar.js"), "w", encoding="utf-8").write("/* tools/kurs/ona2/yasa.py: qoʻshimcha ona tillari */\nwindow.TILBIL_ONA2=%s;\n" % dumps({t: {"ona": N.ONA[t], "kurs": N.KURS[t], "tart": N.TART[t]} for t in YANGI}))
    print("yangi ona tillari:", YANGI, "yetishmaydi:", {t: v[:5] for t, v in yoq.items()})
