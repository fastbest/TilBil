"""Amerikan inglizcha ovoz nomzodlari: kutubxonadan topib, bir xil matn bilan namuna yaratadi."""
import json, os, urllib.request, urllib.parse, time
KEY = os.environ["ELEVENLABS_API_KEY"]
OUT = "tools/eng/namuna"; os.makedirs(OUT, exist_ok=True)
MATN = "Hello! My name is Anna. I am a teacher, and I live in Chicago. Nice to meet you. Apple. Water. Thirteen, thirty."
def get(url):
    r = urllib.request.Request(url, headers={"xi-api-key": KEY})
    with urllib.request.urlopen(r, timeout=60) as f: return json.load(f)
def tts(vid, matn):
    body = {"text": matn, "model_id": "eleven_v3"}
    r = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % vid,
        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=120) as f: return f.read()
roy = []
for jins in ("male", "female"):
    q = urllib.parse.urlencode({"page_size": 30, "language": "en", "accent": "american", "gender": jins,
                                "category": "professional", "sort": "cloned_by_count"})
    vs = get("https://api.elevenlabs.io/v1/shared-voices?" + q).get("voices", [])
    tanlov = [v for v in vs if (v.get("age") in ("young", "middle_aged")) and v.get("use_case") in ("narrative_story", "informative_educational", "conversational", "narration", "educational", "social_media", "characters_animation") or True][:12]
    n = 0
    for v in tanlov:
        if n >= 4: break
        try:
            d = tts(v["voice_id"], MATN)
        except Exception as e:
            print("xato", v.get("name"), e); continue
        n += 1; fn = "%s_%d.mp3" % ("erkak" if jins == "male" else "ayol", n)
        open(os.path.join(OUT, fn), "wb").write(d)
        roy.append({"fayl": fn, "id": v["voice_id"], "nom": v.get("name"), "yosh": v.get("age"), "tavsif": (v.get("description") or "")[:160], "use_case": v.get("use_case")})
        print("ok", fn, v.get("name"), flush=True); time.sleep(1)
json.dump(roy, open(os.path.join(OUT, "royxat.json"), "w"), ensure_ascii=False, indent=1)
