import time, torch, soundfile as sf, os, traceback
from qwen_tts import Qwen3TTSModel
os.makedirs("chiqish", exist_ok=True); torch.set_num_threads(os.cpu_count())
C = "Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice"; V = "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
G = {"en": ("English", ["Good morning! How are you today?", "I get up at seven o'clock.", "Could you help me, please?"]),
     "ru": ("Russian", ["Здравствуйте! Как у вас дела?", "Я встаю в семь часов.", "Вы не могли бы мне помочь?"]),
     "ko": ("Korean", ["안녕하세요! 만나서 반가워요.", "저는 일곱 시에 일어나요.", "좀 도와주시겠어요?"])}
S = {"en": ["Ryan", "Aiden", "Serena"], "ru": ["Ryan", "Serena"], "ko": ["Sohee", "Ryan"]}
D = {"ru": [("erkak", "Взрослый мужчина, носитель русского языка без акцента, спокойный тёплый баритон, чёткая дикция, естественный темп."),
            ("ayol", "Взрослая женщина, носитель русского языка без акцента, приятный ясный голос, чёткая дикция, естественный темп.")],
     "ko": [("erkak", "Adult male native Korean speaker, warm calm voice, clear standard Seoul pronunciation, natural pace.")],
     "en": [("erkak", "Adult male native American English speaker, warm calm voice, very clear diction, natural pace.")]}
def yoz(ism, f):
    t = time.time()
    try:
        w, sr = f(); sf.write("chiqish/%s.wav" % ism, w[0], sr); print(ism, "ses %.1fs, vaqt %.0fs" % (len(w[0]) / sr, time.time() - t), flush=True)
    except Exception: traceback.print_exc()
m = Qwen3TTSModel.from_pretrained(C, device_map="cpu", dtype=torch.float32)
print(m.get_supported_speakers(), m.get_supported_languages(), flush=True)
for til, ss in S.items():
    for s in ss:
        for i, g in enumerate(G[til][1], 1):
            yoz("%s_%s_%d" % (til, s, i), lambda: m.generate_custom_voice(text=g, language=G[til][0], speaker=s))
del m
m = Qwen3TTSModel.from_pretrained(V, device_map="cpu", dtype=torch.float32)
for til, dd in D.items():
    for ism, tavsif in dd:
        for i, g in enumerate(G[til][1], 1):
            yoz("%s_dizayn-%s_%d" % (til, ism, i), lambda: m.generate_voice_design(text=g, language=G[til][0], instruct=tavsif))
