"""harf_ja.txt / harf_zh.txt -> yozuv boʻlimlari (qurish.py toliq.json ga "yozuv" kaliti bilan qoʻshadi)"""
import os, re
D = os.path.dirname(os.path.abspath(__file__)); T4 = ("uz", "tr", "ru", "en")
RO = {}
for q, l in {"a": "あかさたなはまやらわがざだばぱ", "i": "いきしちにひみ_り_ぎじぢびぴ", "u": "うくすつぬふむゆる_ぐずづぶぷ", "e": "えけせてねへめ_れ_げぜでべぺ", "o": "おこそとのほもよろをごぞどぼぽ"}.items():
    for u, c in zip(["", "k", "s", "t", "n", "h", "m", "y", "r", "w", "g", "z", "d", "b", "p"], l): RO[c] = u + q
RO.update({"し": "shi", "ち": "chi", "つ": "tsu", "ふ": "fu", "じ": "ji", "ぢ": "ji", "づ": "zu", "を": "o", "ん": "n"})
KICH = {"ふぁ": "fa", "ふぃ": "fi", "ふぇ": "fe", "ふぉ": "fo", "てぃ": "ti", "でぃ": "di", "うぃ": "wi", "うぇ": "we", "ちぇ": "che", "じぇ": "je", "しぇ": "she"}
hira = lambda s: "".join(chr(ord(c) - 0x60) if "ァ" <= c <= "ヶ" else c for c in s)
kata = lambda s: "".join(chr(ord(c) + 0x60) if "ぁ" <= c <= "ゖ" else c for c in s)
def romaji(k):
    k = hira(k); o = ""; i = 0; juft = N = False
    while i < len(k):
        two = k[i:i+2]
        if k[i] == "っ": juft = True; i += 1; continue
        if two in KICH: r = KICH[two]; i += 2
        elif len(two) == 2 and two[1] in "ゃゅょ":
            b = RO[two[0]]; v = {"ゃ": "a", "ゅ": "u", "ょ": "o"}[two[1]]; r = b[:-1] + ("" if b in ("shi", "chi", "ji") else "y") + v; i += 2
        elif k[i] == "ー": r = re.search("[aiueo]", o[::-1])[0]; i += 1
        else: r = RO[k[i]]; i += 1
        if juft: r = ("t" if r.startswith("ch") else r[0]) + r; juft = False
        if N and r[0] in "aiueoy": o += "'"
        N = r == "n"
        o += r
    return o
RU = [("sha", "ща"), ("shu", "щу"), ("sho", "що"), ("she", "ще"), ("shi", "щи"), ("cha", "ча"), ("chu", "чу"), ("cho", "чо"), ("che", "че"), ("chi", "чи"), ("tsu", "цу"), ("ja", "дзя"), ("ju", "дзю"), ("jo", "дзё"), ("je", "дзе"), ("ji", "дзи"),
      ("ya", "я"), ("yu", "ю"), ("yo", "ё"), ("z", "дз"), *zip("kstnhfmrwgdbp", "кстнхфмрвгдбп"), *zip("aiueo", "аиуэо")]
def ovoz4(r):
    ru = r
    for a, b in RU: ru = ru.replace(a, b)
    return {"uz": r, "tr": r.replace("sh", "ş").replace("ch", "ç").replace("j", "c"), "ru": ru, "en": r}
def yozuv(til, xato):
    f = os.path.join(D, "harf_%s.txt" % til); U = []; n = q = 0
    if not os.path.exists(f): return []
    bol = lambda s: [a.strip() for a in s.split("|")]
    for l in open(f, encoding="utf-8"):
        l = l.strip()
        if not l or l[0] == "#": continue
        if l[0] == "@":
            nom = bol(re.sub(r"^@p?\s*", "", l)); assert len(nom) == 4, l
            U.append({"id": "%s_y%d" % (til, len(U) + 1), "cefr": "A1", "tur": "pinyin" if l.startswith("@p") else "yozuv", "ikon": "pen-tool", "nom": dict(zip(T4, nom)), "qoida": None, "darslar": [[]]}); n = 0; continue
        u = U[-1]
        if l.startswith("=qoida"): p = bol(l)[1:]; assert len(p) == 4 and all(p), l; u["qoida"] = dict(zip(T4, p)); continue
        if l == "--": u["darslar"].append([]); continue
        if l[0] == "!":
            q += 1
            for h in l[1:].split():
                n += 1; r = romaji(h); u["darslar"][-1].append({"id": "%s_%d" % (u["id"], n), "matn": h, "ovoz": kata(h) if h != "を" and h != "ヲ" else "オ", "kana": h, "oq": r, **ovoz4(r), "harf": True, "qator": q})
            continue
        if l[0] == "*":
            p = bol(l[1:]); g = [g for g in u["darslar"][-1] if g["matn"] == p[0]]; assert len(g) == 1 and len(p) == 5, l; g[0]["izoh"] = dict(zip(T4, p[1:])); continue
        a, _, iz = l.partition("||"); p = bol(a); iz = bol(iz) if iz else None
        if len(p) != 6 or not all(p) or (iz is not None and (len(iz) != 4 or not all(iz))): xato("YOZUV", l); continue
        n += 1; g = {"id": "%s_%d" % (u["id"], n), "matn": p[0], **dict(zip(T4, p[2:]))}
        if til == "ja": k, _, r = p[1].partition("="); g["kana"] = k; g["oq"] = r or romaji(k)
        else: g["oq"] = p[1]
        if iz: g["izoh"] = dict(zip(T4, iz))
        u["darslar"][-1].append(g)
    # tekshiruv: takror; hiragana/katakana soʻzida hali oʻtilmagan belgi yoʻq
    bilgan = set("ー")
    for u in U:
        S = [g for d in u["darslar"] for g in d]
        t = [g["matn"] for g in S]
        if len(t) != len(set(t)): xato("yozuv takror", u["id"], [a for a in set(t) if t.count(a) > 1])
        if til == "ja" and "Kanji" not in u["nom"]["en"]:
            for g in S:
                if g.get("harf"): bilgan |= set(g["matn"])
            for g in S:
                b = set(re.sub(r"[。 っッ]", "", g["matn"])) - bilgan
                if b: xato("oʻtilmagan belgi", u["id"], g["matn"], b)
        for g in S:
            if til == "ja" and re.search("[一-鿿]", g["kana"]): xato("kana emas", g["matn"])
            if re.search("[а-яё]", g["uz"] + g["tr"] + g["en"], re.I) or re.search("[ğışəİ]", g["uz"]): xato("harf aralash", g["matn"])
            for i in ([g["izoh"]] if "izoh" in g else []) + ([u["qoida"]] if u["qoida"] else []):
                if re.search("[а-яё]", i["uz"] + i["tr"] + i["en"], re.I): xato("izoh aralash", g["matn"])
    print(til, "yozuv:", len(U), "boʻlim", sum(len(d) for u in U for d in u["darslar"]), "band"); return U
