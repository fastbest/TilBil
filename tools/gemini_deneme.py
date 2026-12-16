"""Gemini TTS bilan namunaviy arabcha ovozlar.

Mavjud TTS modelini oʻzi topadi, 3 xil ovoz bilan 6 ta gapni yaratadi.
Natija: gemini/<ovoz>_<n>.mp3
"""
import base64
import json
import os
import subprocess
import sys
import time
import urllib.error
import urllib.request

KEY = os.environ.get("GEMINI_API_KEY", "")
API = "https://generativelanguage.googleapis.com/v1beta"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "gemini")
NAMUNA = ["u1_salom", "u1_kayfa", "u2_uzb", "u3_abii", "u5_uriidmaa", "u4_3"]
OVOZLAR = ["Charon", "Kore", "Orus"]
KOʻRSATMA = "Read aloud in clear Modern Standard Arabic (fusha), calmly and a little slowly, for language learners. Pronounce every short vowel (haraka) exactly as written: "


def req(method, path, body=None):
    r = urllib.request.Request(API + path, data=json.dumps(body).encode() if body else None, method=method,
                               headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
    with urllib.request.urlopen(r, timeout=180) as resp:
        return json.loads(resp.read())


def tts_model():
    nomlar = []
    sahifa = ""
    while True:
        res = req("GET", "/models?pageSize=200" + ("&pageToken=" + sahifa if sahifa else ""))
        nomlar += [m["name"].split("/")[-1] for m in res.get("models", []) if "tts" in m["name"]]
        sahifa = res.get("nextPageToken")
        if not sahifa:
            break
    print("TTS modellari:", nomlar)
    import re
    def ball(n):
        v = re.search(r"(\d+)\.(\d+)", n)
        ver = (int(v.group(1)), int(v.group(2))) if v else (0, 0)
        return (("pro" not in n), ("lite" not in n), ("preview" not in n), ver)
    return sorted(nomlar, key=ball, reverse=True)


def main():
    if not KEY:
        print("GEMINI_API_KEY yoʻq"); return 1
    raw = open(DATA, encoding="utf-8").read()
    items = {it["id"]: it for it in json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]}
    os.makedirs(OUT, exist_ok=True)
    modellar = [os.environ["GEMINI_TTS_MODEL"]] if os.environ.get("GEMINI_TTS_MODEL") else tts_model()
    model = modellar.pop(0)
    print("Model:", model, flush=True)
    for k, ovoz in enumerate(OVOZLAR, 1):
        for n, iid in enumerate(NAMUNA, 1):
            body = {"contents": [{"parts": [{"text": KOʻRSATMA + items[iid]["ar"]}]}],
                    "generationConfig": {"responseModalities": ["AUDIO"],
                                         "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": ovoz}}}}}
            for urinish in range(8):
                try:
                    res = req("POST", "/models/%s:generateContent" % model, body)
                    break
                except urllib.error.HTTPError as e:
                    print("xato", model, e.code, e.read()[:200], flush=True)
                    if e.code in (429, 404, 400) and k == 1 and n == 1 and modellar:
                        model = modellar.pop(0)
                        print("Boshqa model:", model, flush=True)
                        continue
                    time.sleep(20 * (urinish + 1))
            else:
                return 1
            pcm = base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
            mp3 = os.path.join(OUT, "%d_%s_%d.mp3" % (k, ovoz, n))
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-",
                            "-b:a", "96k", mp3], input=pcm, check=True)
            print("tayyor:", mp3, flush=True)
            time.sleep(7)  # bepul limitdan oshmaslik uchun
    print("Tayyor")


if __name__ == "__main__":
    sys.exit(main())
