"""Avtomatik tarama: alifbo, begona soʻz, raqam, savol belgisi, takror maʼno, izchillik"""
import json, re, collections, sys, unicodedata
O = json.load(open("/tmp/matnlar.json", encoding="utf-8")); LIM = int(sys.argv[1]) if len(sys.argv) > 1 else 12
LOT = "uz tr en es pt it fr de pl".split(); KIR = "ru kk ky tg".split()
HARF = dict(uz="a-zʻʼ", tr="a-zçğıöşüâîû", en="a-zé", es="a-záéíóúüñ", pt="a-záàâãçéêíóôõú", it="a-zàèéìòù", fr="a-zàâæçéèêëîïôœùûüÿ", de="a-zäöüß", pl="a-ząćęłńóśźż", ru="а-яё", kk="а-яёәғқңөұүһі", ky="а-яёңөү", tg="а-яёғӣқӯҳҷ")
YOZ = dict(zh="\u4e00-\u9fff", ja="\u3040-\u30ff\u4e00-\u9fff", ko="\uac00-\ud7a3", hi="\u0900-\u097f", fa="\u0600-\u06ff", ar="\u0600-\u06ff")
def raq(s): 
    s = "".join(str(unicodedata.digit(c)) if c.isdigit() and unicodedata.digit(c, None) is not None else c for c in s); return sorted(re.findall(r"\d+", s))
for t, L in O.items():
    R = collections.defaultdict(list)
    for i, tur, en, ru, m in L:
        def x(k): R[k].append("%s %s | %s" % (i, m[:70], en[:60]))
        if not m.strip(): x("boʻsh"); continue
        if m != unicodedata.normalize("NFC", m): x("nfc")
        if re.search(r"  |\s[,.;:!?](?!\S*[)])", m) and t != "fr": x("boʻshliq")
        if m.count("(") != m.count(")") or m.count("«") != m.count("»") or m.count("（") != m.count("）"): x("qavs")
        q = lambda s: bool(re.search(r"[?？؟]", s))
        if en and q(en) != q(m): x("savol")
        if en and i[0] == "k" and raq(en) != raq(m): x("raqam")
        if t in HARF:
            b = re.sub(r"[%s]" % HARF[t], "", m.lower()); b = [c for c in b if c.isalpha()]
            if b and i[0] == "k": x("harf")
            if t in LOT and re.search("[а-яё]", m.lower()) and not re.search("[а-яё]", en.lower()): x("kirill")
        else:
            if not re.search("[%s]" % YOZ[t], m): x("yozuvsiz")
            if i[0] == "k" and re.search("[A-Za-zА-Яа-я]", m): x("lotin aralash")
            z = "".join(v for k, v in YOZ.items() if k != t and not (t in ("fa", "ar") and k in ("fa", "ar")) and not (t in ("zh", "ja") and k in ("zh", "ja")))
            if i[0] == "k" and re.search("[%s]" % z, m): x("begona yozuv")
            if t == "zh" and re.search("[\u3040-\u30ff]", m) and i[0] == "k": x("kana")
            if t == "fa" and re.search("[كيىة]", m) and i[0] == "k": x("arab kaf/ya")
        w = re.findall(r"(\b\w{2,}\b) \1\b", m.lower())
        if w and t in LOT + KIR and i[0] == "k": x("ikki marta soʻz")
        if en and tur != "umumiy" or tur == "umumiy" and len(en) > 25:
            f = len(m) / max(1, len(en)); lo, hi = ((.18, .95) if t in ("zh", "ja", "ko") else (.5, 1.9))
            if len(en) > 25 and not lo < f < hi: x("uzunlik")
    # bir boʻlim ichida bir xil tarjima (ikki toʻgʻri javob)
    B = collections.defaultdict(lambda: collections.defaultdict(set))
    for i, tur, en, ru, m in L:
        g = re.match(r"k:(\d+)_\d+$|k:(b2_\d+)_l", i)
        if g: B[g.group(1) or g.group(2)][m.strip(" .!?。").lower()].add(i[2:] + "=" + en)
    for b, d in B.items():
        for m, s in d.items():
            if len(s) > 1: R["bir xil maʼno"].append("%s: %s" % (m, "; ".join(s)))
    print("=====", t, len(L), {k: len(v) for k, v in R.items()})
    for k, v in R.items():
        print(" --", k); [print("    ", a) for a in v[:LIM]]
