"""Diyaloglardan olingan yangi soʻz kartalarini data.js ga qoʻshadi (qayta ishga tushirsa ham xavfsiz)."""
import json, re, math, sys

DATA = 'app/src/main/assets/web/data.js'
SRC = 'tools/sozlar.txt'

H = re.compile('[\u064B-\u0652\u0670\u0640]')
def norm(s):
    s = H.sub('', s)
    s = re.sub('[أإآٱ]', 'ا', s).replace('ة', 'ه').replace('ى', 'ي')
    return re.sub(r'[؟،.!?«»:؛"\']', '', s).strip()

def uzfix(s):
    s = re.sub(r"([oOgG])'", lambda m: m.group(1) + 'ʻ', s)
    return s.replace("'", 'ʼ')

# ---------- transliteratsiya (ilovadagi uslubda: ʼ = ʻayn/hamza, x = خ, pauzada oxirgi unli tushadi) ----------
L = {'ب': 'b', 'ت': 't', 'ث': 's', 'ج': 'j', 'ح': 'h', 'خ': 'x', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh',
     'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'ʼ', 'غ': 'gʻ', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
     'ه': 'h', 'و': 'v', 'ي': 'y', 'ء': 'ʼ', 'ؤ': 'ʼ', 'ئ': 'ʼ', 'أ': 'ʼ', 'إ': 'ʼ', 'ة': 't'}
QUYOSH = set('تثدذرزسشصضطظلن')
FATHA, DAMMA, KASRA, SUKUN, SHADDA = '\u064E', '\u064F', '\u0650', '\u0652', '\u0651'
TAN = {'\u064B': 'an', '\u064C': 'un', '\u064D': 'in'}
UNLI = {FATHA: 'a', DAMMA: 'u', KASRA: 'i'}

def soz_oq(w, oxirgi):
    w = w.replace('\u0640', '')
    # harflar + ularning belgilari
    bl = []
    for ch in w:
        if '\u064B' <= ch <= '\u0652' or ch == '\u0670':
            if bl: bl[-1][1].append(ch)
        else:
            bl.append([ch, []])
    out = ''
    i = 0
    # al- artikli
    if len(bl) > 2 and bl[0][0] == 'ا' and bl[1][0] == 'ل':
        if bl[2][0] in QUYOSH and SHADDA in bl[2][1]:
            out = 'a' + L[bl[2][0]] + '-'
            bl[2][1] = [m for m in bl[2][1] if m != SHADDA]
        else:
            out = 'al-'
        i = 2
        if bl[2][0] == 'ا' and KASRA in bl[1][1]: out = 'al-i'; i = 3
    oldingi = ''
    n = len(bl)
    while i < n:
        h, m = bl[i]
        son = i == n - 1
        unli = ''.join(UNLI.get(x, '') for x in m)
        tan = ''.join(TAN.get(x, '') for x in m)
        sh = SHADDA in m
        if h == 'ا':
            if oldingi == 'AN': i += 1; oldingi = ''; continue
            if i == 0: out += unli or ('a' if not m else ''); oldingi = unli
            elif oldingi == 'a' or not m: out += 'a'; oldingi = ''
            else: out += unli
            i += 1; continue
        if h == 'آ': out += ('ʼ' if i else '') + 'aa'; i += 1; continue
        if h == 'ى': out += 'a'; i += 1; continue
        if h in 'أإ' and (i == 0 or out.endswith('-')): out += unli or ''; oldingi = unli; i += 1; continue
        if h == 'ة':
            if son and oxirgi: out += ''
            else: out += 't' + unli + tan
            i += 1; continue
        if h == 'و' and oldingi == 'u' and not unli and not sh: out += 'u'; oldingi = ''; i += 1; continue
        if h == 'ي' and oldingi == 'i' and not unli and not sh: out += 'i'; oldingi = ''; i += 1; continue
        c = L.get(h, '')
        out += c * (2 if sh else 1)
        if son and oxirgi:
            if tan == 'an': out += unli + 'an' if unli else 'an'
            # pauza: qisqa unli / tanvin tushadi
        else:
            out += unli + tan
        oldingi = 'AN' if tan == 'an' else unli
        i += 1
    out = out.replace('aaa', 'aa')
    return out

def oq(ar):
    words = re.sub(r'[؟،.!?«»]', '', ar).split()
    r = []
    for k, w in enumerate(words):
        o = soz_oq(w, k == len(words) - 1)
        if H.sub('', w) == 'الله':
            o = 'llaah' if r and r[-1][-1:] in 'aiu' else 'allaah'
            if r and r[-1][-1:] in 'aiu': r[-1] += o; continue
        elif r and o.startswith('a') and '-' in o[:4] and H.sub('', w).startswith('ال') and r[-1][-1:] in 'aiu':
            r[-1] += o[1:] if o.startswith('al-') else '-' + o[1:]; continue
        r.append(o)
    s = ' '.join(r)
    s = s.replace('al-ziin', 'allaziin').replace('al-zii', 'allazii')
    if ar.strip().endswith('؟'): s += '?'
    if ar.strip().endswith('!'): s += '!'
    return s

# ---------- yuklash ----------
txt = open(DATA, encoding='utf-8').read()
D = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
D['items'] = [x for x in D['items'] if not re.match(r'^w\d+_', x['id'])]
D['units'] = [u for u in D['units'] if not u.get('sozlar')]
for u in D['units']:
    if u.get('qoshimcha'):
        u['darslar'] = u['darslar'][:u['qoshimcha']]
        u.pop('qoshimcha'); u.pop('darsMavzu', None)

bor = {norm(x['ar']) for x in D['items']}
mavzular = {}
tartib = []
takror = []
for line in open(SRC, encoding='utf-8'):
    line = line.strip()
    if not line or line.startswith('#'): continue
    m, ar, uz = line.split('|')[:3]
    k = norm(ar)
    if k in bor: takror.append(ar); continue
    bor.add(k)
    if m not in mavzular: mavzular[m] = []; tartib.append(m)
    mavzular[m].append((ar, uzfix(uz)))

items = []
def darslarga(m):
    l = mavzular[m]; n = len(l)
    soni = max(1, math.ceil(n / 6))
    olcham = [n // soni + (1 if j < n % soni else 0) for j in range(soni)]
    res, p = [], 0
    for o in olcham:
        ids = []
        for ar, uz in l[p:p + o]:
            idx = len([x for x in items if x['id'].startswith('w' + m[1:] + '_')])
            it = {'id': 'w%s_%d' % (m[1:], idx + 1), 'ar': ar, 'oq': oq(ar), 'uz': uz}
            items.append(it); ids.append(it['id'])
        res.append(ids); p += o
    return res

# A1 mavzulari: oʻsha mavzu joylashgan boʻlimga qoʻshiladi
BOLIM_SUHBAT = {"1": ["s1"], "2": ["s2", "s5"], "3": ["s4"], "4": ["s8"], "5": ["s15"], "6": ["s7", "s6"], "7": ["s10", "s11"], "8": ["s3"], "9": ["s9"], "10": ["s12", "s13", "s14"]}
unit_by_id = {str(u['id']): u for u in D['units']}
for uid, ms in BOLIM_SUHBAT.items():
    u = unit_by_id[uid]
    u['qoshimcha'] = len(u['darslar'])
    u['darsMavzu'] = [None] * len(u['darslar'])
    for m in ms:
        if m not in mavzular: continue
        for d in darslarga(m):
            u['darslar'].append(d); u['darsMavzu'].append(m)

SH = json.loads(re.search(r'window\.TILBIL_SUHBAT\s*=\s*(\{.*\});?\s*$', open('app/src/main/assets/web/suhbat.js', encoding='utf-8').read(), re.S).group(1))
cefr_of = {m['id']: m['cefr'] for m in SH['mavzular']}
BOLIMLAR = [["A2", "Kundalik hayot", "#E58A00", "utensils"], ["A2+", "Atrofimizdagi dunyo", "#D9480F", "sun"], ["B1", "Safar va ish", "#1C7ED6", "plane"],
            ["B1+", "Hayot va jamiyat", "#0B7285", "users"], ["B2", "Munozara", "#7048E8", "message-circle"], ["B2+", "Erkin fikr", "#AE3EC9", "sparkles"]]
for c, nom, rang, ikon in BOLIMLAR:
    u = {'id': c, 'nom': nom, 'tavsif': 'Suhbat soʻzlari va dialoglar', 'rang': rang, 'ikon': ikon, 'darslar': [], 'darsMavzu': [], 'cefr': c, 'sozlar': True}
    for m in [x['id'] for x in SH['mavzular'] if x['cefr'] == c]:
        if m in mavzular:
            for d in darslarga(m):
                u['darslar'].append(d); u['darsMavzu'].append(m)
    D['units'].append(u)

D['items'] += items
open(DATA, 'w', encoding='utf-8').write('window.TILBIL_DATA = ' + json.dumps(D, ensure_ascii=False, indent=1) + ';\n')
print('yangi soʻz:', len(items), 'takror (tashlandi):', len(takror), takror)
print('yangi darslar:', sum(len(u['darslar']) - u.get('qoshimcha', 0) for u in D['units'] if u.get('darsMavzu')))
print('belgilar:', sum(len(x['ar']) for x in items))
for x in items[::45]: print(x['ar'], '|', x['oq'], '|', x['uz'])
