"""12 yangi ona tili: boʻlim nomlari, odam ismlari, til nomlari, tanlash oynasi va tartib soʻzlari"""
KUR = "ar en tr ru ko de fr es it pt zh ja uz pl fa hi".split()
# tanlash oynasi: [oʻz nomi, «Mening tilim», «Nimani oʻrganasiz?»]
ONA = {
 "es": ["Español", "Mi idioma", "¿Qué quieres aprender?"], "pt": ["Português", "Meu idioma", "O que você quer aprender?"],
 "it": ["Italiano", "La mia lingua", "Che cosa vuoi imparare?"], "fr": ["Français", "Ma langue", "Que veux-tu apprendre ?"],
 "de": ["Deutsch", "Meine Sprache", "Was möchtest du lernen?"], "pl": ["Polski", "Mój język", "Czego chcesz się uczyć?"],
 "hi": ["हिन्दी", "मेरी भाषा", "आप क्या सीखेंगे?"], "ko": ["한국어", "나의 언어", "무엇을 배우시겠어요?"],
 "ja": ["日本語", "私の言語", "何を学びますか？"], "zh": ["中文", "我的语言", "你想学什么？"],
 "fa": ["فارسی", "زبان من", "چه می‌خواهید یاد بگیرید؟"], "ar": ["العربية", "لغتي", "ماذا تريد أن تتعلم؟"]}
# kurs nomlari, KUR tartibida
KURS = {k: dict(zip(KUR, v.split("|"))) for k, v in {
 "es": "Árabe|Inglés|Turco|Ruso|Coreano|Alemán|Francés|Español|Italiano|Portugués|Chino|Japonés|Uzbeko|Polaco|Persa|Hindi",
 "pt": "Árabe|Inglês|Turco|Russo|Coreano|Alemão|Francês|Espanhol|Italiano|Português|Chinês|Japonês|Uzbeque|Polonês|Persa|Hindi",
 "it": "Arabo|Inglese|Turco|Russo|Coreano|Tedesco|Francese|Spagnolo|Italiano|Portoghese|Cinese|Giapponese|Uzbeco|Polacco|Persiano|Hindi",
 "fr": "Arabe|Anglais|Turc|Russe|Coréen|Allemand|Français|Espagnol|Italien|Portugais|Chinois|Japonais|Ouzbek|Polonais|Persan|Hindi",
 "de": "Arabisch|Englisch|Türkisch|Russisch|Koreanisch|Deutsch|Französisch|Spanisch|Italienisch|Portugiesisch|Chinesisch|Japanisch|Usbekisch|Polnisch|Persisch|Hindi",
 "pl": "Arabski|Angielski|Turecki|Rosyjski|Koreański|Niemiecki|Francuski|Hiszpański|Włoski|Portugalski|Chiński|Japoński|Uzbecki|Polski|Perski|Hindi",
 "hi": "अरबी|अंग्रेज़ी|तुर्की|रूसी|कोरियाई|जर्मन|फ़्रेंच|स्पेनिश|इतालवी|पुर्तगाली|चीनी|जापानी|उज़्बेक|पोलिश|फ़ारसी|हिन्दी",
 "ko": "아랍어|영어|튀르키예어|러시아어|한국어|독일어|프랑스어|스페인어|이탈리아어|포르투갈어|중국어|일본어|우즈베크어|폴란드어|페르시아어|힌디어",
 "ja": "アラビア語|英語|トルコ語|ロシア語|韓国語|ドイツ語|フランス語|スペイン語|イタリア語|ポルトガル語|中国語|日本語|ウズベク語|ポーランド語|ペルシア語|ヒンディー語",
 "zh": "阿拉伯语|英语|土耳其语|俄语|韩语|德语|法语|西班牙语|意大利语|葡萄牙语|中文|日语|乌兹别克语|波兰语|波斯语|印地语",
 "fa": "عربی|انگلیسی|ترکی|روسی|کره‌ای|آلمانی|فرانسوی|اسپانیایی|ایتالیایی|پرتغالی|چینی|ژاپنی|ازبکی|لهستانی|فارسی|هندی",
 "ar": "العربية|الإنجليزية|التركية|الروسية|الكورية|الألمانية|الفرنسية|الإسبانية|الإيطالية|البرتغالية|الصينية|اليابانية|الأوزبكية|البولندية|الفارسية|الهندية"}.items()}
# «21_1»: … boʻlganmisan? — joy nomi, KUR tartibida (ar boʻsh)
JOY = {k: dict(zip(KUR[1:], v.split("|"))) for k, v in {
 "es": "en Inglaterra|en Turquía|en Rusia|en Corea|en Alemania|en Francia|en España|en Italia|en Brasil|en China|en Japón|en Uzbekistán|en Polonia|en Irán|en la India",
 "pt": "na Inglaterra|na Turquia|na Rússia|na Coreia|na Alemanha|na França|na Espanha|na Itália|no Brasil|na China|no Japão|no Uzbequistão|na Polônia|no Irã|na Índia",
 "it": "in Inghilterra|in Turchia|in Russia|in Corea|in Germania|in Francia|in Spagna|in Italia|in Brasile|in Cina|in Giappone|in Uzbekistan|in Polonia|in Iran|in India",
 "fr": "en Angleterre|en Turquie|en Russie|en Corée|en Allemagne|en France|en Espagne|en Italie|au Brésil|en Chine|au Japon|en Ouzbékistan|en Pologne|en Iran|en Inde",
 "de": "in England|in der Türkei|in Russland|in Korea|in Deutschland|in Frankreich|in Spanien|in Italien|in Brasilien|in China|in Japan|in Usbekistan|in Polen|im Iran|in Indien",
 "pl": "w Anglii|w Turcji|w Rosji|w Korei|w Niemczech|we Francji|w Hiszpanii|we Włoszech|w Brazylii|w Chinach|w Japonii|w Uzbekistanie|w Polsce|w Iranie|w Indiach",
 "hi": "इंग्लैंड|तुर्की|रूस|कोरिया|जर्मनी|फ़्रांस|स्पेन|इटली|ब्राज़ील|चीन|जापान|उज़्बेकिस्तान|पोलैंड|ईरान|भारत",
 "ko": "영국|튀르키예|러시아|한국|독일|프랑스|스페인|이탈리아|브라질|중국|일본|우즈베키스탄|폴란드|이란|인도",
 "ja": "イギリス|トルコ|ロシア|韓国|ドイツ|フランス|スペイン|イタリア|ブラジル|中国|日本|ウズベキスタン|ポーランド|イラン|インド",
 "zh": "英国|土耳其|俄罗斯|韩国|德国|法国|西班牙|意大利|巴西|中国|日本|乌兹别克斯坦|波兰|伊朗|印度",
 "fa": "انگلستان|ترکیه|روسیه|کره|آلمان|فرانسه|اسپانیا|ایتالیا|برزیل|چین|ژاپن|ازبکستان|لهستان|ایران|هند",
 "ar": "إنجلترا|تركيا|روسيا|كوريا|ألمانيا|فرنسا|إسبانيا|إيطاليا|البرازيل|الصين|اليابان|أوزبكستان|بولندا|إيران|الهند"}.items()}
def toʻrt(t, k):
    """12_20 oʻrganyapman, 18_15 gapira olaman, 19_23 yaxshi emas, 21_1 borganmisan"""
    n, j = KURS[t][k], JOY[t][k]; p = n if t == "de" else n[0].lower() + n[1:]
    un = p[0].lower() in "aeiouhéì"
    if t == "es": r = ("Estoy aprendiendo %s." % p, "Puedo hablar %s." % p, "No hablo bien %s." % p, "¿Has estado alguna vez %s?" % j)
    elif t == "pt": r = ("Estou aprendendo %s." % p, "Eu sei falar %s." % p, "Não falo bem %s." % p, "Você já esteve %s?" % j)
    elif t == "it": r = ("Sto imparando %s%s." % ("l’" if p[0] in "aeiouh" else "lo " if p.startswith("sp") else "il ", p), "So parlare %s." % p, "Non parlo bene %s." % p, "Sei mai stato %s?" % j)
    elif t == "fr": r = ("J’apprends %s%s." % ("l’" if un and p != "hindi" else "le ", p), "Je sais parler %s." % p, "Je ne parle pas bien %s." % p, "Es-tu déjà allé %s ?" % j)
    elif t == "de": r = ("Ich lerne %s." % p, "Ich kann %s sprechen." % p, "Mein %s ist nicht gut." % p, "Warst du schon einmal %s?" % j)
    elif t == "pl":
        g, po = ("hindi", "w hindi") if p == "hindi" else (p + "ego", "po " + p[:-1] + "u")
        r = ("Uczę się %s." % g, "Umiem mówić %s." % po, "Słabo mówię %s." % po, "Czy byłeś kiedyś %s?" % j)
    elif t == "hi": r = ("मैं %s सीख रहा हूँ।" % n, "मैं %s बोल सकता हूँ।" % n, "मेरी %s अच्छी नहीं है।" % n, "क्या तुम कभी %s गए हो?" % j)
    elif t == "ko":
        r = ("저는 %s를 배우고 있어요." % n, "저는 %s를 할 수 있어요." % n, "저는 %s를 잘 못해요." % n, "%s에 가 본 적이 있어요?" % j)
    elif t == "ja": r = ("私は%sを勉強しています。" % n, "私は%sが話せます。" % n, "私の%sは上手ではありません。" % n, "%sに行ったことがありますか？" % j)
    elif t == "zh": r = ("我在学%s。" % n, "我会说%s。" % n, "我的%s说得不好。" % n, "你去过%s吗？" % j)
    elif t == "fa": r = ("دارم %s یاد می‌گیرم." % n, "می‌توانم %s صحبت کنم." % n, "%s‌ام خوب نیست." % n, "تا حالا به %s رفته‌ای؟" % j)
    elif t == "ar": r = ("أنا أتعلم %s." % n, "أستطيع أن أتحدث %s." % n, "لا أتحدث %s جيدًا." % n, "هل سبق أن زرت %s؟" % j)
    return dict(zip(("12_20", "18_15", "19_23", "21_1"), r))
BOLIM = {k: v.split("|") for k, v in {
 "es": "Saludos|Presentaciones|La familia|Los números|Comida y bebida|Colores y objetos|El tiempo y la hora|En casa|De compras|En la ciudad|La vida diaria|Ahora mismo|El pasado|Planes|El clima y comparaciones|La salud|En el restaurante|Trabajo y estudios|Viajes|Negocios|Experiencias y recuerdos|Dar opiniones|Condiciones y consejos|Sentimientos|Noticias|Entrevista de trabajo|Tecnología|Cultura y costumbres",
 "pt": "Cumprimentos|Apresentações|Família|Números|Comida e bebida|Cores e objetos|Horas e dias|Em casa|Compras|Na cidade|Dia a dia|Agora mesmo|O passado|Planos|Clima e comparação|Saúde|No restaurante|Trabalho e estudo|Viagens|Negócios|Experiências e lembranças|Dar opiniões|Condições e conselhos|Sentimentos|Notícias|Entrevista de emprego|Tecnologia|Cultura e costumes",
 "it": "Saluti|Presentazioni|La famiglia|I numeri|Cibo e bevande|Colori e oggetti|Il tempo e l’ora|In casa|Fare acquisti|In città|Vita quotidiana|In questo momento|Il passato|Progetti|Il clima e i confronti|La salute|Al ristorante|Lavoro e studio|Viaggi|Affari|Esperienze e ricordi|Dare opinioni|Condizioni e consigli|Sentimenti|Notizie|Colloquio di lavoro|Tecnologia|Cultura e tradizioni",
 "fr": "Salutations|Se présenter|La famille|Les nombres|Nourriture et boissons|Couleurs et objets|Le temps et l’heure|À la maison|Les achats|En ville|La vie quotidienne|En ce moment|Le passé|Les projets|Météo et comparaison|La santé|Au restaurant|Travail et études|Les voyages|Les affaires|Expériences et souvenirs|Donner son avis|Conditions et conseils|Les sentiments|Les actualités|Entretien d’embauche|La technologie|Culture et coutumes",
 "de": "Begrüßung|Sich vorstellen|Familie|Zahlen|Essen und Trinken|Farben und Dinge|Zeit und Uhrzeit|Zu Hause|Einkaufen|In der Stadt|Alltag|Gerade jetzt|Vergangenes|Pläne|Wetter und Vergleich|Gesundheit|Im Restaurant|Arbeit und Studium|Reisen|Geschäfte|Erfahrungen und Erinnerungen|Meinungen äußern|Bedingungen und Ratschläge|Gefühle|Nachrichten|Vorstellungsgespräch|Technik|Kultur und Bräuche",
 "pl": "Powitania|Poznajmy się|Rodzina|Liczby|Jedzenie i napoje|Kolory i przedmioty|Czas i godziny|W domu|Zakupy|W mieście|Codzienność|W tej chwili|Przeszłość|Plany|Pogoda i porównania|Zdrowie|W restauracji|Praca i nauka|Podróże|Interesy|Doświadczenia i wspomnienia|Wyrażanie opinii|Warunki i rady|Uczucia|Wiadomości|Rozmowa o pracę|Technologia|Kultura i zwyczaje",
 "hi": "अभिवादन|परिचय|परिवार|संख्याएँ|खाना-पीना|रंग और चीज़ें|समय|घर पर|ख़रीदारी|शहर में|रोज़मर्रा का जीवन|इस समय|बीता हुआ समय|योजनाएँ|मौसम और तुलना|स्वास्थ्य|रेस्तराँ में|काम और पढ़ाई|यात्रा|व्यापार|अनुभव और यादें|राय देना|शर्तें और सलाह|भावनाएँ|समाचार|नौकरी का साक्षात्कार|तकनीक|संस्कृति और रीति-रिवाज",
 "ko": "인사|자기소개|가족|숫자|음식과 음료|색깔과 물건|시간|집에서|쇼핑|도시에서|일상생활|지금 이 순간|과거|계획|날씨와 비교|건강|식당에서|일과 공부|여행|사업|경험과 추억|의견 말하기|조건과 조언|감정|뉴스|취업 면접|기술|문화와 풍습",
 "ja": "あいさつ|自己紹介|家族|数字|食べ物と飲み物|色と物|時間|家で|買い物|街で|日常生活|今していること|過去|予定|天気と比較|健康|レストランで|仕事と勉強|旅行|ビジネス|経験と思い出|意見を言う|条件とアドバイス|気持ち|ニュース|就職の面接|テクノロジー|文化と習慣",
 "zh": "问候|自我介绍|家庭|数字|食物和饮料|颜色和物品|时间|在家|购物|在城市里|日常生活|此刻|过去|计划|天气和比较|健康|在餐厅|工作和学习|旅行|做生意|经历和回忆|表达看法|条件和建议|情感|新闻|求职面试|科技|文化和习俗",
 "fa": "سلام و احوال‌پرسی|معرفی|خانواده|عددها|خوراکی و نوشیدنی|رنگ‌ها و وسایل|زمان|در خانه|خرید|در شهر|زندگی روزمره|همین حالا|گذشته|برنامه‌ها|هوا و مقایسه|سلامتی|در رستوران|کار و تحصیل|سفر|تجارت|تجربه‌ها و خاطره‌ها|بیان نظر|شرط و نصیحت|احساسات|خبرها|مصاحبه‌ی شغلی|فناوری|فرهنگ و رسم‌ها",
 "ar": "التحيات|التعارف|العائلة|الأعداد|الطعام والشراب|الألوان والأشياء|الوقت|في البيت|التسوق|في المدينة|الحياة اليومية|الآن|الماضي|الخطط|الطقس والمقارنة|الصحة|في المطعم|العمل والدراسة|السفر|التجارة|تجارب وذكريات|إبداء الرأي|الشرط والنصيحة|المشاعر|الأخبار|مقابلة العمل|التقنية|الثقافة والعادات"}.items()}
ODAM = {t: dict(a="Aziz", s="Sardor", m="Madina", z="Zarina") for t in ("es", "pt", "it", "fr", "de", "pl")}
ODAM.update(hi=dict(a="अज़ीज़", s="सरदोर", m="मदीना", z="ज़रीना"), ko=dict(a="아지즈", s="사르도르", m="마디나", z="자리나"), ja=dict(a="アジズ", s="サルドル", m="マディナ", z="ザリナ"),
            zh=dict(a="阿齐兹", s="萨尔多尔", m="马迪娜", z="扎丽娜"), fa=dict(a="عزیز", s="سردار", m="مدینه", z="زرینه"), ar=dict(a="عزيز", s="ساردور", m="مادينا", z="زارينا"))
# «3-dars», «2-boʻlim» …: {n} oʻrniga raqam
TART = {
 "es": ["Lección {n}", "Diálogo {n}", "Sección {n}", "Nivel {n}"], "pt": ["Lição {n}", "Diálogo {n}", "Seção {n}", "Nível {n}"],
 "it": ["Lezione {n}", "Dialogo {n}", "Sezione {n}", "Livello {n}"], "fr": ["Leçon {n}", "Dialogue {n}", "Section {n}", "Niveau {n}"],
 "de": ["Lektion {n}", "Dialog {n}", "Abschnitt {n}", "Stufe {n}"], "pl": ["Lekcja {n}", "Dialog {n}", "Dział {n}", "Poziom {n}"],
 "hi": ["पाठ {n}", "संवाद {n}", "खंड {n}", "स्तर {n}"], "ko": ["{n}과", "대화 {n}", "{n}단원", "{n}단계"], "ja": ["第{n}課", "会話{n}", "セクション{n}", "レベル{n}"],
 "zh": ["第{n}课", "对话{n}", "第{n}单元", "第{n}级"], "fa": ["درس {n}", "گفت‌وگوی {n}", "بخش {n}", "سطح {n}"], "ar": ["الدرس {n}", "الحوار {n}", "القسم {n}", "المستوى {n}"]}
# inglizchasi yoʻq edi (3 ta) + inglizcha oʻzi
UI3 = ["Uchala vazifani bajarsangiz — katta sandiq va seriya muzlatgichi", "Uchala vazifa bajarildi! Qoʻshimcha: 1 ta seriya muzlatgichi.", "kun dars qilmadingiz, lekin seriya muzlatgichi seriyangizni saqlab qoldi."]
UI3T = {
 "en": ["Complete all three quests for a big chest and a streak freeze", "All three quests done! Bonus: 1 streak freeze.", "days without a lesson, but your streak freeze saved your streak."],
 "es": ["Completa las tres misiones: cofre grande y un congelador de racha", "¡Tres misiones completadas! Extra: 1 congelador de racha.", "días sin lecciones, pero el congelador salvó tu racha."],
 "pt": ["Complete as três missões: baú grande e um congelador de sequência", "Três missões concluídas! Bônus: 1 congelador de sequência.", "dias sem lição, mas o congelador salvou sua sequência."],
 "it": ["Completa le tre missioni: forziere grande e un congelamento della serie", "Tre missioni completate! Extra: 1 congelamento della serie.", "giorni senza lezioni, ma il congelamento ha salvato la tua serie."],
 "fr": ["Termine les trois quêtes : grand coffre et un gel de série", "Trois quêtes terminées ! Bonus : 1 gel de série.", "jours sans leçon, mais le gel a sauvé ta série."],
 "de": ["Schaffe alle drei Aufgaben: große Truhe und ein Serienschutz", "Alle drei Aufgaben geschafft! Bonus: 1 Serienschutz.", "Tage ohne Lektion, aber der Serienschutz hat deine Serie gerettet."],
 "pl": ["Wykonaj trzy zadania: duża skrzynia i zamrożenie serii", "Trzy zadania wykonane! Dodatkowo: 1 zamrożenie serii.", "dni bez lekcji, ale zamrożenie uratowało twoją serię."],
 "hi": ["तीनों काम पूरे करें: बड़ा संदूक और एक सिलसिला-रक्षक पाएँ", "तीनों काम पूरे! बोनस: 1 सिलसिला-रक्षक।", "दिन पाठ नहीं किया, पर सिलसिला-रक्षक ने आपका सिलसिला बचा लिया।"],
 "ko": ["미션 세 개를 모두 완료하면 큰 상자와 연속 학습 보호권을 받아요", "미션 세 개 완료! 보너스: 연속 학습 보호권 1개.", "일 동안 공부하지 않았지만 보호권이 연속 기록을 지켰어요."],
 "ja": ["3つのミッションを全部達成すると、大きな宝箱と連続記録の保護がもらえます", "3つのミッションを達成！ボーナス：連続記録の保護1個。", "日レッスンを休みましたが、保護のおかげで連続記録は守られました。"],
 "zh": ["完成三个任务：获得大宝箱和一个连续保护", "三个任务都完成了！额外奖励：1个连续保护。", "天没有上课，但连续保护保住了你的记录。"],
 "fa": ["هر سه مأموریت را انجام دهید: صندوق بزرگ و یک محافظ زنجیره", "هر سه مأموریت انجام شد! جایزه: ۱ محافظ زنجیره.", "روز درس نخواندید، اما محافظ زنجیره‌تان را حفظ کرد."],
 "ar": ["أكمل المهام الثلاث: صندوق كبير وحماية للسلسلة", "اكتملت المهام الثلاث! مكافأة: حماية واحدة للسلسلة.", "أيام بلا دروس، لكن الحماية حفظت سلسلتك."]}
if __name__ == "__main__":
    for t in KURS:
        assert len(KURS[t]) == 16 and len(JOY[t]) == 15 and len(BOLIM[t]) == 28, (t, len(KURS[t]), len(JOY[t]), len(BOLIM[t]))
    for t in KURS:
        for k in ("en", "es", "it", "tr", "zh", "hi"):
            if k != t: print(t, k, *toʻrt(t, k).values())
