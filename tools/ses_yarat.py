"""Dars matnlaridan arabcha ovoz fayllarini (MP3) yaratadi.

GitHub Actions'da ishlaydi: Piper TTS (ar_JO-kareem-medium) bilan har bir
so'z/gapni o'qitadi va app/src/main/assets/web/audio/<id>.mp3 qilib saqlaydi.
Tayyor fayllar ses-kesh/ papkasida saqlanadi, matn o'zgarmasa qayta yaratilmaydi.
"""
import hashlib
import json
import os
import shutil
import subprocess
import sys
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "app", "src", "main", "assets", "web", "audio")
KESH = os.path.join(ROOT, "ses-kesh")

VOICE = "ar_JO-kareem-medium"
URL = "https://huggingface.co/rhasspy/piper-voices/resolve/main/ar/ar_JO/kareem/medium/"
TEZLIK = "1.15"  # 1.0 = oddiy; kattaroq = sekinroq (o'rganuvchilar uchun)


def main():
    raw = open(DATA, encoding="utf-8").read()
    data = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
    os.makedirs(KESH, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)

    model = os.path.join(KESH, VOICE + ".onnx")
    for ext in (".onnx", ".onnx.json"):
        p = os.path.join(KESH, VOICE + ext)
        if not os.path.exists(p):
            print("Yuklanmoqda:", VOICE + ext)
            urllib.request.urlretrieve(URL + VOICE + ext, p)

    yangi = 0
    for it in data["items"]:
        kalit = hashlib.sha1((VOICE + TEZLIK + it["ar"]).encode("utf-8")).hexdigest()[:16]
        mp3 = os.path.join(KESH, kalit + ".mp3")
        if not os.path.exists(mp3):
            wav = os.path.join(KESH, "tmp.wav")
            subprocess.run(["piper", "--model", model, "--length_scale", TEZLIK, "--output_file", wav],
                           input=it["ar"].encode("utf-8"), check=True)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav,
                            "-af", "adelay=150|150,apad=pad_dur=0.2",
                            "-ac", "1", "-ar", "22050", "-b:a", "48k", mp3], check=True)
            yangi += 1
        shutil.copy(mp3, os.path.join(OUT, it["id"] + ".mp3"))
    print("Tayyor:", len(data["items"]), "ta ovoz,", yangi, "tasi yangi yaratildi")


if __name__ == "__main__":
    sys.exit(main())
