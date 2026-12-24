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
QOL = {"得": "de", "我得走了": "wǒ děi zǒu le", "说得对": "shuō de duì", "用得上": "yòng de shàng", "多长时间": "duō cháng shíjiān", "长": "cháng", "一会儿": "yīhuìr", "白白地": "báibái de", "地": "de",
       "教会": "jiāohuì", "种下": "zhòngxià", "空着手": "kōngzhe shǒu", "觉": "jiào", "有空桌": "yǒu kòng zhuō", "上过当": "shàngguo dàng", "上过一次当": "shàngguo yī cì dàng", "的话": "de huà", "谢谢": "xièxie", "妈妈": "māma", "爸爸": "bàba",
       "哥哥": "gēge", "姐姐": "jiějie", "弟弟": "dìdi", "妹妹": "mèimei", "爷爷": "yéye", "奶奶": "nǎinai", "看看": "kànkan", "早上好": "zǎoshang hǎo", "晚上好": "wǎnshang hǎo", "晚上": "wǎnshang", "早上": "zǎoshang", "朋友": "péngyou", "喜欢": "xǐhuan",
       "什么": "shénme", "知道": "zhīdào", "时候": "shíhou", "衣服": "yīfu", "漂亮": "piàoliang", "舒服": "shūfu", "名字": "míngzi", "先生": "xiānsheng", "消息": "xiāoxi", "便宜": "piányi", "请等一下": "qǐng děng yīxià", "对不起": "duìbuqǐ", "不客气": "bú kèqi", "没关系": "méi guānxi"}
for w in list(ISM) + [q for q in QOL if len(q) > 1]: jieba.add_word(w, 10**7)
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
TOK = {"私": "わたし", "明日": "あした", "一日": "いちにち", "君": "きみ", "二十歳": "はたち", "昨日": "きのう", "今日": "きょう", "日本": "にほん", "行っ": "いっ", "来る": "くる", "言う": "いう", "辛い": "からい", "辛く": "からく", "市場": "いちば"}
IB = {"何時間": "なんじかん", "何時": "なんじ", "何を": "なに を", "何か": "なにか", "何が": "なに が", "何も": "なにも", "何になさい": "なに に なさい", "二日前": "ふつかまえ", "何個": "なんこ", "二人部屋": "ふたりべや", "三泊": "さんぱく", "お姉さん": "おねえさん", "一足": "いっそく",
      "三十分": "さんじゅっぷん", "何名": "なんめい", "一か月": "いっかげつ", "三か月": "さんかげつ", "四つ": "よっつ", "五つ": "いつつ", "六つ": "むっつ", "三つ": "みっつ", "一つ": "ひとつ", "二つ": "ふたつ", "七つ": "ななつ", "営業日": "えいぎょうび", "五十足": "ごじゅっそく", "十ページ": "じゅっページ",
      "市場は調べ": "しじょう wa しらべ", "十ありました": "とお ありました", "二十個": "にじゅっこ", "百個": "ひゃっこ", "一週間": "いっしゅうかん", "一通": "いっつう", "三階": "さんがい", "御社": "おんしゃ", "何冊": "なんさつ", "七不思議": "ななふしぎ", "二十歳": "はたち", "七ドル": "ななドル", "2007年": "にせんななねん", "日本語": "にほんご", "専門家": "せんもんか"}
IB.update({k + "曜日": v + "ようび" for k, v in zip("月火水木金土日何", ["げつ", "か", "すい", "もく", "きん", "ど", "にち", "なん"])})
IB.update({"持って入れ": "もって はいれ", "二日": "ふつか", "世界中": "せかいじゅう", "三日間": "みっかかん", "ザリナ": "ザリナ", "マディナ": "マディナ", "アジズ": "アジズ", "サルドル": "サルドル", "ジャスル": "ジャスル", "オンライン": "オンライン", "サマルカンド": "サマルカンド", "ウズベキスタン": "ウズベキスタン", "イスタンブール": "イスタンブール"})
BUTUN = {"角": "かど", "月": "つき", "日": "ひ", "年": "とし", "夫、妻": "おっと、つま"}
ISMJ = "Zarina Madina Ajizu Sarudoru Jasuru Samarukando Uzubekisutan Isutanbuuru Toruko Nihon Taiwan Registan Aishe Ari".split()
IBR = re.compile("|".join(sorted(IB, key=len, reverse=True)))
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
    if s in BUTUN: return [BUTUN[s], romaji(BUTUN[s]).replace(",", ", ")]
    T = list(TG(s)); kn = []; G = []; joy = 0; band = [(m.start(), m.end(), IB[m[0]]) for m in IBR.finditer(s) if not (m[0] in ("二十歳", "三十分", "二日") and s[m.start()-1:m.start()] in list("十百二"))]
    # G: [kana, romaji yoki None]; qoʻshimchalar oldingi guruhga kana holida qoʻshiladi (っ yoʻqolmasin)
    for i, w in enumerate(T):
        a0 = s.index(w.surface, joy); joy = a0 + len(w.surface); b = [x for x in band if x[0] <= a0 < x[1]]
        f = w.feature; sf = w.surface; nx = T[i+1].surface if i + 1 < len(T) else ""; pv = T[i-1].feature.pos1 if i else ""
        if b:
            x0, x1, v = b[0]
            if a0 == x0:
                kn.append(v.replace(" wa ", "は").replace(" ", ""))
                for q in v.split(" "): G.append([q, None])
            if joy > x1: kn.append(s[x1:joy]); G[-1][0] += s[x1:joy]
            continue
        k = getattr(f, "kana", None); kj = re.search("[一-鿿々]", sf)
        if sf in SOAT and nx == "時": h = SOAT[sf]
        elif sf in TOK: h = TOK[sf]
        elif kj and k and k != "*": h = hira(k)
        else: h = sf
        kn.append(h); r = None
        if f.pos1 == "助詞" and sf in ("は", "へ"): r = {"は": "wa", "へ": "e"}[sf]
        if sf in ("こんにちは", "こんばんは"): r = romaji(h)[:-2] + "wa"
        bir = re.match("[、。？！）]", sf) or f.pos1 == "接尾辞" or f.pos1 == "助動詞" and pv in ("動詞", "形容詞", "助動詞") and sf not in ("です", "でしょう") or f.pos1 == "助詞" and f.pos2 == "接続助詞" and sf in ("て", "で", "ば", "ながら", "たり")
        if G and (bir or G[-1][0].endswith("（") or T[i-1].surface == "お" or pv == "接頭辞"):
            if G[-1][1] is None: G[-1][0] += h
            else: G[-1][1] += romaji(h)
        else: G.append([h, r])
    t = re.sub(r"\s+", " ", " ".join(r if r else romaji(h) for h, r in G)).strip()
    for n in ISMJ: t = re.sub(r"\b" + n.lower(), n, t)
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
