import glob, os, librosa
from faster_whisper import WhisperModel
m = WhisperModel("small", device="cpu", compute_type="int8")
with open("chiqish/tekshiruv.txt", "w") as o:
    for f in sorted(glob.glob("chiqish/*.wav")):
        s, i = m.transcribe(librosa.load(f, sr=16000)[0], language=os.path.basename(f)[:2]); o.write("%s\t%.1f\t%s\n" % (os.path.basename(f), i.duration, " ".join(x.text.strip() for x in s)))
print(open("chiqish/tekshiruv.txt").read())
