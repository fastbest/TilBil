"""Dars matnlaridan arabcha ovozlarni Gemini TTS (Charon ovozi) bilan yaratadi.

- Ovozlar app/src/main/assets/web/audio/<id>.mp3 ga yoziladi va omborga saqlanadi
  (bir marta yaratiladi, matn oʻzgarmasa qayta yaratilmaydi).
- audio/manifest.json: har bir ovozning matn xeshi, Whisper tekshiruv natijasi.
- Har bir yangi ovoz Whisper bilan tinglanadi; matnga mos kelmasa qayta yaratiladi.
- Bepul limitga yetsa, tayyor boʻlganlarini saqlab toʻxtaydi (keyingi ishga tushishda davom etadi).
"""
import base64
import difflib
import hashlib
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

KEY = os.environ.get("GEMINI_API_KEY", "")
API = "https://generativelanguage.googleapis.com/v1beta"
MODEL = os.environ.get("GEMINI_TTS_MODEL", "gemini-3.8-flash-tts")
OVOZ = "Charon"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "web", "audio")
MANIFEST = os.path.join(OUT, "manifest.json")
VAQT_CHEGARASI = float(os.environ.get("VAQT_DAQIQA", "100")) * 60
BOSHLANISH = time.time()

HARAKAT = re.compile("[ً-ْٰـ]")


def norm(s):
    s = HARAKAT.sub("", s)
    s = re.sub("[إأآٱ]", "ا", s).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub("[^ء-ي]", "", s)


class Limit(Exception):
    pass


def tts(matn):
    body = {"contents": [{"parts": [{"text": matn}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": OVOZ}}}}}
    kutish = 15
    for urinish in range(10):
        if time.time() - BOSHLANISH > VAQT_CHEGARASI:
            raise Limit("vaqt tugadi")
        r = urllib.request.Request("%s/models/%s:generateContent" % (API, MODEL), data=json.dumps(body).encode(),
                                   headers={"x-goog-api-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(r, timeout=180) as resp:
                res = json.loads(resp.read())
            return base64.b64decode(res["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
        except urllib.error.HTTPError as e:
            matn_x = e.read().decode("utf-8", "ignore")
            print("  xato", e.code, matn_x[:160].replace("\n", " "), flush=True)
            if e.code == 429 and ("PerDay" in matn_x or "per day" in matn_x.lower()):
                raise Limit("kunlik limit")
            time.sleep(kutish)
            kutish = min(kutish * 2, 90)
        except Exception as e:
            print("  xato", e, flush=True)
            time.sleep(kutish)
    raise Limit("koʻp xato")


def main():
    if not KEY:
        print("GEMINI_API_KEY yoʻq"); return 1
    raw = open(DATA, encoding="utf-8").read()
    items = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(MANIFEST, encoding="utf-8")) if os.path.exists(MANIFEST) else {}

    from faster_whisper import WhisperModel
    whisper = WhisperModel("small", device="cpu", compute_type="int8")

    yangi = 0
    try:
        for it in items:
            h = hashlib.sha1((MODEL + OVOZ + it["ar"]).encode("utf-8")).hexdigest()[:12]
            mp3 = os.path.join(OUT, it["id"] + ".mp3")
            if man.get(it["id"], {}).get("h") == h and os.path.exists(mp3):
                continue
            eng_yaxshi = None
            for urinish in range(3):
                pcm = tts(it["ar"])
                tmp = os.path.join(OUT, "_tmp.mp3")
                subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-",
                                "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                                       "silenceremove=start_periods=1:start_threshold=-45dB,areverse,"
                                       "adelay=120,apad=pad_dur=0.25,loudnorm=I=-18:TP=-2",
                                "-ar", "24000", "-b:a", "64k", tmp], input=pcm, check=True)
                segs, _ = whisper.transcribe(tmp, language="ar", beam_size=5)
                eshitildi = " ".join(s.text.strip() for s in segs)
                skor = difflib.SequenceMatcher(None, norm(it["ar"]), norm(eshitildi)).ratio()
                print("%-14s %.2f | %s | %s" % (it["id"], skor, it["ar"], eshitildi), flush=True)
                if eng_yaxshi is None or skor > eng_yaxshi[0]:
                    if eng_yaxshi:
                        os.remove(eng_yaxshi[1])
                    yaxshi = os.path.join(OUT, "_best.mp3")
                    os.replace(tmp, yaxshi)
                    eng_yaxshi = (skor, yaxshi, eshitildi)
                if skor >= 0.85:
                    break
                time.sleep(5)
            os.replace(eng_yaxshi[1], mp3)
            man[it["id"]] = {"h": h, "ar": it["ar"], "eshitildi": eng_yaxshi[2], "skor": round(eng_yaxshi[0], 2)}
            json.dump(man, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
            yangi += 1
            time.sleep(6)
    except Limit as e:
        print("TOʻXTADI:", e, flush=True)
    for f in ("_tmp.mp3", "_best.mp3"):
        p = os.path.join(OUT, f)
        if os.path.exists(p):
            os.remove(p)
    tayyor = sum(1 for it in items if it["id"] in man)
    past = [k for k, v in man.items() if v.get("skor", 1) < 0.85]
    print("NATIJA: %d/%d tayyor, %d yangi. Past skor: %s" % (tayyor, len(items), yangi, past), flush=True)


if __name__ == "__main__":
    sys.exit(main())
