"""zh -> pinyin, ja -> kana + romaji. GitHub Actionsʼda ishlaydi: pip install pypinyin jieba fugashi unidic-lite cutlet"""
import json, os, re
from pypinyin import pinyin, Style
import jieba, cutlet, fugashi
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, "..")
def hamma(t):
    r = []
    def yur(v):
        if isinstance(v, dict):
            if "matn" in v and isinstance(v["matn"], str): r.append(v["matn"])
            for a in v.values(): yur(a)
        elif isinstance(v, list): [yur(a) for a in v]
    j = json.load(open(os.path.join(K, t, "toliq.json"), encoding="utf-8")); yur(j)
    r += [s["nom"][t] for s in j["suhbatlar"] + j["b2"]] + [s["boshqa"]["nom"] for s in j["suhbatlar"] if s["boshqa"]]
    return list(dict.fromkeys(r))
TB = {"，": ", ", "。": ". ", "？": "? ", "！": "! ", "、": ", ", "；": "; ", "：": ": ", "……": "... ", "（": " (", "）": ") "}
def zh(s):
    o = []
    for w in jieba.cut(s):
        if re.search("[一-鿿]", w): o.append("".join(x[0] for x in pinyin(w, style=Style.TONE, v_to_u=True)))
        else: o.append(TB.get(w, w))
    t = re.sub(r"\s+([,.?!;:)])", r"\1", " ".join(o)); t = re.sub(r"\s+", " ", t).strip(); return re.sub(r"(^|[.?!] )([a-zà-ǿ])", lambda m: m[1] + m[2].upper(), t) if re.search("[。？！]$", s) else t
KAT = cutlet.Cutlet(); KAT.use_foreign_spelling = False; TG = fugashi.Tagger()
def hira(s): return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
def kana(s):
    o = ""
    for w in TG(s):
        k = getattr(w.feature, "kana", None)
        o += hira(k) if k and k != "*" and re.search("[一-鿿々]", w.surface) else w.surface
    return o
json.dump({"zh": {s: zh(s) for s in hamma("zh")}, "ja": {s: [kana(s), KAT.romaji(s)] for s in hamma("ja")}}, open(os.path.join(D, "okunish.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
