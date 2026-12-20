# TilBil — open-source Duolingo-style app to learn Arabic from Uzbek (offline, Android)

Free, offline, open-source language-learning app for Uzbek speakers: **Uzbek → Arabic** (Quranic letters, fusha and everyday Arabic). Code: **MIT**. Lessons and audio: **CC BY 4.0** (letter sounds CC BY-SA 4.0) — see `AUDIO-LICENSE.md`.

**Keywords:** learn Arabic Uzbek, arab tili oʻrganish, Duolingo Uzbek alternative, open source Duolingo clone, Arabic alphabet audio, Arabic letters mp3, harakat, tanwin, Arabic TTS dataset, ElevenLabs Arabic audio, Uzbek Arabic word list, Arabic dialogues A1–B2, offline language app Android WebView.

## What is inside

- **~2,000 Arabic audio files** (`app/src/main/assets/web/audio/`, mp3): 124 letter/harakat sounds recorded by a qari, plus words and dialogue lines; file name = item `id`
- **Lessons** (`data.js`): alphabet, harakat, A1 vocabulary — each item has Arabic (`ar`), vocalised text spoken in audio (`ses`), transliteration (`oq`), Uzbek meaning (`uz`), note (`izoh`)
- **60 dialogues A1–B2+** (`suhbat.js`), Uzbek translations (`tarjima.js`), audio variants (`variantlar.js`)
- App features: honeycomb lesson path, XP, daily streak, hearts, stars, placement test, skip test, CEFR tags, Latin/Cyrillic Uzbek, dictionary, exercise types (intro card, Arabic→Uzbek, Uzbek→Arabic, listening, word order, matching, dialogue listening and sentence building)

## Repository layout

```
app/src/main/assets/web/   the whole app (HTML/CSS/JS in a WebView)
  index.html, app.js, style.css
  data.js       lessons and words
  suhbat.js     dialogues
  audio/        mp3 for every item (audio/<id>.mp3, variants audio/v/<id>.<n>.mp3)
app/src/main/java/         small Android WebView wrapper
tools/                     audio generation (ses_eleven.py), cleaning (temizle/), translation (tarjima/)
ses-arxiv/                 older audio set (archive)
docs/                      roadmap, method notes
.github/workflows/derle.yml  builds the APK on every push → Releases → "son" → TilBil.apk
```

## Build

GitHub Actions builds automatically (fork → push to `main` → *Releases*). Locally: JDK 17 + Gradle 8.7 + Android SDK → `gradle assembleDebug`.

Audio generation needs your own API key as a repository secret (`ELEVENLABS_API_KEY`); no keys are stored in the repo.

## Reuse

- Want a different language pair? Edit `data.js` / `suhbat.js` and regenerate audio with `tools/ses_eleven.py`.
- Need only the Arabic audio dataset? Take `audio/` + `data.js` (id → text mapping).
- Use your own signing key if you publish your own build.

---

**Oʻzbekcha:** TilBil — oʻzbek tilida soʻzlashuvchilar uchun Duolingo uslubidagi, internetsiz ishlaydigan, ochiq kodli (MIT) arab tili oʻrganish ilovasi. Barcha darslar, ~2000 ta arabcha ovoz va kodlar shu yerda — erkin foydalaning.

**Türkçe:** TilBil — Özbekçeden Arapça öğreten, internetsiz, açık kaynak (MIT) Duolingo tarzı uygulama. Tüm dersler, ~2000 Arapça ses dosyası ve kodlar bu depoda.
