"""Devanagari -> lotin (IAST ga yaqin, oʻqilmaydigan «a» tushiriladi)"""
import re, unicodedata
C = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसह", "k kh g gh ṅ c ch j jh ñ ṭ ṭh ḍ ḍh ṇ t th d dh n p ph b bh m y r l v ś ṣ s h".split()))
N = {"क़": "q", "ख़": "kh", "ग़": "ġ", "ज़": "z", "ड़": "ṛ", "ढ़": "ṛh", "फ़": "f"}
V = dict(zip("अआइईउऊऋएऐओऔऑ", "a ā i ī u ū ri e ai o au ŏ".split()))
M = dict(zip("ािीुूृेैोौॉ", "ā i ī u ū ri e ai o au ŏ".split()))
NAS = {"a": "ã", "ā": "ā̃", "i": "ĩ", "ī": "ī̃", "u": "ũ", "ū": "ū̃", "e": "ẽ", "ai": "aĩ", "o": "õ", "au": "aũ"}
def soz(w):
    w = unicodedata.normalize("NFD", w); u = []  # [undosh, unli, burun]
    i = 0
    while i < len(w):
        c = w[i]
        if c in C:
            k = C[c]; i += 1
            if w[i:i+1] == "़": k = N.get(unicodedata.normalize("NFC", c + "़"), N.get(c + "़", k)); i += 1
            v = "A"
            if w[i:i+1] == "्": v = ""; i += 1
            elif w[i:i+1] in M and w[i:i+1]: v = M[w[i]]; i += 1
            u.append([k, v, ""])
        elif c in V: u.append(["", V[c], ""]); i += 1
        elif c in "ंँ":
            if u: u[-1][2] = c
            i += 1
        elif c == "ः": u.append(["h", "", ""]); i += 1
        else: u.append([c, "", ""]); i += 1
    # shva: soʻz oxirida va V C(a) C V oʻrtasida tushadi (oʻngdan chapga)
    n = len(u)
    if n > 1 and u[-1][1] == "A" and not u[-1][2]:
        if not (u[-2][1] == "" and (u[-1][0] in "yrlv" or u[-2][0] == u[-1][0]) and u[-1][0] == "y"): u[-1][1] = ""
    for i in range(n - 2, 0, -1):
        if u[i][1] == "A" and not u[i][2] and u[i][0] and u[i-1][1] and u[i+1][0] and u[i+1][1] and not (u[i-1][2] == "ं"): u[i][1] = ""
    o = ""
    for i, (k, v, b) in enumerate(u):
        o += k; vv = "a" if v == "A" else v; e = u[i+1][0] if i + 1 < n else ""
        if b == "ं" and e and e[0] in "kgcjṭḍtdpbsśhvyrlzqġ" and vv not in ("e", "ai", "o"):
            o += vv + ("m" if e[0] in "pb" else "n")
        elif b: o += NAS.get(vv, vv + "̃")
        else: o += vv
    return unicodedata.normalize("NFC", o)
MAXSUS = {"यह": "yah", "वह": "vah", "छह": "chah", "एक": "ek", "नब्बे": "nabbe", "अस्सी": "assī", "बहन": "bahan", "शहर": "shahar"}
def oq(t):
    t = re.sub(r"[ऀ-ॿ]+", lambda m: "।" if m[0] == "।" else MAXSUS.get(m[0].strip("।")) or soz(m[0].strip("।")), t.replace("।", " ।")).replace(" ।", ".")
    t = t.replace("ś", "sh").replace("ṣ", "sh")
    t = re.sub(r"\s+([,.?!:)])", r"\1", t)
    return re.sub(r"(^|[.?!] )(\w)", lambda m: m[1] + m[2].upper(), t) if re.search("[.?!]", t) else t
