"""Arab kursi kk/ky/tg: arab1..5.txt + arab_kalit.json (oʻzbekcha kalitlar, asl tartibda) -> web/kurs/ar/<til>.js"""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(D, "../../../app/src/main/assets/web/kurs/ar"); os.makedirs(W, exist_ok=True)
K = json.load(open(os.path.join(D, "arab_kalit.json"), encoding="utf-8")); T = {t: {} for t in ("kk", "ky", "tg")}
S = {t: json.load(open(os.path.join(D, t + ".json"), encoding="utf-8")) for t in T}
for uz, i in K["umumiy"].items():
    for t in T: T[t][uz] = S[t][i]
sb = {}; b = None
for f in range(1, 6):
    for l in open(os.path.join(D, "arab%d.txt" % f), encoding="utf-8"):
        l = l.rstrip("\n")
        if l.startswith("## "): b = l[3:]; sb.setdefault(b, []); continue
        if not l or l[0] == "#": continue
        r = [x.strip() for x in l.split(" | ")]
        if f < 3: uz, r = r[0], r[1:]
        else: uz = K["boʻlim"][b][len(sb[b])]; sb[b].append(1)
        assert len(r) == 3 and all(r), l[:90]
        for t, v in zip(T, r): T[t][uz] = v
for b in sb: assert len(sb[b]) == len(K["boʻlim"][b]), b
for t in T:
    open(os.path.join(W, t + ".js"), "w", encoding="utf-8").write("(function(){var T=window.TILBIL_TARJIMA=window.TILBIL_TARJIMA||{},X=%s;T.%s=T.%s||{};for(var k in X)T.%s[k]=X[k]})();\n" % (json.dumps(T[t], ensure_ascii=False, separators=(",", ":")), t, t, t))
print({t: len(T[t]) for t in T}, "yoʻq (ruscha qoladi):", [k for b in K["boʻlim"] for k in K["boʻlim"][b] if k not in T["kk"]][:80].__len__())
