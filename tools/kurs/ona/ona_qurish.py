"""Qoʻshimcha ona tillari: <til>.txt -> <til>.json  {id: tarjima}. Umumiy darslarga (umumiy.txt, suhbat.json, b2.json) toʻgʻri keladi"""
import collections, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../yangi"))
import qurish as q
HARF = {"kk": "а-яёәіңғүұқөһ", "ky": "а-яёңөү", "tg": "а-яёӣӯғқҳҷ"}
def qur(til):
    S = {}; x = 0
    for l in open(os.path.join(D, til + ".txt"), encoding="utf-8"):
        m = re.match(r"=(nom|[sb]?\d+)\s+(.*)", l.strip())
        if m: S[m[1]] = [v.strip() for v in m[2].split(" / ")]
        elif l.strip() and l[0] != "#": x += 1; print("FORMAT", l[:50])
    T = {}
    def qoy(joy, bor, kerak):
        nonlocal x
        if len(bor) != len(kerak): x += 1; print(til, joy, "bor", len(bor), "kerak", len(kerak)); [print("   ", a, "|", e) for a, (_, e) in zip(bor, kerak)]; return
        for a, (i, en) in zip(bor, kerak):
            T[i] = a
            if re.search("[^%s\\s.,!?;:()0-9—–-]" % HARF[til], a.lower()): x += 1; print(til, joy, "BELGI", a)
            if en and a.endswith("?") != re.sub(r" \(.*\)$", "", en).endswith("?"): print(til, joy, "savol:", a, "|", en)
    qoy("nom", S["nom"], [("u%d" % n, "") for n in range(1, 29)])
    for n, u in enumerate(q.U, 1): qoy("u%d" % n, S.get(str(n), []), [("%d_%d" % (n, i), g["en"]) for i, g in enumerate((g for d in u["d"] for g in d), 1)])
    for n, m in enumerate(q.SU, 1): qoy("s%d" % n, S.get("s%d" % n, []), [("s%d" % n, "")] + ([("s%d_x" % n, "")] if m["boshqa"] else []) + [(g["id"], g["en"]) for g in m["qatorlar"] + m["matn"]])
    for n, m in enumerate(q.B2, 1): qoy("b%d" % n, S.get("b%d" % n, []), [("b%d" % n, "")] + [(g["id"], g["en"]) for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma") for g in m[b]])
    c = collections.Counter(T["%d_%d" % (n, i)].lower() for n, u in enumerate(q.U, 1) for i in range(1, 1 + sum(map(len, u["d"]))) if "%d_%d" % (n, i) in T)
    print(til, "takror:", [a for a in c if c[a] > 1])
    json.dump(T, open(os.path.join(D, til + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); print(til, len(T), "muammo:", x)
for t in sys.argv[1:] or ["kk", "ky", "tg"]: qur(t)
