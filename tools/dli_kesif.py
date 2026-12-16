"""DLI Arabic Basic Course (kamu malı) – ilk dersleri indirir va Whisper bilan yozuvga oʻgiradi.

Natija: dli/<fayl>.mp3, dli/<fayl>.json (har bir boʻlak: boshi, oxiri, til, matn)
"""
import json
import os
import urllib.parse
import urllib.request

from faster_whisper import WhisperModel

BASE = "https://fsi-language-courses-media.nyc3.cdn.digitaloceanspaces.com/languages-dli/Arabic-Basic/"
FAYLLAR = ["lesson001-side 1.mp3", "lesson001-side 2.mp3",
           "lesson002-side 1.mp3", "lesson002-side 2.mp3",
           "lesson003-side 1.mp3", "lesson003-side 2.mp3",
           "Volume 01.pdf"]
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dli")


def main():
    os.makedirs(OUT, exist_ok=True)
    for f in FAYLLAR:
        p = os.path.join(OUT, f.replace(" ", "_"))
        if not os.path.exists(p):
            print("Yuklanmoqda:", f, flush=True)
            try:
                urllib.request.urlretrieve(BASE + urllib.parse.quote(f), p)
            except Exception as e:
                print("  xato:", e, flush=True)
    model = WhisperModel(os.environ.get("WHISPER", "small"), device="cpu", compute_type="int8")
    for f in sorted(os.listdir(OUT)):
        if not f.endswith(".mp3"):
            continue
        segs, info = model.transcribe(os.path.join(OUT, f), multilingual=True, vad_filter=True,
                                      word_timestamps=True, beam_size=5)
        rows = []
        for s in segs:
            rows.append({"b": round(s.start, 2), "e": round(s.end, 2), "t": s.text.strip(),
                         "w": [[round(w.start, 2), round(w.end, 2), w.word] for w in (s.words or [])]})
        json.dump({"davomiylik": info.duration, "boʻlaklar": rows},
                  open(os.path.join(OUT, f[:-4] + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
        print("Tayyor:", f, round(info.duration), "s,", len(rows), "boʻlak", flush=True)


if __name__ == "__main__":
    main()
