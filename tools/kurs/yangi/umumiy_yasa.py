#!/usr/bin/env python3
"""Turk kursidan umumiy A1-B1 roʻyxati (uz | tr | ru | en). Faqat turkchaga xos iboralar olib tashlanadi."""
import json, os
D = os.path.dirname(os.path.abspath(__file__)); K = json.load(open(os.path.join(D, "../tr/kurs.json"), encoding="utf-8"))
M = {x["id"]: x for x in K["items"]}; TA = K["tarjima"]
YOQ = {"Hoş bulduk.", "İyi günler, hoşça kalın!", "Türk", "kardeş", "Elinize sağlık!", "Kaç lira?", "Yüz lira.", "Kolay gelsin!", "Bereket versin.", "Hayırlı işler!", "Ayağınıza sağlık!"}
ALM = {"Hoşça kalın!": ("Xayr!", "Hoşça kalın!", "До свидания!", "Goodbye!"), "Güle güle!": ("Xayr! (norasmiy)", "Güle güle!", "Пока!", "Bye!"),
 "pazar": ("yakshanba", "pazar", "воскресенье", "Sunday"), "ay": ("oy (yilning)", "ay (yılın)", "месяц", "month"),
 "oturuyorum": ("yashayman", "oturuyorum, yaşıyorum", "я живу", "I live"), "numara": ("oyoq kiyim oʻlchami", "ayakkabı numarası", "размер обуви", "shoe size"),
 "pilav": ("guruch", "pirinç, pilav", "рис", "rice"), "aramak": ("qoʻngʻiroq qilmoq", "aramak (telefonla)", "звонить", "to call"),
 "hava": ("ob-havo", "hava durumu", "погода", "weather"), "ateş": ("isitma", "ateş (hastalıkta)", "температура, жар", "fever"),
 "tatlı": ("shirin", "tatlı", "сладкий", "sweet"), "acı": ("achchiq", "acı", "острый", "spicy"),
 "Allah'a ısmarladık.": ("Koʻrishguncha.", "Görüşmek üzere.", "До скорой встречи.", "Until we meet again.")}
o, tops = [], set()
for n, u in enumerate(K["units"], 1):
    t = lambda s, k: TA[k].get(s, s)
    o.append("@%d | %s | %s | %s | %s | %s" % (n, u["cefr"], u["ikon"], u["nom"], t(u["nom"], "ru"), t(u["nom"], "en")))
    for d in u["darslar"]:
        for i in d:
            x = M[i]; s = x["ar"]
            if s in YOQ: tops.add(s); continue
            if s in ALM: tops.add(s); o.append(" | ".join(ALM[s])); continue
            o.append(" | ".join((x["uz"], s, TA["ru"][x["uz"]], TA["en"][x["uz"]])))
        o.append("--")
    o.pop()
open(os.path.join(D, "umumiy.txt"), "w", encoding="utf-8").write("# umumiy_yasa.py yasagan: uz | tr | ru | en\n" + "\n".join(o) + "\n")
print("topilmadi:", (YOQ | set(ALM)) - tops, "qator:", sum(1 for l in o if l[0] not in "@-"))
