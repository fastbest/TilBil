"""Dars matnlaridan arabcha ovozlarni ElevenLabs bilan yaratadi.

- Ovozlar app/src/main/assets/web/audio/<id>.mp3 ga yoziladi va omborda saqlanadi
  (matn oʻzgarmasa qayta yaratilmaydi).
- audio/manifest.json: matn xeshi, Whisper eshitgan matn va moslik balli.
- Har bir yangi ovoz Whisper bilan tekshiriladi; mos kelmasa 3 martagacha qayta yaratiladi.
"""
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

KEY = os.environ.get("ELEVENLABS_API_KEY", "")
OVOZ = os.environ.get("ELEVEN_OVOZ", "5vgOKWGgEq9TRKRaWSH0")
OVOZ_AYOL = os.environ.get("ELEVEN_OVOZ_AYOL", "JpgAFkHByDkdB64SHJSU")
MODEL = os.environ.get("ELEVEN_MODEL", "eleven_v3")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
SUHBAT = os.path.join(ROOT, "app", "src", "main", "assets", "web", "suhbat.js")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "web", "audio")
MANIFEST = os.path.join(OUT, "manifest.json")
ISHLOV = "2"  # kesish sozlamasi oʻzgarsa oshiriladi (hammasi qayta yaratiladi)
BUTJET = int(os.environ.get("ELEVEN_BUTJET", "0") or 0)  # bir ishga belgi chegarasi (0 = cheksiz)
SARFLANDI = [0]
HARAKAT = re.compile("[ً-ْٰـ]")


def norm(s):
    s = HARAKAT.sub("", s)
    s = re.sub("[إأآٱ]", "ا", s).replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")
    return re.sub("[^ء-ي]", "", s)


def tts(matn, ovoz=OVOZ):
    if BUTJET and SARFLANDI[0] + len(matn) > BUTJET:
        raise SystemExit("Byudjet tugadi: %d belgi sarflandi" % SARFLANDI[0])
    SARFLANDI[0] += len(matn)
    body = {"text": matn, "model_id": MODEL}
    if MODEL != "eleven_v3":
        body["voice_settings"] = {"stability": 0.6, "similarity_boost": 0.8}
    for urinish in range(5):
        r = urllib.request.Request(
            "https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % ovoz,
            data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(r, timeout=120) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            x = e.read()[:300].decode("utf-8", "ignore")
            print("  xato", e.code, x, flush=True)
            if e.code in (401, 402, 403):
                raise SystemExit("Kalit/obuna muammosi")
            time.sleep(10 * (urinish + 1))
    raise SystemExit("Koʻp xato")


def main():
    if not KEY:
        print("ELEVENLABS_API_KEY yoʻq"); return 1
    raw = open(DATA, encoding="utf-8").read()
    items = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]
    if os.path.exists(SUHBAT):
        sr = open(SUHBAT, encoding="utf-8").read()
        for m in json.loads(sr[sr.index("{"): sr.rindex("}") + 1])["mavzular"]:
            for sb in m["suhbatlar"]:
                items += sb["qatorlar"]
            items.append(m["matn"])
    # Sindarov (oʻzbekcha rahbar gaplari) — tekshiruvsiz
    SD = os.path.join(os.path.dirname(DATA), "sindarov.js")
    if os.path.exists(SD):
        import re as _re
        sdtxt = open(SD, encoding="utf-8").read()
        bloklar = _re.findall(r'(\w+): \[(.*?)\]\s*[,}]', sdtxt[sdtxt.index("var G"):], _re.S)
        for tur, ichi in bloklar:
            for n, gap in enumerate(_re.findall(r'"([^"]+)"', ichi), 1):
                items.append({"id": "sd_%s_%d" % (tur, n), "ar": gap, "ses": gap, "tekshirma": True, "jins": "e"})
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(MANIFEST, encoding="utf-8")) if os.path.exists(MANIFEST) else {}

    from faster_whisper import WhisperModel
    whisper = WhisperModel("small", device="cpu", compute_type="int8")

    yangi = 0
    for it in items:
        ovoz = OVOZ_AYOL if it.get("jins") == "a" else OVOZ
        matn = it.get("ses", it["ar"])
        h = hashlib.sha1((MODEL + ovoz + ISHLOV + matn).encode("utf-8")).hexdigest()[:12]
        mp3 = os.path.join(OUT, it["id"] + ".mp3")
        if man.get(it["id"], {}).get("h") == h and os.path.exists(mp3):
            continue
        eng = None
        suhbat = it["id"].startswith("s") and "_" in it["id"] and it["id"][1].isdigit()
        chegara, urinishlar = (0.75, 2) if suhbat else (0.85, 3)
        if it.get("tekshirma"):
            chegara, urinishlar = 0, 1
        if it.get("harfnom"):
            chegara, urinishlar = 0.6, 3
        for urinish in range(urinishlar):
            raw_mp3 = tts(matn, ovoz)
            tmp = os.path.join(OUT, "_tmp%d.mp3" % urinish)
            try:
              subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "-",
                            "-af", "silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.05,areverse,"
                                   "silenceremove=start_periods=1:start_threshold=-60dB:start_silence=0.20,areverse,"
                                   "adelay=100,apad=pad_dur=0.35,loudnorm=I=-18:TP=-2",
                            "-ac", "1", "-ar", "44100", "-b:a", "64k", tmp], input=raw_mp3, check=True)
            except subprocess.CalledProcessError:
              print("  ffmpeg xatosi, qayta", it["id"], flush=True); continue
            if it.get("tekshirma") and it["id"].startswith("sd_"):
                eshitildi, skor = "", 1.0
            else:
                segs, _ = whisper.transcribe(tmp, language="ar", beam_size=5)
                eshitildi = " ".join(s.text.strip() for s in segs)
                skor = difflib.SequenceMatcher(None, norm(matn), norm(eshitildi)).ratio()
            print("%-14s %.2f | %s | %s" % (it["id"], skor, it["ar"], eshitildi), flush=True)
            if eng is None or skor > eng[0]:
                eng = (skor, tmp, eshitildi)
            if skor >= chegara:
                break
        if eng is None:
            print("  OʻTKAZIB YUBORILDI", it["id"], flush=True); continue
        os.replace(eng[1], mp3)
        for f in os.listdir(OUT):
            if f.startswith("_tmp"):
                os.remove(os.path.join(OUT, f))
        man[it["id"]] = {"h": h, "ar": it["ar"], "eshitildi": eng[2], "skor": round(eng[0], 2)}
        json.dump(man, open(MANIFEST, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        yangi += 1
    past = [k for k, v in man.items() if v.get("skor", 1) < 0.85]
    print("Sarflangan belgi:", SARFLANDI[0])
    print("NATIJA: %d/%d tayyor, %d yangi. Past skor: %s" % (len(man), len(items), yangi, past), flush=True)


if __name__ == "__main__":
    sys.exit(main())
