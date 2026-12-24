"""Oʻzbek tili kursi: umumiy.txt, suhbat.json, b2.json dagi oʻzbekcha matnlardan uz.txt yasaydi"""
import os, re
import qurish as q
A = {"Salom!": "Assalomu alaykum!", "Salom! (norasmiy)": "Salom!", "Rahmat.": "Tashakkur.", "Rahmat! (norasmiy)": "Rahmat!", "Kechirasiz. (uzr)": "Uzr.", "Xayr!": "Xayr, salomat boʻling!", "Turk tilini oʻrganyapman.": "Oʻzbek tilini oʻrganyapman.",
     "Turkcha gapira olaman.": "Oʻzbekcha gapira olaman.", "Turk tilim yaxshi emas.": "Oʻzbek tilim yaxshi emas.", "Hech Turkiyaga borganmisan?": "Hech Oʻzbekistonga borganmisan?", "oshxona (ovqatlanish joyi)": "restoran", "koʻylak (ayollar)": "ayollar koʻylagi"}
def t(s): return re.sub(r"\s*\([^)]*\)", "", s).strip().replace("2007-yilda", "2007-yilda")
o = ["# uz_yasa.py yasagan, qoʻlda tahrir qilinmaydi (qoidalar: uz_qoida.txt)"]
for n, u in enumerate(q.U, 1): o.append("=%d " % n + " / ".join(t(A.get(g["uz"], g["uz"])) for d in u["d"] for g in d))
for n, m in enumerate(q.SU, 1): o.append("=s%d " % n + " / ".join([m["nom"]["uz"]] + ([m["boshqa"]["nom"]["uz"]] if m["boshqa"] else []) + [t(g["uz"]) for g in m["qatorlar"] + m["matn"]]))
for n, m in enumerate(q.B2, 1): o.append("=b%d " % n + " / ".join([m["nom"]["uz"]] + [t(g["uz"]) for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma") for g in m[b]]))
D = os.path.dirname(os.path.abspath(__file__)); open(os.path.join(D, "uz.txt"), "w", encoding="utf-8").write("\n".join(o) + "\n" + open(os.path.join(D, "uz_qoida.txt"), encoding="utf-8").read())
