import glob, json, os
from faster_whisper import WhisperModel
m = WhisperModel("medium", device="cpu", compute_type="int8")
out = {}
for p in sorted(glob.glob("tools/temizle/tahlil/*.mp3")):
    segs, _ = m.transcribe(p, language="ar", word_timestamps=True, vad_filter=False, beam_size=5)
    out[os.path.basename(p)] = [{"s": round(w.start, 2), "e": round(w.end, 2), "w": w.word} for s in segs for w in (s.words or [])]
    print(p, " ".join(w["w"] for w in out[os.path.basename(p)]), flush=True)
json.dump(out, open("tools/temizle/tahlil.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
