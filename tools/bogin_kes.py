#!/usr/bin/env python3
"""Boʻgʻin/harf ovozlari ElevenLabs'da uch marta aytiladi («بَ، بَ، بَ») — shunda talaffuz aniq chiqadi.
Bu skript ovozdagi oxirgi takrorni qirqib oladi, foydalanuvchi bitta toza «ba» ni eshitadi.

  python3 tools/bogin_kes.py            # data.js dagi barcha takrorli ovozlarni qirqadi
  from bogin_kes import kes; kes(mp3)    # ses_eleven.py ichidan
"""
import json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "app", "src", "main", "assets", "web")


def takrorli(ses):
    """«X، X، X» koʻrinishidagi matn — bitta boʻgʻin uch marta."""
    if not ses: return False
    q = [x.strip() for x in re.split(r"[،.]", ses) if x.strip()]
    return len(q) >= 2 and len(set(q)) == 1


def bolaklar(mp3, shovqin="-35dB", davom=0.1):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", mp3, "-af", "silencedetect=noise=%s:d=%s" % (shovqin, davom), "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", mp3],
                               capture_output=True, text=True).stdout.strip())
    st = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", out)]
    en = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", out)]
    # ovozli boʻlaklar = jimliklar orasidagi joylar
    chegaralar, t = [], 0.0
    jim = sorted(zip(st, en + [dur] * (len(st) - len(en))))
    for s, e in jim:
        if s - t > 0.08: chegaralar.append((t, s))
        t = e
    if dur - t > 0.08: chegaralar.append((t, dur))
    return chegaralar, dur


def kes(mp3):
    b, dur = bolaklar(mp3)
    b = [x for x in b if x[1] - x[0] >= 0.12]
    if len(b) < 2:  # takrorlar orasida qisqa pauza — sezgirroq izlaymiz
        b, dur = bolaklar(mp3, "-28dB", 0.05)
        b = [x for x in b if x[1] - x[0] >= 0.12]
    if len(b) == 1 and b[0][1] - b[0][0] > 0.9:
        # pauzasiz uch takror (bu-bu-bu): ovoz kuchining eng past nuqtasidan boʻlamiz
        a, z = b[0]
        pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", "8000", "-"], capture_output=True).stdout
        import array
        x = array.array("h", pcm); fr = 80  # 10 ms
        rms = [(sum(v * v for v in x[i:i + fr]) / fr) ** 0.5 for i in range(0, len(x) - fr, fr)]
        t2 = a + (z - a) * 2 / 3; lo, hi = int((t2 - (z - a) * 0.15) * 100), int((t2 + (z - a) * 0.15) * 100)
        k = min(range(lo, min(hi, len(rms))), key=lambda i: rms[i])
        b = [(a, k / 100.0), (k / 100.0, z)]
    if len(b) < 2:
        return False  # allaqachon bitta (yoki aniqlab boʻlmadi)
    s, e = b[-1]  # oxirgi takror — tabiiy, tugallangan ohang
    s = max(0.0, s - 0.06); e = min(dur, e + 0.14)
    tmp = mp3 + ".kes.mp3"
    uz = e - s
    subprocess.run(["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-ss", "%.3f" % s, "-t", "%.3f" % uz, "-i", mp3,
                    "-af", "afade=t=in:d=0.01,afade=t=out:st=%.3f:d=0.05,adelay=80:all=1" % max(0, uz - 0.05),
                    "-ac", "1", "-ar", "44100", "-b:a", "64k", tmp], check=True)
    os.replace(tmp, mp3)
    return True


def duzla(mp3, maqsad=-17.0):
    """Ovoz balandligini tenglash: nutq qismining oʻrtacha kuchi ≈ maqsad dBFS (choʻqqi -1 dB dan oshmaydi)."""
    import array, math
    pcm = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", mp3, "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    x = array.array("h", pcm); fr = 160
    r = [math.sqrt(sum(v * v for v in x[i:i + fr]) / fr) / 32768.0 + 1e-9 for i in range(0, len(x) - fr, fr)]
    if not r: return False
    mx = max(r); act = [v for v in r if 20 * math.log10(v / mx) > -25]
    l = 20 * math.log10(math.sqrt(sum(v * v for v in act) / len(act)))
    if abs(l - maqsad) <= 1.5: return False
    tmp = mp3 + ".duz.mp3"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af",
                    "volume=%.2fdB,alimiter=limit=0.89:attack=2:release=40:level=false" % (maqsad - l),
                    "-ac", "1", "-ar", "44100", "-b:a", "96k", tmp], check=True)
    os.replace(tmp, mp3)
    return True


if __name__ == "__main__":
    r = open(os.path.join(WEB, "data.js"), encoding="utf-8").read()
    D = json.loads(r[r.index("{"): r.rindex("}") + 1])
    n = 0
    for it in D["items"]:
        if takrorli(it.get("ses")):
            mp3 = os.path.join(WEB, "audio", it["id"] + ".mp3")
            if os.path.exists(mp3) and kes(mp3):
                n += 1
    print("qirqildi:", n)
