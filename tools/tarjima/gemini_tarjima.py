"""kalitlar.json dagi oʻzbekcha matnlarni Gemini orqali ingliz va rus tiliga tarjima qiladi.
Natija: tools/tarjima/natija.json  {"<oʻzbekcha>": {"en": "...", "ru": "..."}}  (avvalgi natijalar saqlanadi)"""
import json, os, time, urllib.request, urllib.error

KEY = os.environ["GEMINI_API_KEY"]
API = "https://generativelanguage.googleapis.com/v1beta"
MODELLAR = [m for m in os.environ.get("GEMINI_MODELLAR", "gemini-3.6-flash,gemini-3.5-flash,gemini-2.5-flash,gemini-3.1-flash-lite").split(",") if m]
D = os.path.dirname(os.path.abspath(__file__))
KAL = json.load(open(os.path.join(D, "kalitlar.json"), encoding="utf-8"))
NP = os.path.join(D, "natija.json")
NAT = json.load(open(NP, encoding="utf-8")) if os.path.exists(NP) else {}

TUR = {"ui": "app interface text (button, title, message)", "soz": "meaning of an Arabic word/phrase on a vocabulary card",
       "izoh": "short learning note about an Arabic word or letter", "qator": "line of an Arabic dialogue or reading text",
       "matn": "whole Arabic reading text", "nom": "name of a lesson, topic, dialogue or person", "qoida": "Arabic grammar guide text"}
PROMPT = """You translate an app that teaches Arabic. The source texts are Uzbek (Latin script). Translate each one into natural, concise English ("en") and natural Russian ("ru").
Rules:
- Keep Arabic script, numbers, emoji, HTML tags, «» quotes and punctuation exactly as they are.
- For vocabulary meanings keep the same short dictionary style (e.g. "uxlayman" -> "I sleep" / "я сплю"; "kitob" -> "book" / "книга"). Use the Arabic given as context to choose the right meaning.
- Grammar notes: when the Uzbek text compares with Uzbek grammar, rewrite the comparison for an English/Russian learner instead of mentioning Uzbek.
- UI texts are for buttons and short messages: keep them short. Address the user informally but politely ("you" / "ты" is fine, but be consistent: use "ты" in Russian).
- Some UI texts are fragments that are joined with numbers or names; translate them so they still join naturally.
- Uzbek names (Aziz, Madina, Sardor...) stay as names (Russian: Азиз, Мадина, Сардор...).
Return ONLY JSON: {"t":[{"i":<index>,"en":"...","ru":"..."}, ...]} with one entry per input index."""

def chaqir(model, qism):
    kirish = [{"i": i, "uz": x["k"], "turi": TUR.get(x["tur"], ""), **({"arabcha": x["ar"]} if x.get("ar") else {})} for i, x in enumerate(qism)]
    body = {"contents": [{"role": "user", "parts": [{"text": PROMPT + "\n\nINPUT:\n" + json.dumps(kirish, ensure_ascii=False)}]}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}
    r = urllib.request.Request("%s/models/%s:generateContent?key=%s" % (API, model, KEY), data=json.dumps(body).encode(),
                               headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=300) as resp:
        j = json.loads(resp.read())
    txt = "".join(p.get("text", "") for p in j["candidates"][0]["content"]["parts"])
    out = json.loads(txt)["t"]
    res = {}
    for o in out:
        i = int(o["i"])
        if 0 <= i < len(qism) and o.get("en") and o.get("ru"): res[qism[i]["k"]] = {"en": o["en"].strip(), "ru": o["ru"].strip()}
    return res

qolgan = [x for x in KAL if x["k"] not in NAT]
print("jami", len(KAL), "qolgan", len(qolgan), flush=True)
model = None
for m in MODELLAR:
    try:
        chaqir(m, qolgan[:1] or KAL[:1]); model = m; print("MODEL", m, flush=True); break
    except urllib.error.HTTPError as e:
        print("model ishlamadi", m, e.code, e.read()[:200], flush=True)
    except Exception as e:
        print("model xato", m, e, flush=True)
if not model: raise SystemExit("hech bir model ishlamadi")
B = 40
for s in range(0, len(qolgan), B):
    qism = qolgan[s:s + B]
    for urin in range(4):
        try:
            res = chaqir(model, qism); NAT.update(res)
            print("%d/%d  +%d" % (s + len(qism), len(qolgan), len(res)), flush=True); break
        except Exception as e:
            print("qayta", urin, e, flush=True); time.sleep(8 * (urin + 1))
    json.dump(NAT, open(NP, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
    time.sleep(1.5)
print("NATIJA", len(NAT), "/", len(KAL))
