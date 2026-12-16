"""Bir xil ovoz bilan turli model/sozlamalarni sinash (masalan «ق» toʻgʻri oʻqilishi uchun).

Natija: variant/<variant>_<id>.mp3
"""
import json
import os
import sys
import urllib.error
import urllib.request

KEY = os.environ.get("ELEVENLABS_API_KEY", "")
OVOZ = os.environ.get("ELEVEN_OVOZ", "5vgOKWGgEq9TRKRaWSH0")
IDS = os.environ.get("IDS", "u6_sayyaara,u5_qahva,u10_qariib").split(",")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "app", "src", "main", "assets", "web", "data.js")
OUT = os.path.join(ROOT, "variant")

VARIANTLAR = {
    "A_hozirgi": {"model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.6, "similarity_boost": 0.8}},
    "B_barqaror": {"model_id": "eleven_multilingual_v2", "voice_settings": {"stability": 0.95, "similarity_boost": 0.5}},
    "C_v3": {"model_id": "eleven_v3"},
    "D_turbo_ar": {"model_id": "eleven_turbo_v2_5", "language_code": "ar", "voice_settings": {"stability": 0.8, "similarity_boost": 0.6}},
}


def main():
    raw = open(DATA, encoding="utf-8").read()
    items = {i["id"]: i for i in json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]}
    os.makedirs(OUT, exist_ok=True)
    for vnom, sozlama in VARIANTLAR.items():
        for iid in IDS:
            body = dict(sozlama, text=items[iid]["ar"])
            r = urllib.request.Request(
                "https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % OVOZ,
                data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
            try:
                with urllib.request.urlopen(r, timeout=120) as resp:
                    open(os.path.join(OUT, "%s_%s.mp3" % (vnom, iid)), "wb").write(resp.read())
                print("tayyor", vnom, iid, flush=True)
            except urllib.error.HTTPError as e:
                print("xato", vnom, iid, e.code, e.read()[:200], flush=True)


if __name__ == "__main__":
    sys.exit(main())
