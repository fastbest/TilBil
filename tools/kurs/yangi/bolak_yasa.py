"""Xitoy va yapon gaplarini soʻzlarga boʻlish (Actions): bolak.json {matn: [soʻzlar]}"""
import json, os, re
import jieba, fugashi
D = os.path.dirname(os.path.abspath(__file__)); T = fugashi.Tagger(); O = {"zh": {}, "ja": {}}
TIN = re.compile(r"[。、！？，．,.!?…「」“”：；:;（）()\s]+")
def ja(s):
    r = []
    for w in T(s):
        f = w.feature; p, p2 = f.pos1, f.pos2
        if TIN.fullmatch(w.surface): r.append(""); continue
        if r and r[-1] and (p in ("助動詞", "接尾辞") or (p == "助詞" and p2 == "接続助詞") or (p == "助詞" and p2 == "終助詞") or p2 == "非自立可能" and r[-1][-1] in "てで"): r[-1] += w.surface
        elif len(r) and r[-1] and p == "名詞" and p2 == "数詞" and re.search("[0-9一二三四五六七八九十百千万]$", r[-1]): r[-1] += w.surface
        elif r and r[-1] in ("お", "ご"): r[-1] += w.surface
        else: r.append(w.surface)
    return [a for a in r if a]
def zh(s): return [w for w in jieba.lcut(s) if not TIN.fullmatch(w)]
for t, f in (("zh", zh), ("ja", ja)):
    def yur(v):
        if isinstance(v, list): [yur(a) for a in v]
        elif isinstance(v, dict):
            m = v.get("matn")
            if isinstance(m, str):
                b = f(re.sub(r"[(（].*?[)）]", "", m))
                if len(b) > 1: O[t][m] = b
            [yur(a) for a in v.values() if not isinstance(a, str)]
    j = json.load(open(os.path.join(D, "..", t, "toliq.json"), encoding="utf-8")); yur([j["birliklar"], j["suhbatlar"], j["b2"]])
json.dump(O, open(os.path.join(D, "bolak.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0, sort_keys=True)
