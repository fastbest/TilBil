"""Amerikan inglizcha ovoz nomzodlari: kutubxonadan topib, bir xil matn bilan namuna yaratadi."""
import json, os, urllib.request, urllib.parse, time
KEY = os.environ["ELEVENLABS_API_KEY"]
OUT = os.environ.get("OUT", "tools/eng/namuna"); os.makedirs(OUT, exist_ok=True)
MATN = "Hello! My name is Anna. I am a teacher, and I live in Chicago. Nice to meet you. Apple. Water. Thirteen, thirty."
def get(url):
    r = urllib.request.Request(url, headers={"xi-api-key": KEY})
    with urllib.request.urlopen(r, timeout=60) as f: return json.load(f)
TEZLIK = float(os.environ.get("TEZLIK", "1"))
def tts(vid, matn):
    model = os.environ.get("MODEL", "eleven_multilingual_v2")
    if model == "eleven_v3":
        body = {"text": os.environ.get("ETIKET", "") + matn, "model_id": model, "voice_settings": {"stability": 0.5}}
    else:
        body = {"text": matn, "model_id": model, "voice_settings": {"stability": 0.6, "similarity_boost": 0.75, "speed": TEZLIK}}
    r = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % vid,
        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=120) as f: return f.read()
roy = []
NOMZOD = json.loads(os.environ["NOMZOD"]) if os.environ.get("NOMZOD") else {"erkak": [("Chris", "iP95p4xoKVk53GoZ742B")]}
for jins, vs in NOMZOD.items():
    n = 0
    for nom, vid in vs:
        if n >= 8: break
        try:
            d = tts(vid, MATN)
        except Exception as e:
            print("xato", nom, e); continue
        n += 1; fn = "%s_%d.mp3" % (jins, n)
        open(os.path.join(OUT, fn), "wb").write(d)
        roy.append({"fayl": fn, "id": vid, "nom": nom}); print("ok", fn, nom, flush=True); time.sleep(1)
json.dump(roy, open(os.path.join(OUT, "royxat.json"), "w"), ensure_ascii=False, indent=1)
