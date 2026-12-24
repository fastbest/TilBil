"""Qoʻshimcha ona tillari: <til>.txt -> <til>.json  {id: tarjima}. Umumiy darslarga (umumiy.txt, suhbat.json, b2.json) toʻgʻri keladi"""
import collections, json, os, re, sys
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(D, "../yangi"))
import qurish as q
HARF = {"kk": "а-яёәіңғүұқөһ", "ky": "а-яёңөү", "tg": "а-яёӣӯғқҳҷ"}
def qur(til):
    S = {}; x = 0
    for l in open(os.path.join(D, til + ".txt"), encoding="utf-8"):
        m = re.match(r"=(nom|[sb]?\d+)\s+(.*)", l.strip())
        if m: S[m[1]] = [v.strip() for v in m[2].split(" / ")]
        elif l.strip() and l[0] != "#": x += 1; print("FORMAT", l[:50])
    T = {}
    def qoy(joy, bor, kerak):
        nonlocal x
        if len(bor) != len(kerak): x += 1; print(til, joy, "bor", len(bor), "kerak", len(kerak)); [print("   ", a, "|", e) for a, (_, e) in zip(bor, kerak)]; return
        for a, (i, en) in zip(bor, kerak):
            T[i] = a
            if re.search("[^%s\\s.,!?;:()0-9—–-]" % HARF[til], a.lower()): x += 1; print(til, joy, "BELGI", a)
            if en and a.endswith("?") != re.sub(r" \(.*\)$", "", en).endswith("?"): print(til, joy, "savol:", a, "|", en)
    qoy("nom", S["nom"], [("u%d" % n, "") for n in range(1, 29)])
    for n, u in enumerate(q.U, 1): qoy("u%d" % n, S.get(str(n), []), [("%d_%d" % (n, i), g["en"]) for i, g in enumerate((g for d in u["d"] for g in d), 1)])
    for n, m in enumerate(q.SU, 1): qoy("s%d" % n, S.get("s%d" % n, []), [("s%d" % n, "")] + ([("s%d_x" % n, "")] if m["boshqa"] else []) + [(g["id"], g["en"]) for g in m["qatorlar"] + m["matn"]])
    for n, m in enumerate(q.B2, 1): qoy("b%d" % n, S.get("b%d" % n, []), [("b%d" % n, "")] + [(g["id"], g["en"]) for b in ("lugat", "suhbat", "matn", "togri", "munozara", "yozma") for g in m[b]])
    c = collections.Counter(T["%d_%d" % (n, i)].lower() for n, u in enumerate(q.U, 1) for i in range(1, 1 + sum(map(len, u["d"]))) if "%d_%d" % (n, i) in T)
    print(til, "takror:", [a for a in c if c[a] > 1])
    json.dump(T, open(os.path.join(D, til + ".json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0); print(til, len(T), "muammo:", x)
for t in sys.argv[1:] or ["kk", "ky", "tg"]: qur(t)
# --- til nomlari (4 ta gap): oʻrganyapman, gapira olaman, yaxshi emas, borganmisan ---
N = {  # maqsad til: qoz(til, -ша, ел), qir(til, -ча, өлкө), toj(til, mamlakat)
 "tr": ("түрік", "түрікше", "Түркияда", "түрк", "түркчө", "Түркияда", "туркӣ", "Туркия"), "en": ("ағылшын", "ағылшынша", "Англияда", "англис", "англисче", "Англияда", "англисӣ", "Англия"),
 "ru": ("орыс", "орысша", "Ресейде", "орус", "орусча", "Россияда", "русӣ", "Россия"), "ko": ("корей", "корейше", "Кореяда", "корей", "корейче", "Кореяда", "кореягӣ", "Корея"),
 "de": ("неміс", "немісше", "Германияда", "немис", "немисче", "Германияда", "олмонӣ", "Олмон"), "fr": ("француз", "французша", "Францияда", "француз", "французча", "Францияда", "фаронсавӣ", "Фаронса"),
 "es": ("испан", "испанша", "Испанияда", "испан", "испанча", "Испанияда", "испанӣ", "Испания"), "it": ("итальян", "итальянша", "Италияда", "италиян", "италиянча", "Италияда", "итолиёӣ", "Италия"),
 "pt": ("португал", "португалша", "Бразилияда", "португал", "португалча", "Бразилияда", "португалӣ", "Бразилия"), "zh": ("қытай", "қытайша", "Қытайда", "кытай", "кытайча", "Кытайда", "чинӣ", "Чин"),
 "ja": ("жапон", "жапонша", "Жапонияда", "жапон", "жапончо", "Жапонияда", "ҷопонӣ", "Ҷопон"), "uz": ("өзбек", "өзбекше", "Өзбекстанда", "өзбек", "өзбекче", "Өзбекстанда", "ӯзбекӣ", "Ӯзбекистон"),
 "pl": ("поляк", "полякша", "Польшада", "поляк", "полякча", "Польшада", "полякӣ", "Полша"), "fa": ("парсы", "парсыша", "Иранда", "фарс", "фарсча", "Иранда", "форсӣ", "Эрон"), "hi": ("хинди", "хинди тілінде", "Үндістанда", "хинди", "хинди тилинде", "Индияда", "ҳиндӣ", "Ҳиндустон")}
cap = lambda s: s[0].upper() + s[1:]
H = {}
for t, (a, b, c, d, e, f, g, h) in N.items():
    H[t] = {"kk": {"12_20": "Мен %s тілін үйреніп жүрмін." % a, "18_15": "Мен %s сөйлей аламын." % b, "19_23": "Мен %s жақсы сөйлемеймін." % b, "21_1": "%s болып көрдің бе?" % c},
            "ky": {"12_20": "Мен %s тилин үйрөнүп жатам." % d, "18_15": "Мен %s сүйлөй алам." % e, "19_23": "Мен %s жакшы сүйлөй албайм." % e, "21_1": "%s болуп көрдүң беле?" % f},
            "tg": {"12_20": "Ман забони %s меомӯзам." % g, "18_15": "Ман ба %s гап зада метавонам." % g, "19_23": "Ман ба %s хуб гап зада наметавонам." % g, "21_1": "Ту ягон бор дар %s будӣ?" % h}}
json.dump(H, open(os.path.join(D, "til_nomi.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
# --- ingliz, rus, koreys: umumiy roʻyxat boʻyicha maqsad matn ---
sys.path.insert(0, os.path.join(D, ".."))
from okunish import oqilish
KO = {m[1]: [v.strip() for v in m[2].split(" / ")] for m in (re.match(r"=(\d+)\s+(.*)", l.strip()) for l in open(os.path.join(D, "ko_umumiy.txt"), encoding="utf-8")) if m}
UM = {"en": {}, "ru": {}, "ko": {}}
TU = {"en": {"12_20": "I am learning English.", "18_15": "I can speak English.", "19_23": "My English is not good.", "21_1": "Have you ever been to England?"},
      "ru": {"1_18": "У меня всё хорошо.", "12_20": "Я учу русский.", "18_15": "Я могу говорить по-русски.", "19_23": "Я плохо говорю по-русски.", "21_1": "Ты когда-нибудь был в России?"}}
for n, u in enumerate(q.U, 1):
    G = [g for d in u["d"] for g in d]; assert len(KO[str(n)]) == len(G), ("ko", n, len(KO[str(n)]), len(G), list(zip(KO[str(n)], [g["en"] for g in G]))[-6:])
    for i, g in enumerate(G, 1):
        k = "%d_%d" % (n, i); UM["ko"][k] = {"matn": KO[str(n)][i - 1], "oq": oqilish(KO[str(n)][i - 1])}
        if KO[str(n)][i - 1].endswith("?") != g["en"].split(" (")[0].endswith("?"): print("ko savol", k, KO[str(n)][i - 1], g["en"])
        for t in ("en", "ru"): UM[t][k] = {"matn": TU[t].get(k, g[t])}
for t in UM: json.dump(UM[t], open(os.path.join(D, "..", t if t != "en" else "../eng", "umumiy.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=0)
