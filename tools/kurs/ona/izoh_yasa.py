"""kk/ky/tg: qoida izohlari (izoh_<til>.txt) va yozuv darslari (yozuv_izoh.txt) -> izoh.json"""
import json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, ".."); sys.path.insert(0, os.path.join(K, "yangi")); import qurish as q
O = {t: {} for t in ("kk", "ky", "tg")}; x = 0
for t in O:
    b = None
    for l in open(os.path.join(D, "izoh_%s.txt" % t), encoding="utf-8"):
        l = l.strip()
        if l.startswith("## "): b = l[3:]; n = 0
        elif l: n += 1; O[t]["%s_q%d" % (b, n)] = l
    for b in "de fr es it pt pl zh ja uz fa hi".split():
        n = len([k for k in O[t] if k.startswith(b + "_q")]); m = len(json.load(open(os.path.join(K, b, "toliq.json"), encoding="utf-8"))["qoidalar"])
        if n != m: x += 1; print(t, b, n, m)
L = [[v.strip() for v in l.split(" | ")] for l in open(os.path.join(D, "yozuv_izoh.txt"), encoding="utf-8") if l.strip() and l[0] != "#"]
for r in L:
    if len(r) != 4: x += 1; print("FORMAT", r)
aniq = {r[0]: r for r in L}; ishl = set(); S = {t: json.load(open(os.path.join(D, t + ".json"), encoding="utf-8")) for t in O}; ru = {}
for n, u in enumerate(q.U, 1):
    for i, g in enumerate((g for d in u["d"] for g in d), 1): ru.setdefault(g["ru"], "%d_%d" % (n, i))
def top(m):
    if m in aniq: return aniq[m]
    c = [r for r in L if m.startswith(r[0])]
    if len(m) > 3 and c: return max(c, key=lambda r: len(r[0]))
for b in "zh ja uz fa hi".split():
    for v in json.load(open(os.path.join(K, b, "toliq.json"), encoding="utf-8"))["yozuv"]:
        A = [(v["id"], v["nom"]["ru"])] + ([(v["id"] + "q", v["qoida"]["ru"])] if v["qoida"] else [])
        for g in (g for d in v["darslar"] for g in d): A += ([] if g.get("harf") else [(g["id"], g["ru"])]) + ([(g["id"] + "i", g["izoh"]["ru"])] if g.get("izoh") else [])
        for i, m in A:
            r = None if m in ru and m not in aniq else top(m)
            if r: ishl.add(r[0]); [O[t].__setitem__(i, r[j]) for j, t in enumerate(O, 1)]
            elif m in ru: [O[t].__setitem__(i, S[t][ru[m]]) for t in O]
            else: x += 1; print("YOʻQ", b, i, m)
print("ishlatilmagan", [r[0] for r in L if r[0] not in ishl]); json.dump(O, open(os.path.join(D, "izoh.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); print({t: len(O[t]) for t in O}, "muammo:", x)
