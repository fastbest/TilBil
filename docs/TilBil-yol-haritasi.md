# TilBil — Geliştirme Yol Haritası

*Duolingo ve benzeri uygulamaların (Busuu, Babbel, Memrise, Drops, LingoDeer, Pimsleur ve Arapça harf uygulamaları) araştırmasına göre hazırlandı. Tarih: 17 Aralık 2026.*

Bu belge iki soruya cevap veriyor:
1. Kullanıcıların bu uygulamalarda **sevdiği** hangi özellikler TilBil'de yok?
2. Kullanıcıların bu uygulamalarda **şikâyet ettiği** hangi şeylerden TilBil'de kaçınmalıyız ya da hangilerini değiştirmeliyiz?

---

## 0. TilBil'in şu anki durumu (v0.7)

**Var olanlar:**

- **Ders yolu ve konular**
  - Bal peteği ders yolu; her bölüm için ilerleme yüzdesi.
  - 49 ders: Alifbo, harekeler ve A1 kelime bölümleri.
  - 60 diyalog konusu (A1–B2+). Diyaloglar ders yoluna gömülü, Duolingo'daki hikâyeler gibi.
- **Alıştırma türleri**
  - Tanıtım, Arapça→Özbekçe, Özbekçe→Arapça, dinleme, kelime dizme, eşleştirme.
  - Diyaloglar için: dinle-çevir, cevabı seç, cümle kur.
- **Oyunlaştırma**
  - XP ve günlük seri.
  - Canlar: 30 dakikada bir yenileniyor, tekrar dersi yapınca +1 can.
  - Yıldızlar (1–3).
- **Seviye**
  - Açılışta seviye belirleme.
  - Atlama testi: 3 hata hakkı var, geçilirse önceki dersler tamamlanmış sayılıyor.
  - CEFR etiketleri.
- **Görünüm**
  - Karanlık mod, 4 vurgu rengi.
  - Latin ve Kiril alfabesi seçeneği.
  - SVG ikonlar; diyaloglarda yüzsüz avatarlar.
- **Diğer**
  - Sözlük (Lug'at) sayfası.
  - İnternetsiz çalışıyor.
  - Profesyonel sesler: erkek ve kadın.

**Yok olanlar** aşağıda öncelik sırasıyla listelendi.

---

## 1. ÖNCELİK 1 — Alışkanlık ve motivasyon (en çok etki eden)

Duolingo'nun en güçlü yanı alışkanlık kazandırması. Sunucu gerektirmeyen her şeyi yapabiliriz.

### 1.1 Günlük hedef
- **Neden:** Duolingo, kullanıcıya daha ilk derse başlamadan bir hedef seçtiriyor. Hedef vermek motivasyonu ve uygulamada kalmayı artırıyor (appcues.com, Duolingo onboarding incelemesi).
- **Ne yapılacak:**
  - Açılışta "Günde ne kadar?" sorusu: 5 / 10 / 15 / 20 dakika (10 / 20 / 30 / 50 XP).
  - Ana ekranda halka şeklinde günlük ilerleme göstergesi.
  - Hedef tamamlanınca kutlama ekranı.
- **Önemli ayrıntı:** Duolingo serinin hedefe bağlı olmasını kaldırdı. Artık **seriyi uzatmak için 1 ders yeterli**, hedef ayrı takip ediliyor. Yüksek hedef seçenler seriyi daha sık kaybediyordu (Duolingo blog, "Improving the streak"). TilBil'de de böyle yapılmalı.

### 1.2 Seri koruyucu (streak freeze) ve tatil modu
- **Neden:** Kaçırılan bir günde seriyi koruyan "Streak Freeze" Duolingo'da çok seviliyor. Aynı anda 2 tane takılmasına izin verilmesi bile aktif kullanıcı sayısını artırmış (Duolingo blog).
- **Kullanıcı şikâyeti:** "Tatil modu yok" en çok istenen eksiklerden biri (Android Authority, 1000 günlük kullanıcı).
- **Ne yapılacak:**
  - En fazla 2 seri koruyucu. XP/elmasla alınıyor ya da görevlerden kazanılıyor.
  - Ayarlarda **"Dam olish rejimi"**: 1–14 gün, seri donar.
  - **Seri onarma:** seri bozulursa 24 saat içinde bir "telafi dersi" ile geri getirme.
  - Para ile satış yok.

### 1.3 Günlük hatırlatma bildirimi
- **Neden:** Duolingo'nun günlük hatırlatmaları hem en etkili hem de en çok eleştirilen özelliği; kullanıcıyı suçlu hissettiren mesajlar eleştiriliyor.
- **Ne yapılacak:**
  - Android'de yerel bildirim; internet gerekmez.
  - Kullanıcı saati kendisi seçer.
  - Mesajlar nazik ve kısa, örneğin "Bugungi 5 daqiqangiz sizni kutyapti".
  - Seri tehlikedeyse akşam bir ek hatırlatma.
  - Bildirim sayısı günde en fazla 2. Kapatmak kolay olmalı.

### 1.4 Günlük görevler ve sandıklar
- **Neden:** Duolingo'da günlük görevler ve ödül sandıkları var; üç günlük görevin hepsini bitirenlere 2025'te daha büyük ödül verilmeye başlandı (Duolingo blog, 2025 özeti).
- **Ne yapılacak:**
  - Her gün 3 görev. Örnekler: "30 XP topla", "1 suhbat dinle", "5 hatasız cevap", "1 tekrar dersi yap".
  - Görevin bitince sandık açılıyor: elmas ya da XP x2 süresi.
  - Aylık özel görev: "Ayda 20 ders", tamamlanınca rozet.

### 1.5 Elmas (iç para birimi)
- Sadece oyun içinde kazanılır, **gerçek parayla satılmaz**. Şikâyetlerin büyük kısmı para ve abonelik baskısı (Trustpilot, Common Sense Media).
- **Harcanacağı yerler:** seri koruyucu, can doldurma, Afsonaviy (efsanevi) seviye girişi.

### 1.6 Başarılar ve rozetler
- **Örnekler:**
  - 7 / 30 / 100 / 365 günlük seri
  - 100 / 500 / 1000 kelime
  - İlk suhbat, tüm Alifbo, A1 tamamlandı
  - 10 hatasız ders
- Profil sayfasında rozet rafı. Seri dönüm noktalarında (7, 30, 100 gün) özel kutlama ekranı.

### 1.7 Ses efektleri ve titreşim
- Duolingo'nun doğru/yanlış sesleri ve kutlama animasyonları markanın parçası.
- **Ne yapılacak:**
  - Doğru, yanlış ve ders sonu efektleri. Kısa, telif sorunu olmayan, kendi ürettiğimiz sesler.
  - Hafif titreşim.
  - Ayarlarda açma/kapama.
  - **Kombo:** art arda 5 doğru cevapta kısa bir kutlama.

---

## 2. ÖNCELİK 1 — Öğrenme kalitesi

Eleştirmenlere göre Duolingo eğlenceli ama dilbilgisi açıklaması zayıf. Bu boşluğu doldurursak TilBil daha iyi olur.

### 2.1 Aralıklı tekrar (SRS) ve "Kelimelerim"
- **Neden:** Memrise'ın en sevilen özelliği: zorlanılan kelime daha sık gelir. Her şeyi eşit tekrar etmekten çok daha etkili (migaku.com).
- **Ne yapılacak:**
  - Her kelime için bir "güç" puanı (0–5), son görülme tarihi ve sonraki tekrar tarihi tutulacak.
  - Sözlük sayfasında güç çubuğu gösterilecek.
  - "Bugün tekrar zamanı gelen 12 kelime" kartı.
  - Takror dersi rastgele değil, bu algoritmaya göre seçilecek.

### 2.2 Hatalarım
- **Neden:** Duolingo'nun Pratik Merkezi'nde geçmiş hataları tekrar etme bölümü var (Duolingo blog, Practice Hub).
- **Ne yapılacak:**
  - Her yanlış cevap kaydedilecek.
  - "Xatolarim" bölümünden sadece hata yapılan sorular çalışılabilecek.
  - Duolingo'da bu ücretli; **TilBil'de ücretsiz** olacak.

### 2.3 Dilbilgisi notları ve "cevabımı açıkla"
- **Neden:** Duolingo'nun "Explain My Answer" özelliği 2026'da herkese ücretsiz açıldı (Duolingo blog). Babbel ve LingoDeer'in de en çok övülen yanı kısa dilbilgisi ipuçları.
- **Kullanıcı şikâyeti:** "Eril/dişil farkını açıklamıyor, gereksiz hata yaptırıyor" (Trustpilot).
- **Ne yapılacak:**
  - Her bölümün başında bir **"Qoʻllanma"** kartı: 3–5 kısa kural, örnek cümleler ve sesler.
  - Konu örnekleri: eril/dişil (ة), هذا/هذه, tanvin, iyelik ekleri (ـي ـكَ ـكِ), ال (şemsî/kamerî harfler), ikil ve çoğul, fiil çekimi, karşılaştırma (أفعل), ما أجمل…
  - Yanlış cevaptan sonra "Nega?" düğmesi: o kurala bağlı kısa açıklama.

### 2.4 Yavaş dinleme
- Pimsleur, Araby gibi uygulamalarda normal ve yavaş hız seçeneği var.
- **Ne yapılacak:** Her ses düğmesinin yanında kaplumbağa düğmesi (0,7x). Ek ses üretmeye gerek yok, oynatma hızı değiştirilecek.

### 2.5 Kelimeye dokununca çeviri
- Duolingo'da cümledeki kelimeye dokununca anlamı çıkıyor (reviewed.com).
- **Ne yapılacak:** Diyalog ve okuma metinlerinde kelimeye dokununca küçük bir balon açılacak: anlamı ve okunuşu.

### 2.6 Yazma alıştırmaları
- Arapça klavyeyle cevap yazma: harekesiz yazılan cevap da kabul edilecek.
- **Dikte:** sesi dinle, Arapça yaz. Mayna gibi uygulamalarda harekeli dikte alıştırması var.
- **Kullanıcı şikâyeti:** Duolingo'nun kuralları sıkılaştırdıktan sonra makul cevapları reddetmesi (Android Authority, Temmuz 2026). TilBil hareke, ة/ه ve ى/ي farklarında esnek olmalı.

### 2.7 Harf yazma (iz sürme) ve harf biçimleri
- **Neden:** Arapça harf uygulamalarının hepsinde parmakla iz sürme ve yazım sırası var; harekelerle birlikte öğretiliyor (App Store: Learn Arabic Script, Write Arabic Alphabet).
- **Ne yapılacak:**
  - Alifbo derslerine **"Harfni yoz"** alıştırması: tuval üzerinde noktalı rehberle iz sürme.
  - Yeni ders: harfin baştaki, ortadaki ve sondaki biçimleri (بـ ـبـ ـب).
  - Harfleri birleştirip kelime kurma.

### 2.8 Bölüm sonu testi ve "Afsonaviy" seviye
- **Neden:** Duolingo'da biten bölüm ipucusuz ve daha zor bir testle "efsanevi" yapılabiliyor; bölüm altın rengine dönüyor (Duolingo blog). Ücretsiz kullanıcılar bunun için elmas ödüyor.
- **Ne yapılacak:** Her bölüm sonunda tekrar noktası (checkpoint). Ayrıca isteğe bağlı Afsonaviy test: blok altına döner, 40 XP verir.

### 2.9 Konuşma pratiği (internetsiz, ilk adım)
- Telaffuz kontrolü ertelenmişti.
- **İlk adım:** "Ovozimni yoz va solishtir". Kullanıcı cümleyi söylerken kaydedilir, sonra kendi sesi ile ana dilli ses art arda çalınır. Yapay zekâ gerektirmez.
- Telefondaki yapay zekâ ileride buna puan verecek.

---

## 3. ÖNCELİK 2 — İçerik ve dinleme

### 3.1 "TilBil Radio" (dinleme modu)
- Duolingo'da DuoRadio adlı kısa dinleme bölümleri var (Duolingo blog).
- **Ne yapılacak:**
  - Diyalog ve okuma metinlerinin elimizdeki seslerinden çalma listesi.
  - Ekran kapalıyken arka planda çalabilmeli: yolda ve işte dinlemek için.
  - **Ek kredi harcanmaz.**

### 3.2 Diyaloglarda rol oynama
- Kullanıcı bir karakteri seçer ("Aziz bo'l"). O karakterin cümlelerinde ses susar, kullanıcı cümleyi söyler ya da seçer.

### 3.3 Okuma metinlerine anlama soruları
- Kitap yöntemindeki doğru/yanlış ve soru-cevap alıştırmaları.
- Seviye 3–4'teki uzun metinlere 3'er soru eklenecek.

### 3.4 Harekeleri gizleme (ileri seviye)
- B1 ve üstünde "Harakatsiz o'qish" seçeneği. Gerçek Arapça metinler harekesiz yazılır.

### 3.5 Yeni kurslar
- Özbekçe → Türkçe ve Özbekçe → İngilizce (planlandığı gibi).

---

## 4. ÖNCELİK 2 — İstatistik ve paylaşma

- **Haftalık XP grafiği**, takvimde günlük aktivite ısı haritası.
- **TilBil puanı:** Duolingo Score benzeri tek bir rakam; CEFR seviyesi ile birlikte gösterilir. Duolingo bu skoru LinkedIn'e ekleme imkânı da sundu.
- **Paylaşma kartı:** "100 günlük seri", "A1 tamamlandı" gibi güzel bir görsel. Telegram ve Instagram'a paylaşılabilir.
- **Ana ekran widget'ı:** seri ve günlük hedef. Duolingo 2025'te hareketli widget'lar ekledi.

---

## 5. ÖNCELİK 3 — Sosyal özellikler (sunucu gerekir)

- **Neden:** Duolingo'ya göre en az bir arkadaşla ortak serisi olan kullanıcının günlük dersi bitirme ihtimali %22 daha yüksek (Duolingo blog, Friend Streak). Ligler ve haftalık sıralama da çok seviliyor.
- **TilBil için:**
  - Arkadaş kodu ile ekleme, ortak seri, haftalık arkadaş görevi.
  - Haftalık lig: 30 kişilik gruplar, yükselme ve düşme.
- **Teknik:** Supabase ya da Telegram bot ile hafif bir sunucu. İnternet yokken uygulama yine çalışmalı.
- **Dürüstlük kuralı:** Sahte kullanıcılarla (bot) lig yapılmayacak.

---

## 6. Şikâyetlerden çıkan "YAPMAYACAKLARIMIZ"

| Duolingo'da şikâyet edilen | TilBil'de karar |
|---|---|
| Reklamlar, ders ortasında reklam (Trustpilot) | **Reklam yok.** |
| Enerji/can sistemi ücretsiz kullanıcıyı cezalandırıyor (G2, App Store) | Can sistemi kalacak ama yumuşak: tekrar dersiyle her zaman kazanılabilir. Ayarlara "Yumshoq rejim" (can kaybı yok) eklenecek. |
| Hatalarla öğrenmeyi cezalandırmak (Trustpilot) | Hatalar "Xatolarim"e gider, ücretsiz tekrar edilir. |
| Kurs güncellemesinde ilerlemenin karışması (Android Authority, Temmuz 2026) | İçerik değişse de kullanıcının ilerlemesi korunur (göç kodu; v0.6'da yapıldı). |
| Seriyi korumak için 1 dakikalık "sahte" dersler (Android Authority) | Seri 1 dersle uzar, ama haftalık özet gerçek öğrenmeyi gösterir: kaç yeni kelime öğrenildi, kaç kelime güçlendi. |
| Suçlu hissettiren bildirimler | Nazik ve az bildirim. |
| Abonelik ve ödeme sorunları | Şimdilik tamamen ücretsiz. İleride ücretli bir şey olursa sadece ek içerik için. |
| Dilbilgisi açıklaması yok | Bölüm başında kural notları (bkz. 2.3). |

---

## 7. Teknik ve yayın işleri

- **Yedekleme:** İlerlemeyi dosyaya kaydet ve geri yükle. Uygulama internetsiz olduğu için telefon değişince ilerleme kaybolmasın.
- **Erişilebilirlik:** Arapça yazı büyüklüğü (3 seviye), yüksek kontrast, harekeleri büyütme.
- **Play Store hazırlığı:** ayrı yayın imza anahtarı, AAB paketi, gizlilik politikası sayfası, mağaza görselleri, uygulama ikonu.
- **Ses paketleri:** APK şu an 30 MB. İçerik artınca seviye 3–4 sesleri isteğe bağlı indirilebilir yapılabilir (Play Asset Delivery).
- **Telefonda yapay zekâ:** Lite ve Pro sürümleri; içerik bankasından alıştırma üretme ve hataları açıklama.

---

## 8. Uygulama sırası (öneri)

| Aşama | İşler | Durum |
|---|---|---|
| **A** | Günlük hedef + halka · seri 1 dersle uzar · ses efektleri ve titreşim · yavaş dinleme · ayarlar (ses, titreşim, yumuşak mod) | ✅ Yapıldı (v0.8) |
| **B** | Elmas · günlük görevler ve sandık · seri koruyucu · tatil modu · seri onarma · rozetler · seri kutlamaları | ✅ Yapıldı (v0.9) |
| **C** | Aralıklı tekrar · Hatalarım · Kelimelerim (güç çubuğu) · kelimeye dokununca çeviri | ✅ Yapıldı (v0.9) |
| **D** | Bölüm başı dilbilgisi notları · "Nega?" açıklaması · bölüm sonu testi · Afsonaviy seviye | ✅ Yapıldı (v0.9) |
| **E** | Günlük hatırlatma bildirimi (Android) · ana ekran widget'ı · ilerleme yedekleme | ✅ Yapıldı (v0.9) |
| **F** | Harf iz sürme · harf biçimleri · Arapça yazma ve dikte · ses kaydet-karşılaştır | ✅ Yapıldı (v0.9) |
| **G** | TilBil Radio · rol oynama · okuma soruları · harekesiz mod · istatistik ve paylaşma kartı | ✅ Yapıldı (v0.9) |
| **H** | Sosyal özellikler (sunucu) · Play Store yayını · yeni kurslar | Bekliyor — senin kararın gerekiyor |

---

## Kaynaklar

- Duolingo blog — Streak, Streak Freeze, Friend Streak, Practice Hub, Legendary, 2025 ürün özeti: https://blog.duolingo.com
- Duolingo onboarding incelemesi: https://goodux.appcues.com/blog/duolingo-user-onboarding
- Android Authority — "8 Duolingo changes I want to see" ve Temmuz 2026 kurs güncellemesi şikâyetleri
- Trustpilot ve G2 Duolingo kullanıcı yorumları (2026)
- Migaku — uygulama karşılaştırması (Memrise SRS): https://migaku.com/blog/language-fun/language-learning-apps-comparison
- App Store: Learn Arabic Script, Write Arabic Alphabet, Araby, Mayna (Arapça harf ve dikte özellikleri)
