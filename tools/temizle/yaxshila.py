import sys, os, glob, torch, torchaudio
from resemble_enhance.enhancer.inference import denoise, enhance
kir, chiq = sys.argv[1], sys.argv[2]
for d in ("tam", "denoise"): os.makedirs(os.path.join(chiq, d), exist_ok=True)
dev = "cpu"
for p in sorted(glob.glob(os.path.join(kir, "*.wav"))):
    dwav, sr = torchaudio.load(p)
    dwav = dwav.mean(0)
    w, s = denoise(dwav, sr, dev)
    torchaudio.save(os.path.join(chiq, "denoise", os.path.basename(p)), w[None].cpu(), s)
    w, s = enhance(dwav, sr, dev, nfe=64, solver="midpoint", lambd=0.9, tau=0.5)
    torchaudio.save(os.path.join(chiq, "tam", os.path.basename(p)), w[None].cpu(), s)
    print("ok", p, flush=True)
