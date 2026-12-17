"""Sindarov uchun oʻzbekcha ovoz namunalari: bir nechta ovoz va model bilan 3 ta gap.
Natija: sindarov_namuna/<model>_<ovoz>_<n>.mp3
"""
import json, os, urllib.parse, urllib.request, urllib.error

KEY = os.environ.get("ELEVENLABS_API_KEY", "")
API = "https://api.elevenlabs.io/v1"
OUT = "sindarov_namuna"
os.makedirs(OUT, exist_ok=True)
GAPLAR = [
    "[excited] Ana bu boshqa gap! Xuddi shaxmatdagidek, chiroyli yurish qildingiz!",
    "[warmly] Hechqisi yoʻq, doʻstim. Eng zoʻr shaxmatchilar ham xato qiladi. Muhimi, keyingi yurish.",
    "[proudly] Barakalla! Bugungi darsni aʼlo bitirdingiz. Ertaga yana kutaman!",
]

def req(method, path, body=None, raw=False):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method, headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=120) as resp:
        b = resp.read()
    return b if raw else json.loads(b)

ovozlar = [("arab_erkak", "5vgOKWGgEq9TRKRaWSH0")]
try:
    q = urllib.parse.urlencode({"language": "uz", "gender": "male", "page_size": 10, "sort": "usage_character_count_1y"})
    res = req("GET", "/shared-voices?" + q)
    for v in res.get("voices", [])[:6]:
        print("UZ ovoz:", v["name"], v["voice_id"], v.get("accent"), v.get("age"), v.get("descriptive"), flush=True)
    for v in res.get("voices", [])[:2]:
        try:
            req("POST", "/voices/add/%s/%s" % (v["public_owner_id"], v["voice_id"]), {"new_name": "Sindarov " + v["name"]})
        except urllib.error.HTTPError as e:
            print("qoʻshilmadi", v["name"], e.code, e.read()[:200], flush=True)
        ovozlar.append((v["name"].split()[0].lower()[:12], v["voice_id"]))
except Exception as e:
    print("kutubxona xatosi:", e, flush=True)

natija = []
for model in ["eleven_v4", "eleven_v3"]:
    for nom, vid in ovozlar:
        for n, g in enumerate(GAPLAR, 1):
            try:
                mp3 = req("POST", "/text-to-speech/%s?output_format=mp3_44100_128" % vid,
                          {"text": g, "model_id": model, "language_code": "uz"}, raw=True)
            except urllib.error.HTTPError as e:
                if e.code in (400, 422):
                    try:
                        mp3 = req("POST", "/text-to-speech/%s?output_format=mp3_44100_128" % vid, {"text": g, "model_id": model}, raw=True)
                    except urllib.error.HTTPError as e2:
                        print("XATO", model, nom, e2.code, e2.read()[:300], flush=True); break
                else:
                    print("XATO", model, nom, e.code, e.read()[:300], flush=True); break
            f = "%s/%s_%s_%d.mp3" % (OUT, model.replace("eleven_", ""), nom, n)
            open(f, "wb").write(mp3); natija.append(f); print("OK", f, flush=True)
print("NATIJA", len(natija))
