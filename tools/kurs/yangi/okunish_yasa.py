"""zh -> pinyin, ja -> kana + romaji. GitHub Actionsʼda ishlaydi: pip install pypinyin jieba fugashi unidic-lite"""
import json, os, re
from pypinyin import pinyin, Style
import jieba, fugashi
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
ISM = {"阿齐兹": "Āqízī", "玛迪娜": "Mǎdínà", "扎丽娜": "Zhālìnà", "萨尔多尔": "Sà'ěrduō'ěr", "贾苏尔": "Jiǎsū'ěr", "阿里": "Ālǐ", "艾谢": "Àixiè", "安集延": "Ānjíyán", "塔什干": "Tǎshígān", "撒马尔罕": "Sāmǎ'ěrhǎn", "雷吉斯坦": "Léijísītǎn",
       "乌兹别克斯坦": "Wūzībiékèsītǎn", "乌兹别克": "Wūzībiékè", "伊斯坦布尔": "Yīsītǎnbù'ěr", "土耳其": "Tǔ'ěrqí", "中国": "Zhōngguó", "中文": "Zhōngwén", "长城": "Chángchéng", "吉萨": "Jísà", "古希腊": "Gǔ Xīlà", "俄语": "Éyǔ", "英语": "Yīngyǔ"}
QOL = {}  # soʻz -> pinyin (qoʻlda tuzatish)
for w in list(ISM): jieba.add_word(w, 10**7)
TB = {"，": ", ", "。": ". ", "？": "? ", "！": "! ", "、": ", ", "；": "; ", "：": ": ", "……": "... ", "…": ".", "（": " (", "）": ") "}
def zh(s):
    o = []
    for w in jieba.cut(s, HMM=False):
        if w in ISM or w in QOL: o.append(ISM.get(w) or QOL[w])
        elif re.search("[一-鿿]", w):
            p = [x[0] for x in pinyin(w, style=Style.TONE, v_to_u=True)]
            if len(p) == len(w): p = ["yī" if c == "一" else "bù" if c == "不" else x for c, x in zip(w, p)]
            o.append("".join(("'" if i and re.match("[aāáǎàoōóǒòeēéěè]", x) else "") + x for i, x in enumerate(p)))
        else: o.append(TB.get(w, w))
    t = re.sub(r"\s+([,.?!;:)])", r"\1", " ".join(o)); t = re.sub(r"\s+", " ", t).strip(); t = re.sub(r"\. \. \.", "...", t)
    return re.sub(r"(^|[.?!] )(\w)", lambda m: m[1] + m[2].upper(), t) if re.search("[。？！]", s) else t
TG = fugashi.Tagger()
def hira(s): return "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
TOK = {"私": "わたし", "明日": "あした", "一日": "いちにち", "君": "きみ", "二十歳": "はたち", "昨日": "きのう", "今日": "きょう", "家": "いえ", "日本": "にほん"}
SOAT = {"四": "よ", "七": "しち", "九": "く"}
RO = {}
for q, l in {"a": "あかさたなはまやらわがざだばぱ", "i": "いきしちにひみ_り_ぎじぢびぴ", "u": "うくすつぬふむゆる_ぐずづぶぷ", "e": "えけせてねへめ_れ_げぜでべぺ", "o": "おこそとのほもよろをごぞどぼぽ"}.items():
    for u, c in zip(["", "k", "s", "t", "n", "h", "m", "y", "r", "w", "g", "z", "d", "b", "p"], l): RO[c] = u + q
RO.update({"し": "shi", "ち": "chi", "つ": "tsu", "ふ": "fu", "じ": "ji", "ぢ": "ji", "づ": "zu", "を": "o", "ん": "n", "ゔ": "vu"})
def romaji(k):
    k = hira(k); o = ""; i = 0
    while i < len(k):
        c, d = k[i], k[i+1:i+2]
        if c == "っ": o += "\x01"; i += 1; continue
        if d and d in "ゃゅょ" and c in RO:
            b = RO[c]; v = {"ゃ": "a", "ゅ": "u", "ょ": "o"}[d]; r = (b[:-1] + v) if b in ("shi", "chi", "ji") else b[:-1] + "y" + v; i += 2
        elif d and d in "ぁぃぅぇぉ" and c in RO:
            b = RO[c]; v = {"ぁ": "a", "ぃ": "i", "ぅ": "u", "ぇ": "e", "ぉ": "o"}[d]; r = {"う": "w"}.get(c, b[:-1]) + v; r = {"tei": "ti", "dei": "di"}.get(r, r); i += 2
        elif c == "ー": r = re.search("[aiueo]", o[::-1]); r = r[0] if r else ""; i += 1
        else: r = RO.get(c, {"、": ",", "。": ".", "？": "?", "！": "!", "（": "(", "）": ")", "ぁ": "a"}.get(c, c)); i += 1
        if o.endswith("\x01"): o = o[:-1] + ("t" if r.startswith("ch") else r[:1])
        o += r
    return o.replace("\x01", "")
def ja(s):
    T = list(TG(s)); kn = []; ro = []
    for i, w in enumerate(T):
        f = w.feature; k = getattr(f, "kana", None); sf = w.surface; nx = T[i+1].surface if i + 1 < len(T) else ""
        kj = re.search("[一-鿿々]", sf)
        if sf in SOAT and nx in ("時",): h = SOAT[sf]
        elif sf in TOK: h = TOK[sf]
        elif kj and k and k != "*": h = hira(k)
        else: h = sf
        kn.append(h); r = romaji(h)
        if f.pos1 == "助詞" and sf in ("は", "へ"): r = {"は": "wa", "へ": "e"}[sf]
        if sf in ("こんにちは", "こんばんは"): r = r[:-2] + "wa"
        bir = re.match("[、。？！）]", sf) or f.pos1 in ("助動詞", "接尾辞") and sf not in ("です", "でしょう", "だ") or f.pos1 == "助詞" and (f.pos2 == "接続助詞" and sf in ("て", "で", "ば", "ながら", "たり")) or f.pos1 == "動詞" and f.pos2 == "非自立可能" and i and T[i-1].feature.pos1 == "動詞" and sf in ("ます",)
        yop = ro and ro[-1] == "("
        if ro and (bir or yop or T[i-1].surface == "お" or T[i-1].feature.pos1 == "接頭辞"): ro[-1] += r
        else: ro.append(r)
    t = " ".join(ro).replace("( ", "("); t = re.sub(r"\s+", " ", t)
    return ["".join(kn), re.sub(r"(^|[.?!] )(\w)", lambda m: m[1] + m[2].upper(), t) if re.search("[。？！]", s) else t]
Z = {s: zh(s) for s in hamma("zh")}; J = {s: ja(s) for s in hamma("ja")}
json.dump({"zh": Z, "ja": J}, open(os.path.join(D, "okunish.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
# tekshirish uchun: koʻp oʻqiladigan ieroglifli soʻzlar va yaponcha tokenlar
c = {}
for s in Z:
    for w in jieba.cut(s, HMM=False):
        if re.search("[长还都重觉为行乐教便好空只着发干数倒得地了当中相处转调差场答应分假间将角结尽量没曲少舒似弹挑系兴血应与载种正传血朝背几会更看强藏]", w): c.setdefault(w + "=" + (ISM.get(w) or "".join(x[0] for x in pinyin(w, style=Style.TONE, v_to_u=True))), s)
v = {}
for s in J:
    for i, w in enumerate(TG(s)):
        if re.search("[一-鿿々]", w.surface): v.setdefault(w.surface + "=" + hira(getattr(w.feature, "kana", None) or "?"), 0)
n = {}
for s in J:
    for m in re.finditer("[一二三四五六七八九十百千何]+[^、。？！ぁ-んァ-ヶ]?[^、。？！]?", s): n.setdefault(m[0], J[s][0])
open(os.path.join(D, "tekshir.txt"), "w").write(" ".join(c) + "\n\n" + " ".join(sorted(v)) + "\n\n" + "\n".join(a + " | " + b for a, b in n.items()))
