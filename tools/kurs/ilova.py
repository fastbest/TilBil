#!/usr/bin/env python3
"""Hamma kurs matnlari -> app/.../web/kurs/ (ilova formati).
kurs/<til>/data.js      asosiy kurs (oʻz roʻyxati: en, tr, ru, ko) yoki umumiy darslar
kurs/<til>/umum.js      en, tr, ru, ko ning umumiy darslar boʻyicha koʻrinishi (kk, ky, tg soʻzlashuvchilar uchun)
kurs/<til>/<ona>.js     shu kursga xos tarjimalar;  kurs/t/<ona>.js — hamma kursga umumiy tarjimalar
Matnlar «@kalit» koʻrinishida turadi, index.html ularni tanlangan ona tiliga almashtiradi."""
import json, os, re, shutil, sys
D = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(D, "..", ".."); WEB = os.path.join(R, "app/src/main/assets/web"); OUT = os.path.join(WEB, "kurs")
sys.path.insert(0, os.path.join(D, "yangi")); sys.path.append(D)
J = lambda *p: json.load(open(os.path.join(D, *p), encoding="utf-8"))
import contextlib, io
with contextlib.redirect_stdout(io.StringIO()):
    import qurish as q
ONA4 = ["uz", "tr", "ru", "en"]; ONA3 = ["kk", "ky", "tg"]
import importlib.util
_s = importlib.util.spec_from_file_location("ona2_yasa", os.path.join(D, "ona2", "yasa.py")); Y2 = importlib.util.module_from_spec(_s); _s.loader.exec_module(Y2)
YANGI = Y2.YANGI; ONAX = ONA3 + YANGI; ONA = ONA4 + ONAX   # ONAX: umumiy darslar bilan ishlaydigan ona tillari
er = lambda d, t: d["en" if t in YANGI else "ru"]   # tarjimasi yoʻq boʻlsa
RANG = ["#20B486", "#1CB0F6", "#CE82FF", "#FF9600", "#FF4B4B", "#2B70C9", "#00CD9C", "#E58A00", "#D9480F", "#7048E8"]
qisqa = lambda s: re.sub(r"\s*[(（][^)）]*[)）]", "", s).strip()
X = J("ilova_matn.json")     # boʻlim nomlari (tr), odam ismlari, daraja tavsiflari, umumiy yozuvlar
QOSH = J("ona", "izoh.json") if os.path.exists(os.path.join(D, "ona", "izoh.json")) else {}   # kk/ky/tg qoida va harf izohlari
O3 = {t: J("ona", t + ".json") for t in ONA3}; O3.update({t: Y2.umumiy(t, q) for t in YANGI}); Y2.avto_qosh(O3); QOSH.update({t: Y2.qoida(t) for t in YANGI}); TN = J("ona", "til_nomi.json"); BOL = J("yangi", "bolak.json") if os.path.exists(os.path.join(D, "yangi", "bolak.json")) else {}
UM = {t: {} for t in ONA}    # umumiy tarjimalar
def kiriting(T, k, v4): [T[t].__setitem__(k, v4[t]) for t in ONA4 if v4.get(t)]
for n, u in enumerate(q.U, 1):
    kiriting(UM, "u%d" % n, dict(u["nom"], tr=X["bolim_tr"][n - 1]))
    for i, g in enumerate((g for d in u["d"] for g in d), 1): kiriting(UM, "%d_%d" % (n, i), g)
for n, m in enumerate(q.SU, 1):
    kiriting(UM, "s%d" % n, m["nom"])
    if m["boshqa"]: kiriting(UM, "s%d_x" % n, m["boshqa"]["nom"])
    for g in m["qatorlar"] + m["matn"]: kiriting(UM, g["id"], g)
for n, m in enumerate(q.B2, 1):
    kiriting(UM, "b%d" % n, m["nom"])
    for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma"):
        for g in m[b]: kiriting(UM, g["id"], g)
for t in ONAX: UM[t].update(O3[t])
for k, v in X["umumiy"].items(): [UM[t].__setitem__(k, v[t]) for t in ONA if t in v]
for t in YANGI: UM[t].update(Y2.umumiy_yozuv(t))
SUHBAT_JOY = {2: [1], 3: [2], 5: [3], 7: [4], 9: [5], 10: [6], 11: [7], 12: [8], 13: [9], 14: [14], 15: [16], 16: [10], 17: [11], 18: [15], 19: [12, 13], 20: [19], 21: [22], 22: [21], 23: [20], 25: [23], 26: [17], 27: [18], 28: [24]}
EN_JOY = {2: [1], 3: [2], 5: [3], 7: [4], 9: [5], 10: [6], 11: [7], 12: [8], 13: [9], 15: [14], 16: [16], 17: [10], 18: [11], 19: [15], 20: [12, 13], 22: [22], 23: [21], 24: [20], 26: [23], 27: [17], 28: [18], 29: [19], 30: [24]}
kj = lambda n: n if n is None else n + 2 if n <= 7 else n + 1
KO_JOY = {kj(k): v for k, v in SUHBAT_JOY.items()}
OZ = {"tr": J("tr", "kurs.json"), "ru": J("ru", "kurs.json"), "ko": J("ko", "kurs.json")}
EN_OVOZ = {f[:-4] for f in os.listdir(os.path.join(WEB, "en/audio")) if f.endswith(".mp3")}
def eng():
    """tools/eng/*.txt -> kurs.json shakli (ovozsizlari bilan)"""
    I, U, T, u = [], [], {"ru": {}, "tr": {}}, None; E = os.path.join(D, "..", "eng")
    for f in ("a1.txt", "a2.txt", "b1.txt"):
        for l in open(os.path.join(E, f), encoding="utf-8"):
            l = l.rstrip("\n")
            if not l.strip() or l[0] == "#": continue
            if l.startswith("@unit"):
                p = [a.strip() for a in l[5:].split("|")]; u = {"id": p[0], "nom": p[1], "tavsif": p[4], "ikon": p[7], "cefr": p[8], "darslar": [[]]}; U.append(u)
                T["ru"][p[1]], T["tr"][p[1]], T["ru"][p[4]], T["tr"][p[4]] = p[2], p[3], p[5], p[6]; continue
            if l.strip() == "--": u["darslar"].append([]); continue
            p = [a.strip() for a in l.split("|")]; g = {"id": p[0], "ar": p[1], "uz": p[2]}; T["ru"][p[2]], T["tr"][p[2]] = p[3], p[4]
            if len(p) == 8: g["izoh"] = p[5]; T["ru"][p[5]], T["tr"][p[5]] = p[6], p[7]
            I.append(g); u["darslar"][-1].append(p[0])
    ID = {g["id"]: g for g in I}; QL = {}
    for f in ("qollanma.txt", "qollanma_a2.txt", "qollanma_b1.txt"):
        for l in open(os.path.join(E, f), encoding="utf-8"):
            l = l.rstrip("\n")
            if not l.strip() or l[0] == "#": continue
            p = [a.strip() for a in l.split("|")]
            if l.startswith("@g"): g = QL[p[0][2:].strip()] = {"sarlavha": p[1], "qoidalar": []}; T["ru"][p[1]], T["tr"][p[1]] = p[2], p[3]; continue
            T["ru"][p[0]], T["tr"][p[0]], T["ru"][p[3]], T["tr"][p[3]] = p[1], p[2], p[4], p[5]
            g["qoidalar"].append({"nom": p[0], "izoh": p[3], "misollar": [{"ar": ID[i.strip()]["ar"], "uz": ID[i.strip()]["uz"], "id": i.strip()} for i in p[6].split(",")]})
    return {"items": I, "units": U, "qollanma": QL, "tarjima": T}
OZ["en"] = eng()
EN_TAYYOR = {g["ar"].lower(): g["id"] for g in OZ["en"]["items"] if g["id"] in EN_OVOZ}
PREF = {"en": "en", "tr": "tr", "ru": "ru", "ko": "ko"}
kam = {}
def band(til, i, matn, kalit, g=None, **k):
    r = {"id": i, "ar": qisqa(matn) or matn, "uz": "@" + kalit}
    if g and g.get("oq"): r["oq"] = g["oq"]
    if g and g.get("kana") and g["kana"] != g["matn"] and g.get("oq"): r["oq"] = g["kana"] + " · " + g["oq"]
    b = BOL.get(til, {}).get(matn)
    if b: r["soz"] = b
    if til == "en":
        if i in EN_OVOZ: r["o"] = i
        elif r["ar"].lower() in EN_TAYYOR: r["o"] = EN_TAYYOR[r["ar"].lower()]
    r.update(k); return r
def suhbatlar(til, SU, MA, B, joy_id):
    """SU: 24 mavzu [(nom, boshqa_nom, [(k, jins, kalit, matn, g)], [matn...])]"""
    od = {a: {"ar": o["nom"].get(til, o["nom"]["en"]), "uz": "@o_" + a, "jins": o["jins"]} for a, o in OD.items()}; M = []
    def matn1(i, L, tu=None): return {"id": i, "jins": "e", "ar": ("" if til in ("zh", "ja") else " ").join(a[1] for a in L), "uz": "@" + "+".join(a[0] for a in L), "gaplar": [dict({"ar": a[1], "uz": "@" + a[0]}, **({"oq": a[2]["oq"]} if a[2].get("oq") else {})) for a in L]}
    for n, (nom, xn, Q, MT) in enumerate(SU, 1):
        bk = q.SU[n - 1]
        if bk["boshqa"]: od["x%d" % n] = {"ar": xn, "uz": "@s%d_x" % n, "jins": bk["boshqa"]["jins"]}
        c = bk["cefr"]; M.append({"id": "s%d" % n, "daraja": 1 if c[:2] == "A1" else 2 if c[:2] == "A2" else 3, "cefr": c, "nom": "@s%d" % n, "ar": nom, "ikon": bk["ikon"],
            "suhbatlar": [{"nom": "@s%d" % n, "qatorlar": [qat(til, i, k if k != "x" else "x%d" % n, od, kalit, matn, g) for i, k, kalit, matn, g in Q]}], "matn": matn1("%s_s%d_m" % (til, n), MT)})
    for n, m in enumerate(B, 1):
        bk = q.B2[n - 1]; F = lambda b: [(g["id"], g["matn"], g) for g in m[b]]
        M.append({"id": "b%d" % n, "daraja": 4, "cefr": bk["cefr"], "nom": "@b%d" % n, "ar": m["nom"], "ikon": bk["ikon"],
            "suhbatlar": [{"nom": "@b%d" % n, "qatorlar": [qat(til, g["f"], g["k"], od, g["id"], g["matn"], g) for g in m["suhbat"]]}], "matn": matn1("%s_b%d_m" % (til, n), F("matn")),
            "togri": [dict({"ar": g["matn"], "uz": "@" + g["id"], "javob": g["javob"]}, **({"oq": g["oq"]} if g.get("oq") else {})) for g in m["togri"]],
            "munozara": {"ar": m["munozara"][0]["matn"], "uz": "@" + m["munozara"][0]["id"]}, "yozma": {"ar": m["yozma"][0]["matn"], "uz": "@" + m["yozma"][0]["id"]}})
    return {"odamlar": od, "mavzular": M}
def qat(til, i, k, od, kalit, matn, g):
    r = {"id": i, "k": k, "jins": od[k]["jins"], "ar": matn, "uz": "@" + kalit}
    if g.get("oq"): r["oq"] = g["oq"]
    b = BOL.get(til, {}).get(matn)
    if b: r["soz"] = b
    return r
OD = J("suhbat.json")["odamlar"]
for a, o in OD.items():
    kiriting(UM, "o_" + a, o["nom"]); [UM[t].__setitem__("o_" + a, X["odam"][a][t]) for t in ONA3]; [UM[t].__setitem__("o_" + a, Y2.N.ODAM[t][a]) for t in YANGI]
CEFR = {c: "@c_" + c for c in ("A1", "A1+", "A2", "A2+", "B1", "B1+", "B2", "B2+")}
def yoz(f, s):
    os.makedirs(os.path.dirname(f), exist_ok=True); open(f, "w", encoding="utf-8").write(s)
dumps = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
def chiq(til, fayl, items, units, joy, SH, QL):
    ids = [g["id"] for g in items]; assert len(ids) == len(set(ids)), (til, [a for a in set(ids) if ids.count(a) > 1][:5])
    yoz(os.path.join(OUT, til, fayl), "window.TILBIL_DATA=%s;\nwindow.TILBIL_SUHBAT=%s;\nwindow.TILBIL_QOLLANMA=%s;\n" % (dumps({"til": til, "items": items, "units": units, "cefr": {c: v for c, v in CEFR.items() if c in {u["cefr"] for u in units}}, "bolimSuhbat": {str(k): ["s%d" % a for a in v] for k, v in joy.items()}}), dumps(SH), dumps(QL)))
def b2_unitlar(til, B, items, f):
    U = []
    for c, r in (("B2", "#7048E8"), ("B2+", "#AE3EC9")):
        dl, dm = [], []
        for n, m in enumerate(B, 1):
            if q.B2[n - 1]["cefr"] != c: continue
            L = [band(til, f(g), g["matn"], g["id"], g) for g in m["lugat"]]; items += L
            dl += [[g["id"] for g in L[:6]], [g["id"] for g in L[6:]]]; dm += ["b%d" % n] * 2
        U.append({"id": c, "nom": "@u_" + c, "tavsif": "@c_" + c, "rang": r, "ikon": "graduation-cap", "cefr": c, "darslar": dl, "darsMavzu": dm, "sozlar": True})
    return U
def tarjima_yoz(til, T): [yoz(os.path.join(OUT, til, t + ".js"), "window.TILBIL_TK=%s;\n" % dumps(v)) for t, v in T.items() if v]
# ---------- 1) umumiy darslar boʻyicha kurslar ----------
def umumiy_kurs(til, fayl):
    T = {t: {} for t in ONA if t != til}; items, units, QL = [], [], {}
    toliq = os.path.exists(os.path.join(D, til, "toliq.json")); K = J(til, "toliq.json") if toliq else None
    if not toliq:
        P = J("..", "eng", "umumiy.json") if til == "en" else J(til, "umumiy.json") if til != "tr" else {k: {"matn": v} for k, v in UM["tr"].items() if re.match(r"\d", k)}
    if K:
        for v in K.get("yozuv", []):
            yid = "y" + v["id"].split("_y")[1]; dl = []
            for d in v["darslar"]:
                L = []
                for g in d:
                    k = "y_" + g["id"]
                    for t in ONA4:
                        if t in T: T[t][k] = g[t]
                    for t in ONAX:
                        if t in T: T[t][k] = QOSH.get(t, {}).get(g["id"]) or (g["en"] if g.get("harf") else er(g, t))
                    e = band(til, g["id"], g["matn"], k, g); e["yoz"] = 1
                    if g.get("izoh"):
                        e["izoh"] = "@" + k + "i"
                        for t in T: T[t][k + "i"] = g["izoh"][t] if t in g["izoh"] else QOSH.get(t, {}).get(g["id"] + "i") or er(g["izoh"], t)
                    if v["tur"] == "pinyin": e["ar"], e["oq"] = g["oq"], g["matn"]
                    L.append(e)
                items += L
                for a in range(0, len(L), 6 if len(L) % 6 != 1 else 7): dl.append([g["id"] for g in L[a:a + (6 if len(L) % 6 != 1 else 7)]])
            for t in T: T[t]["y_" + v["id"]] = v["nom"].get(t) or QOSH.get(t, {}).get(v["id"]) or er(v["nom"], t)
            units.append({"id": yid, "nom": "@y_" + v["id"], "rang": RANG[len(units) % 10], "ikon": "a-large-small", "cefr": "A1", "darslar": [a for a in dl if a]})
            if v["qoida"]:
                for t in T: T[t]["yq_" + v["id"]] = v["qoida"].get(t) or QOSH.get(t, {}).get(v["id"] + "q") or er(v["qoida"], t)
                QL[yid] = {"sarlavha": "@y_" + v["id"], "qoidalar": [{"izoh": "@yq_" + v["id"], "misollar": []}]}
    top = {}
    for n, u in enumerate(q.U, 1):
        dl = []; i = 0
        for di, d in enumerate(u["d"]):
            L = []
            for gi, g in enumerate(d):
                i += 1; k = "%d_%d" % (n, i)
                if K: x = K["birliklar"][n - 1]["darslar"][di][gi]; e = band(til, x["id"], x["matn"], k, x)
                else: x = dict(P[k]); e = band(til, "%s_q%s" % (til, k), x["matn"], k, x)
                if x["matn"].endswith((".", "?", "!", "。", "？", "！", "।", "؟")) is False and re.search("[,;/、،]", e["ar"]): e["royxat"] = 1
                L.append(e); top.setdefault(e["ar"], e)
                if K:
                    for t in ONA4:
                        if t in T and x[t] != UM[t].get(k): T[t][k] = x[t]
            items += L; dl.append([g["id"] for g in L])
        units.append({"id": n, "nom": "@u%d" % n, "rang": RANG[len(units) % 10], "ikon": u["ikon"], "cefr": u["cefr"], "darslar": dl})
    for t in ONA3:
        for k, v in TN.get(til, {}).get(t, {}).items(): T[t][k] = v
    for t in YANGI:
        if t != til: T[t].update(Y2.N.toʻrt(t, til))
    if til == "en" or til == "ru":
        for t in ONA4:
            if t in T:
                for k in ("12_20", "18_15", "19_23", "21_1"): T[t][k] = UM[t][k]
    if K:
        SU = [(m["nom"][til], m["boshqa"] and m["boshqa"]["nom"], [(g["id"], g["k"], b["id"], g["matn"], g) for g, b in zip([g for g in m["qatorlar"] if g["k"] != "M"], bk["qatorlar"])],
               [(b["id"], g["matn"], g) for g, b in zip([g for g in m["qatorlar"] if g["k"] == "M"], bk["matn"])]) for m, bk in zip(K["suhbatlar"], q.SU)]
        B = [dict({b: [dict(g, id=bk_g["id"], f=g["id"], k=bk_g.get("k"), javob=bk_g.get("javob")) for g, bk_g in zip(m[b], bk[b])] for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma")}, nom=m["nom"][til]) for m, bk in zip(K["b2"], q.B2)]
        for m in q.SU: assert all(g.get("id") for g in m["matn"])
    else: SU, B = suhbat_ozi(til)
    units += b2_unitlar(til, B, items, lambda g: g["f"])
    SH = suhbatlar(til, SU, None, B, None)
    for s in SH["mavzular"]:
        for sb in s["suhbatlar"]:
            for a in sb["qatorlar"]: top.setdefault(a["ar"], a)
        for a in s["matn"]["gaplar"] + s.get("togri", []): top.setdefault(a["ar"], a)
    for g in items: top.setdefault(g["ar"], g)
    if K:
        for i, r in enumerate(K["qoidalar"], 1):
            j = r["joy"]; kal = {"b": "B2" if j[0] == "b" and q.B2[int(j[1:]) - 1]["cefr"] == "B2" else "B2+"}["b"] if j[0] == "b" else j; k = "q%d" % i
            for t in T: T[t][k] = r["izoh"].get(t) or QOSH.get(t, {}).get("%s_q%d" % (til, i)) or er(r["izoh"], t)
            mis = []
            for a in r["misollar"]:
                g = top.get(a) or top.get(qisqa(a))
                if not g: kam.setdefault(til + " misol", []).append(a); continue
                mis.append(dict({"ar": g["ar"], "uz": g["uz"]}, **{b: g[b] for b in ("id", "o") if g.get(b)}))
            QL.setdefault(str(kal), {"sarlavha": "@u%s" % kal if kal.isdigit() else "@u_" + kal, "qoidalar": []})["qoidalar"].append({"izoh": "@" + k, "misollar": mis})
    chiq(til, fayl, items, units, SUHBAT_JOY, SH, QL); return T, len(items), len(units)
# ---------- 2) oʻz roʻyxatiga ega kurslar ----------
def suhbat_ozi(til):
    m2 = lambda g: dict({"matn": g[til]}, **({"oq": g["oq"]} if til == "ko" and g.get("oq") else {}))
    SU = [(m["nom"][til], m["boshqa"] and m["boshqa"]["nom"][til], [("%s_%s" % (til, g["id"]), g["k"], g["id"], g[til], m2(g)) for g in m["qatorlar"]], [(g["id"], g[til], m2(g)) for g in m["matn"]]) for m in q.SU]
    B = [dict({b: [dict(m2(g), id=g["id"], f="%s_%s" % (til, g["id"]), k=g.get("k"), javob=g.get("javob")) for g in m[b]] for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma")}, nom=m["nom"][til]) for m in q.B2]
    return SU, B
def oz_kurs(til, joy):
    K = OZ[til]; ONAL = [t for t in ONA4 if t != til and (t in K["tarjima"] or t == "uz")]
    if til == "ko": K["tarjima"]["en"] = J("ko", "en.json"); ONAL = ONA4
    T = {t: {} for t in ONAL}; items, units, QL = [], [], {}
    def tar(k, uz):
        for t in ONAL:
            v = uz if t == "uz" else K["tarjima"][t].get(uz)
            if v is None: kam.setdefault("%s→%s" % (t, til), []).append(uz); v = uz
            T[t][k] = v
        return "@" + k
    ID = {}
    for g in K["items"]:
        e = band(til, g["id"], g["ar"], "i_" + g["id"], g); tar("i_" + g["id"], g["uz"])
        if g.get("izoh"): e["izoh"] = tar("z_" + g["id"], g["izoh"])
        if not re.search(r"[.?!]$", e["ar"]) and re.search("[,;/]", e["ar"]): e["royxat"] = 1
        if til == "ko" and re.fullmatch("[ㄱ-ㅣ ,/]+", e["ar"]): e["yoz"] = 1
        items.append(e); ID[g["id"]] = e
    for n, u in enumerate(K["units"], 1):
        e = {"id": n, "nom": tar("n%d" % n, u["nom"]), "rang": RANG[(n - 1) % 10], "ikon": u["ikon"], "cefr": u["cefr"], "darslar": u["darslar"]}
        units.append(e); Q = K["qollanma"].get(u["id"])
        if Q: QL[str(n)] = {"sarlavha": tar("g%d" % n, Q["sarlavha"]), "qoidalar": [{"nom": tar("g%d_%d" % (n, i), r["nom"]), "izoh": tar("h%d_%d" % (n, i), r["izoh"]), "misollar": [{"ar": ID[a["id"]]["ar"], "uz": ID[a["id"]]["uz"], "id": a["id"]} for a in r["misollar"]]} for i, r in enumerate(Q["qoidalar"], 1)]}
    SU, B = suhbat_ozi(til); units += b2_unitlar(til, B, items, lambda g: g["f"]); SH = suhbatlar(til, SU, None, B, None)
    for n, m in enumerate(q.B2, 1):
        r = J("b2.json")[n - 1]["qoida"][til]
        for t in ONAL:
            T[t]["bq%d" % n] = r["sarlavha"].get(t, r["sarlavha"].get("en", r["sarlavha"]["uz"])); T[t]["bi%d" % n] = r["izoh"].get(t, r["izoh"].get("en", r["izoh"]["uz"]))
            for i, a in enumerate(r["misollar"], 1): T[t]["bm%d_%d" % (n, i)] = a.get(t) or a.get("en") or a["uz"]
            if t not in r["izoh"]: kam.setdefault("%s→%s B2 qoida" % (t, til), []).append(n)
        QL.setdefault(m["cefr"], {"sarlavha": "@u_" + m["cefr"], "qoidalar": []})["qoidalar"].append({"nom": "@bq%d" % n, "izoh": "@bi%d" % n, "misollar": [{"ar": a[til], "uz": "@bm%d_%d" % (n, i)} for i, a in enumerate(r["misollar"], 1)]})
    chiq(til, "data.js", items, units, joy, SH, QL); return T, len(items), len(units)
if os.path.isdir(OUT): shutil.rmtree(OUT)
yoz(os.path.join(OUT, "almashtir.js"), open(os.path.join(D, "almashtir.js"), encoding="utf-8").read())
for t in ONA: yoz(os.path.join(OUT, "t", t + ".js"), "window.TILBIL_TU=%s;\n" % dumps(UM[t]))
for til in ("uz", "de", "fr", "es", "it", "pt", "zh", "ja", "pl", "fa", "hi"):
    T, a, b = umumiy_kurs(til, "data.js"); tarjima_yoz(til, T); print(til, a, "band", b, "boʻlim")
for til, joy in (("en", EN_JOY), ("tr", SUHBAT_JOY), ("ru", SUHBAT_JOY), ("ko", KO_JOY)):
    T, a, b = oz_kurs(til, joy); T3, a3, b3 = umumiy_kurs(til, "umum.js"); T.update({t: T3[t] for t in ONAX if t in T3}); tarjima_yoz(til, T); print(til, a, b, "| umumiy", a3, b3)
for k, v in kam.items(): print("KAM", k, len(v), v[:4])
hajm = sum(os.path.getsize(os.path.join(r, f)) for r, _, F in os.walk(OUT) for f in F); print("hajm %.1f MB" % (hajm / 1e6))
import runpy; runpy.run_path(os.path.join(D, "ona", "arab_yasa.py"))   # kurs/ar/<kk|ky|tg>.js

Y2.yoz_web({t: UM[t] for t in YANGI})   # kurs/ui, kurs/ar, kurs/nomlar.js
