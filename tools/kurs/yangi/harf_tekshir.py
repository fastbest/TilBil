"""Yozuv darslaridagi oʻqilishlarni pypinyin va UniDic bilan solishtiradi (Actions)"""
import json, os, unicodedata
from pypinyin import pinyin, Style
import fugashi
D = os.path.dirname(os.path.abspath(__file__)); o = []
T = fugashi.Tagger(); h = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
n = 0
for t in ("zh", "ja"):
    for u in json.load(open(os.path.join(D, "..", t, "toliq.json"), encoding="utf-8"))["yozuv"]:
        for g in (g for d in u["darslar"] for g in d):
            if g.get("harf"): continue
            n += 1
            if t == "zh":
                a = "".join(x[0] for x in pinyin(g["matn"], style=Style.TONE)); b = g["oq"].lower().replace("'", "").replace(" ", "")
            else:
                a = "".join(h(w.feature.kana or w.surface) for w in T(g["matn"])); b = h(g["kana"]).replace(" ", "")
            if unicodedata.normalize("NFC", a) != unicodedata.normalize("NFC", b): o.append("%s %s: lugʻat %s | bizda %s" % (t, g["matn"], a, b))
open(os.path.join(D, "tekshir.txt"), "w", encoding="utf-8").write("%d soʻz, farq %d\n" % (n, len(o)) + "\n".join(o))
