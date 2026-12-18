"""Ilovadagi barcha oʻzbekcha matnlarni yigʻadi -> tools/tarjima/kalitlar.json
Har bir yozuv: {"k": oʻzbekcha matn (kalit), "tur": ui|soz|izoh|qator|matn|nom|qoida, "ar": arabcha (bor boʻlsa)}"""
import json, re, os
W = os.path.join(os.path.dirname(__file__), "../../app/src/main/assets/web")
def js(f, var):
    t = open(os.path.join(W, f), encoding="utf-8").read()
    return json.loads(re.search(r"window\.%s\s*=\s*(\{.*\});?\s*$" % var, t, re.S).group(1))
K = {}
def qosh(k, tur, ar=""):
    if not isinstance(k, str): return
    k = k.strip()
    if not k or not re.search(r"[A-Za-zʻʼ]", k): return
    if k not in K: K[k] = {"k": k, "tur": tur, "ar": ar}
D = js("data.js", "TILBIL_DATA")
for it in D["items"]:
    qosh(it.get("uz"), "soz", it.get("ar", "")); qosh(it.get("izoh"), "izoh", it.get("ar", ""))
for u in D["units"]: qosh(u.get("nom"), "nom"); qosh(u.get("tavsif"), "ui")
for v in D.get("cefr", {}).values(): qosh(v, "ui")
SH = js("suhbat.js", "TILBIL_SUHBAT")
for v in SH["odamlar"].values(): qosh(v.get("uz"), "nom")
for m in SH["mavzular"]:
    qosh(m.get("nom"), "nom")
    for s in m["suhbatlar"]:
        qosh(s.get("nom"), "nom")
        for q in s["qatorlar"]: qosh(q.get("uz"), "qator", q.get("ar", ""))
    qosh(m["matn"].get("uz"), "matn", m["matn"].get("ar", ""))
    # oʻqish matni gaplari (tushunish savollari uchun)
    a = [x.strip() for x in re.split(r"(?<=[.؟!])\s+", m["matn"]["ar"]) if x.strip()]
    u = [x.strip() for x in re.split(r"(?<=[.?!])\s+", m["matn"]["uz"]) if x.strip()]
    if len(a) == len(u):
        for x, y in zip(a, u): qosh(y, "qator", x)
Q = js("qollanma.js", "TILBIL_QOLLANMA")
def yur(o):
    if isinstance(o, dict):
        for k, v in o.items():
            if k in ("ar", "id"): continue
            if isinstance(v, str): qosh(v, "qoida", o.get("ar", ""))
            else: yur(v)
    elif isinstance(o, list):
        for v in o: yur(v)
yur(Q)
# app.js: qoʻshtirnoqdagi oʻzbekcha matnlar
src = open(os.path.join(W, "app.js"), encoding="utf-8").read()
for s in re.findall(r'"((?:[^"\\\n]|\\.)*)"', src):
    if len(s) < 2 or re.search(r"[<>=#;]|\\u|^[a-z0-9_\-:.\/]+$|\.mp3|px|rgba?\(|\{(?!n\})", s): continue
    if not re.search(r"[A-ZʻʼÀ-ÿ]|\s", s): continue
    if "' +" in s or "+ '" in s or s.startswith(".") or s.startswith("'") or s.endswith("'"): continue
    if not re.search(r"[a-zʻʼ]{2}", s): continue
    qosh(s.replace('\\"', '"'), "ui")
# t("...") ichidagi barcha matnlar (kichik harfli bitta soʻz ham)
for s in re.findall(r'\bt\("((?:[^"\\\n]|\\.)*)"\)', src):
    if re.search(r"[a-zA-Zʻʼ]", s): qosh(s.replace('\\"', '"'), "ui")
L = list(K.values())
json.dump(L, open(os.path.join(os.path.dirname(__file__), "kalitlar.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
from collections import Counter
print(len(L), Counter(x["tur"] for x in L), sum(len(x["k"]) for x in L))
