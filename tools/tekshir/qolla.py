"""tuzatish.txt (til|id|yangi) ni manbalarga qoʻllaydi. id: k-umumiy dars idsi yoki m:<raqam> (manba.json qatori)."""
import json, glob, os, subprocess
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "kurs"); O = json.load(open("/tmp/matnlar.json", encoding="utf-8"))
F = [f for p in ("ona2/*.txt", "ona/*.txt", "ona/*.json", "*/toliq.json", "*/*.json", "../eng/*.json", "../*/*.json") for f in glob.glob(os.path.join(K, p))]
F = sorted({os.path.realpath(f) for f in F if "tekshir" not in os.path.realpath(f) and "manba" not in f and "umumiy" not in f and os.path.getsize(f) < 5e6})
T = {f: open(f, encoding="utf-8").read() for f in F}; ASL = dict(T); MQ = {}
for q in open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "tuzatish.txt"), encoding="utf-8"):
    q = q.rstrip("\n")
    if not q or q[0] == "#": continue
    t, i, yangi = q.split("|", 2); k = i if i.startswith("m:") else "k:" + i
    eski = next((x[4] for x in O[t] if x[0] == k), None)
    if eski is None: print("YOQ", q); continue
    if eski == yangi: continue
    if i.startswith("m:"): MQ.setdefault(t, []).append((int(i[2:]), eski, yangi)); continue
    if t == "uz":   # oʻzbekcha asl matn hamma faylda takrorlangan
        s = sum(T[f].count(eski) for f in F)
        for f in F: T[f] = T[f].replace(eski, yangi)
    else:
        f = os.path.realpath(os.path.join(K, t, "toliq.json" if t != "ko" else "umumiy.json")); d = json.loads(T[f]); s = 0
        def yur(o):
            global s
            if isinstance(o, dict):
                if o.get("id") == t + "_" + i and o.get("matn") == eski: o["matn"] = yangi; s += 1
                for v in o.values(): yur(v)
            elif isinstance(o, list): [yur(v) for v in o]
        if t == "ko":
            if d.get(i, {}).get("matn") == eski: d[i]["matn"] = yangi; s = 1
        else: yur(d)
        T[f] = json.dumps(d, ensure_ascii=False, indent=1 if "\n " in T[f][:200] else None, separators=(",", ":") if '":"' in T[f][:3000] and '": "' not in T[f][:3000] else None) + ("\n" if T[f].endswith("\n") else "")
    print(s, t, i, yangi[:50])
for f in F:
    if T[f] != ASL[f]: open(f, "w", encoding="utf-8").write(T[f]); print("yozildi", os.path.relpath(f, K))
print("m qatorlar:", {t: len(v) for t, v in MQ.items()})
