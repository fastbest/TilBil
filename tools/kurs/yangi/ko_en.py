#!/usr/bin/env python3
"""Koreys kursining inglizcha tarjimasi -> ../ko/en.json {oʻzbekcha: inglizcha}"""
import json, os, re
D = os.path.dirname(os.path.abspath(__file__)); K = os.path.join(D, "..")
ko = json.load(open(os.path.join(K, "ko/kurs.json"), encoding="utf-8")); G = {}
for t in ("tr", "ru"): G.update(json.load(open(os.path.join(K, t, "kurs.json"), encoding="utf-8"))["tarjima"]["en"])
for f in ("a1", "a2", "b1"):
    for l in open(os.path.join(K, "../eng", f + ".txt"), encoding="utf-8"):
        if l[0] not in "#@-" and l.strip(): p = [x.strip() for x in l.split("|")]; G.setdefault(p[2], p[1])
E = [a.strip() for l in open(os.path.join(D, "ko_en.txt"), encoding="utf-8") for a in l.strip().split(" / ")]
yo = [x["uz"] for x in ko["items"] if x["uz"] not in G]; assert len(yo) == len(E), (len(yo), len(E))
T = {x["uz"]: G[x["uz"]] for x in ko["items"] if x["uz"] in G}; T.update(zip(yo, E))
AR = {"ㅜ": "oo", "안녕히 가세요.": "Goodbye! (to the one leaving)", "시": "o'clock, hour", "씻다": "to wash", "매워요": "spicy", "무슨 색이에요?": "What colour is it?", "백 개 필요해요.": "I need one hundred pieces.",
      "그때": "at that time", "사건": "incident", "잘 될 거예요.": "It will work out.", "껐다가 켜 보세요.": "Try turning it off and on again.", "네": "yes"}
for x in ko["items"]:
    if x["ar"] in AR: T[x["uz"]] = AR[x["ar"]]
B = re.split(r"^#[IQN]\n", open(os.path.join(D, "ko_en_izoh.txt"), encoding="utf-8").read(), flags=re.M)[1:]
iz = [x["izoh"] for x in ko["items"] if x.get("izoh")]; I = B[0].strip().split("\n"); assert len(iz) == len(I), (len(iz), len(I)); T.update(zip(iz, I))
Q = B[1].strip().split("\n"); assert len(Q) == len(ko["qollanma"]), len(Q)
for l, q in zip(Q, ko["qollanma"].values()):
    kerak = [q["sarlavha"]] + [a for r in q["qoidalar"] for a in (r["nom"], r["izoh"])]
    # « / » qoida nomida ham uchraydi: nomda nechta boʻlsa, shuncha qoʻshib olinadi
    p = l.split(" / "); o = []; i = 0
    for a in kerak:
        n = a.count(" / ") + 1; o.append(" / ".join(p[i:i+n])); i += n
    assert i == len(p), (l, i, len(p)); T.update(zip(kerak, o))
N = [a.split(" = ") for a in B[2].strip().split(" / ")]
# "have / don't have" nomida ham bor
s = B[2].strip().replace("«have / don't have»", "«have \x00 don't have»"); N = [a.replace("\x00", "/").split(" = ") for a in s.split(" / ")]
assert len(N) == len(ko["units"]), len(N)
for u, (a, b) in zip(ko["units"], N): T[u["nom"]] = a; T[u["tavsif"]] = b
json.dump(T, open(os.path.join(K, "ko/en.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); print("ko -> en:", len(T), "tarjima")
