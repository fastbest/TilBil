"""ElevenLabs bilan namunaviy arabcha ovozlar.

1) Ovozlar kutubxonasidan arabcha ovozlarni topadi (erkak va ayol), 3 tasini oladi.
2) Har biri bilan 6 ta namunaviy gapni yaratadi.
Natija: eleven/<ovoz>_<n>.mp3 va eleven/ovozlar.json
"""
import json
import os
import sys
import urllib.parse
import urllib.error
import urllib.request

KEY = os.environ.get("ELEVENLABS_API_KEY", "")
API = "https://api.elevenlabs.io/v1"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "eleven")
NAMUNA = ["u1_salom", "u1_kayfa", "u2_uzb", "u3_abii", "u5_uriidmaa", "u4_3"]
MODEL = os.environ.get("ELEVEN_MODEL", "eleven_multilingual_v2")


def req(method, path, body=None, raw=False):
    data = json.dumps(body).encode() if body is not None else None
    r = urllib.request.Request(API + path, data=data, method=method,
                               headers={"xi-api-key": KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, timeout=120) as resp:
            b = resp.read()
    except urllib.error.HTTPError as e:
        print("API xatosi", method, path.split("?")[0], e.code, e.read()[:400].decode("utf-8", "ignore"), flush=True)
        raise
    return b if raw else json.loads(b)


def ovozlar_tanla():
    tanlangan = []
    try:
        q = urllib.parse.urlencode({"language": "ar", "page_size": 30, "sort": "usage_character_count_1y"})
        res = req("GET", "/shared-voices?" + q)
        jins = {"male": 0, "female": 0}
        for v in res.get("voices", []):
            g = v.get("gender")
            if g in jins and jins[g] < (2 if g == "male" else 1):
                try:
                    req("POST", "/voices/add/%s/%s" % (v["public_owner_id"], v["voice_id"]), {"new_name": "TilBil " + v["name"]})
                    tanlangan.append({"id": v["voice_id"], "nom": v["name"], "jins": g, "aksent": v.get("accent")})
                    jins[g] += 1
                except Exception as e:
                    print("qoʻshib boʻlmadi:", v["name"], e)
            if len(tanlangan) >= 3:
                break
    except Exception as e:
        print("kutubxona xatosi:", e)
    if not tanlangan:  # zaxira: tayyor ovozlar
        try:
            for v in req("GET", "/voices")["voices"][:3]:
                tanlangan.append({"id": v["voice_id"], "nom": v["name"], "jins": v.get("labels", {}).get("gender"), "aksent": "premade"})
        except Exception:
            tanlangan = [{"id": "JBFqnCBsd6RMkjVDRZzb", "nom": "George", "jins": "male", "aksent": "premade"},
                         {"id": "onwK4e9ZLuTAKqWW03F9", "nom": "Daniel", "jins": "male", "aksent": "premade"}]
    return tanlangan


def main():
    if not KEY:
        print("ELEVENLABS_API_KEY yoʻq"); return 1
    raw = open(DATA, encoding="utf-8").read()
    items = {it["id"]: it for it in json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]}
    os.makedirs(OUT, exist_ok=True)
    if os.environ.get("ELEVEN_OVOZ"):
        ovozlar = [{"id": v.strip(), "nom": v.strip(), "jins": "male", "aksent": "tanlangan"}
                   for v in os.environ["ELEVEN_OVOZ"].split(",") if v.strip()]
    else:
        ovozlar = ovozlar_tanla()
    if os.environ.get("FAQAT_ARABCHA", "1") == "1" and all(o["aksent"] == "premade" for o in ovozlar):
        print("Arabcha ovozlar topilmadi (ruxsat yoʻq) — toʻxtadim"); return 1
    json.dump(ovozlar, open(os.path.join(OUT, "ovozlar.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for k, ov in enumerate(ovozlar, 1):
        print("Ovoz", k, ov, flush=True)
        matnlar = [m.strip() for m in os.environ.get("NAMUNA_MATN", "").split("|") if m.strip()] or [items[i]["ar"] for i in NAMUNA]
        for n, matn in enumerate(matnlar, 1):
            body = {"text": matn, "model_id": MODEL}
            if MODEL != "eleven_v3":
                body["voice_settings"] = {"stability": 0.6, "similarity_boost": 0.8}
            audio = req("POST", "/text-to-speech/%s?output_format=mp3_44100_128" % ov["id"], body, raw=True)
            open(os.path.join(OUT, "ovoz%d_%d.mp3" % (k, n)), "wb").write(audio)
    print("Tayyor")


if __name__ == "__main__":
    sys.exit(main())
