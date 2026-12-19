"""Yomon deb belgilangan ovozlar uchun bir nechta variant yaratadi (foydalanuvchi ilovada tanlaydi).

Natija: app/src/main/assets/web/audio/v/<id>.<n>.mp3 va web/variantlar.js
"""
import json, os, re, shutil, sys, time, urllib.error, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bogin_kes import kes, duzla

KEY = os.environ.get("ELEVENLABS_API_KEY", "")
OVOZ = os.environ.get("ELEVEN_OVOZ", "5vgOKWGgEq9TRKRaWSH0")
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WEB = os.path.join(ROOT, "app", "src", "main", "assets", "web")
OUT = os.path.join(WEB, "audio", "v")
HARAKAT = re.compile("[\u064B-\u065F\u0670\u0640]")

V2 = {"stability": 0.9, "similarity_boost": 0.6}
BOGIN = [  # (model, matn shabloni, takror qirqilsinmi, sozlama)
    ("eleven_v3", "{x}، {x}، {x}", True, None),
    ("eleven_v3", "{x}. {x}. {x}.", True, None),
    ("eleven_multilingual_v2", "{x}، {x}، {x}", True, V2),
    ("eleven_multilingual_v2", "{x}", False, V2),
]
SOZ = [
    ("eleven_v3", "{x}", False, None),
    ("eleven_v3", "{x}.", False, None),
    ("eleven_multilingual_v2", "{x}", False, {"stability": 0.8, "similarity_boost": 0.7}),
    ("eleven_turbo_v2_5", "{x}", False, {"stability": 0.8, "similarity_boost": 0.6}),
]


def tts(matn, model, sozlama):
    body = {"text": matn, "model_id": model}
    if sozlama: body["voice_settings"] = sozlama
    if model == "eleven_turbo_v2_5": body["language_code"] = "ar"
    for u in range(4):
        r = urllib.request.Request("https://api.elevenlabs.io/v1/text-to-speech/%s?output_format=mp3_44100_128" % OVOZ,
                                   data=json.dumps(body).encode(), headers={"xi-api-key": KEY, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(r, timeout=120) as resp:
                return resp.read()
        except urllib.error.HTTPError as e:
            print("  xato", e.code, e.read()[:200], flush=True)
            if e.code in (401, 402, 403): raise SystemExit("Kalit/obuna muammosi")
            time.sleep(8 * (u + 1))
    return None


def main():
    raw = open(os.path.join(WEB, "data.js"), encoding="utf-8").read()
    items = {i["id"]: i for i in json.loads(raw[raw.index("{"): raw.rindex("}") + 1])["items"]}
    ids = open(os.path.join(ROOT, "tools", "variant_ids.txt")).read().split()
    os.makedirs(OUT, exist_ok=True)
    natija = {}
    for iid in ids:
        it = items[iid]; x = it["ar"]
        qisqa = len(HARAKAT.sub("", x)) <= 2 and not iid.startswith("h_w_")
        natija[iid] = []
        for n, (model, shablon, qirq, soz) in enumerate(BOGIN if qisqa else SOZ, 1):
            mp3 = os.path.join(OUT, "%s.%d.mp3" % (iid, n))
            d = tts(shablon.format(x=x), model, soz)
            if not d: continue
            open(mp3, "wb").write(d)
            if qirq: kes(mp3)
            duzla(mp3)
            natija[iid].append(str(n)); print("tayyor", iid, n, flush=True)
        q = os.path.join(ROOT, "tools", "temizle", "qori", iid + ".mp3")
        if os.path.exists(q):
            shutil.copy(q, os.path.join(OUT, iid + ".q.mp3")); natija[iid].append("q")
    open(os.path.join(WEB, "variantlar.js"), "w", encoding="utf-8").write(
        "window.TILBIL_VARIANT = " + json.dumps(natija, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    main()
