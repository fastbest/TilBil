"""Ingliz kursi ovozlari: en/data.js -> en/audio/<id>.mp3 (ElevenLabs).
Ovozlar tools/eng/ovozlar.json da: {"erkak": "...", "ayol": "...", "tezlik": 0.85}"""
import hashlib, json, os, sys, time, urllib.error, urllib.request
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from bogin_kes import duzla
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WEB = os.path.join(ROOT, "app", "src", "main", "assets", "web", "en")
OUT = os.path.join(WEB, "audio"); MAN = os.path.join(OUT, "manifest.json")
KEY = os.environ.get("ELEVENLABS_API_KEY", "")
MODEL = "eleven_multilingual_v2"
def main():
    oz = os.path.join(ROOT, "tools", "eng", "ovozlar.json")
    if not os.path.exists(oz): print("ovozlar.json yoʻq — oʻtkazib yuborildi"); return
    O = json.load(open(oz))
    global MODEL; MODEL = O.get("model", MODEL)
    raw = open(os.path.join(WEB, "data.js"), encoding="utf-8").read()
    D = json.loads(raw[raw.index("{"): raw.rindex("}") + 1])
    kutq = os.path.join(ROOT, "tools", "eng", "ovozsiz.json")  # matni bor, ovozi yoʻq boʻlimlar (qurish.py yozadi)
    if os.path.exists(kutq):
        K = json.load(open(kutq, encoding="utf-8"))
        if K: D["items"] += K; D["units"].append({"darslar": [[x["id"] for x in K]]})
    os.makedirs(OUT, exist_ok=True)
    man = json.load(open(MAN)) if os.path.exists(MAN) else {}
    yangi = 0
    for ui, u in enumerate(D["units"]):
        ovoz = O["erkak"] if ui % 2 == 0 else O["ayol"]
        for dars in u["darslar"]:
            for iid in dars:
                it = next(x for x in D["items"] if x["id"] == iid)
                matn = it.get("ses") or it["ar"]
                h = hashlib.sha1(("%s|%s|%s|%s|%s" % (matn, ovoz, MODEL, O.get("tezlik", 1), O.get("cozish", 1))).encode()).hexdigest()[:12]
                mp3 = os.path.join(OUT, iid + ".mp3")
                if man.get(iid, {}).get("manba") and os.path.exists(mp3): continue
                if man.get(iid, {}).get("h") == h and os.path.exists(mp3): continue
                if MODEL == "eleven_v3": body = {"text": matn, "model_id": MODEL, "voice_settings": {"stability": 0.5}}
                else: body = {"text": matn, "model_id": MODEL, "voice_settings": {"stability": 0.6, "similarity_boost": 0.75, "speed": O.get("tezlik", 1)}}
                for u_ in range(4):
                    r = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % ovoz,
                        data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
                    try:
                        with urllib.request.urlopen(r, timeout=120) as f: d = f.read(); break
                    except urllib.error.HTTPError as e:
                        print("xato", iid, e.code, e.read()[:150], flush=True)
                        if e.code in (401, 402, 403): raise SystemExit(1)
                        time.sleep(6 * (u_ + 1)); d = None
                if not d: continue
                open(mp3, "wb").write(d)
                tz = O.get("cozish", 1)  # qoʻshimcha sekinlashtirish (ovoz balandligi oʻzgarmaydi)
                if tz != 1:
                    import subprocess
                    tmp = mp3 + ".tz.mp3"
                    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", mp3, "-af", "rubberband=tempo=%s:pitch=1:formant=preserved:transients=smooth" % tz,
                                    "-ac", "1", "-ar", "44100", "-b:a", "128k", tmp], check=True)
                    os.replace(tmp, mp3)
                duzla(mp3)
                man[iid] = {"h": h, "matn": matn}; yangi += 1; print("ok", iid, flush=True)
                json.dump(man, open(MAN, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("yangi:", yangi)
if __name__ == "__main__": main()
