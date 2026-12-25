"""Hamma 19 til matnini tekshiruv uchun yigʻadi: matnlar.json = {til: [[id, tur, en, ru, matn], ...]} (takrorlar bilan)"""
import contextlib, io, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, "..", "kurs"); W = os.path.join(K, "../../app/src/main/assets/web")
sys.path[:0] = [os.path.join(K, "ona2")]
with contextlib.redirect_stdout(io.StringIO()):
    g = {"__file__": os.path.join(K, "ilova.py"), "__name__": "x"}; exec(open(g["__file__"], encoding="utf-8").read(), g)
UM, QOSH = g["UM"], g["QOSH"]; M = json.load(open(os.path.join(K, "ona2/manba.json"), encoding="utf-8"))["m"]
O = {t: [] for t in UM}
for t in UM:
    for i, m in UM[t].items():
        if re.match(r"(\d+_\d+|u\d+(_m?\d+)?|s\d+(_x)?|b\d.*)$", i): O[t].append(["k:" + i, "umumiy", UM["en"].get(i) or "", UM["ru"].get(i) or "", m or ""])
A = {t: json.load(open(os.path.join(K, "ona2", t + ".json"), encoding="utf-8")) for t in g["YANGI"]}
for t in ("kk", "ky", "tg"):
    s = open(os.path.join(W, "kurs/ar", t + ".js"), encoding="utf-8").read(); x = json.JSONDecoder().raw_decode(s[s.index("X=") + 2:])[0]
    A[t] = {"a:" + k: v for k, v in x.items()}; A[t].update({"q:" + k: v for k, v in QOSH[t].items()})
for t in A:
    for n, r in enumerate(M):
        for k in r["k"]:
            if A[t].get(k): O[t].append(["m:%d" % n, r["b"], r["en"], r["ru"], A[t][k]]); break
json.dump(O, open("/tmp/matnlar.json", "w", encoding="utf-8"), ensure_ascii=False)
print({t: len(v) for t, v in O.items()}, sum(map(len, O.values())), sum(len(x[4]) for v in O.values() for x in v))
