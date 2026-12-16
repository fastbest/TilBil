"""Chatterbox Multilingual bilan namunaviy arabcha ovozlar (sinov uchun).

Har bir gap ikki xil yaratiladi: harakatli (h) va harakatsiz (y) matn bilan.
Natija: ses-deneme/*.mp3
"""
import json
import os
import re
import subprocess

import torch

_asl_load = torch.load
def _cpu_load(*a, **k):
    k.setdefault("map_location", "cpu")
    return _asl_load(*a, **k)
torch.load = _cpu_load

import torchaudio as ta
from chatterbox.mtl_tts import ChatterboxMultilingualTTS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "ses-deneme")
NAMUNA = ["u1_salom", "u1_kayfa", "u2_uzb", "u3_abii", "u5_uriidmaa", "u4_3"]
HARAKAT = re.compile("[ً-ْٰ]")


def main():
    raw = open(DATA, encoding="utf-8").read()
    data = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
    items = {it["id"]: it for it in data["items"]}
    os.makedirs(OUT, exist_ok=True)
    torch.manual_seed(7)
    model = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    for n, iid in enumerate(NAMUNA, 1):
        ar = items[iid]["ar"]
        for tur, matn in (("h", ar), ("y", HARAKAT.sub("", ar))):
            wav = model.generate(matn, language_id="ar")
            w = os.path.join(OUT, "tmp.wav")
            ta.save(w, wav, model.sr)
            mp3 = os.path.join(OUT, "%d_%s_%s.mp3" % (n, iid, tur))
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", w, "-ac", "1", "-b:a", "64k", mp3], check=True)
            print("tayyor:", mp3, matn)
    os.remove(os.path.join(OUT, "tmp.wav"))


if __name__ == "__main__":
    main()
