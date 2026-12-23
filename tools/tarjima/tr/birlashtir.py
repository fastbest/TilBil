#!/usr/bin/env python3
"""tr/*.txt (qisqa yozuv) -> ../qolda/tr_kurs.txt  «uz|tr» . Sanoq mos kelmasa toʻxtaydi."""
import json,re,subprocess,os,sys
D=os.path.dirname(os.path.abspath(__file__)); W=os.path.join(D,'..','..','..','app/src/main/assets/web/')
J=json.loads(subprocess.check_output(['node','-e',"global.window={};const fs=require('fs');for(const f of ['data.js','suhbat.js','qollanma.js'])eval(fs.readFileSync(process.argv[1]+f,'utf8'));console.log(JSON.stringify([window.TILBIL_DATA.items,window.TILBIL_SUHBAT.mavzular]))",W]))
items,mav=J; out={}; bad=0
def put(k,v,src):
    global bad
    v=v.strip()
    if not v: print('BOʻSH',src,k); bad+=1; return
    if k in out and out[k]!=v: print('ZIDDIYAT',src,k,'=>',out[k],'/',v); return
    out[k]=v
g={}
for i in items:
    p=i['id'].split('_')[0]
    if p=='h' or (p=='r' and i['uz'].isdigit()): continue
    g.setdefault(p,[]).append(i['uz'])
GAP=[]
def qatorlar(f):
    p=os.path.join(D,f)
    if not os.path.exists(p): return
    for l in open(p,encoding='utf-8'):
        l=l.rstrip('\n')
        if l and l[0]!='#': yield l.split('|')
for p in qatorlar('soz.txt'):
    u=g.pop(p[0],None)
    if u is None or len(u)!=len(p)-1: print('SANOQ',p[0],len(p)-1,u and len(u)); bad+=1; continue
    for a,b in zip(u,p[1:]): put(a,b,p[0])
if g: print('QOLDI',list(g))
S={}
for m in mav:
    S[m['id'][1:]+'_m']=[m['matn']['uz']]
    for j,s in enumerate(m['suhbatlar']): S[f"{m['id'][1:]}_{j+1}"]=[q['uz'] for q in s['qatorlar']]
for p in qatorlar('suhbat.txt'):
    u=S.pop(p[0],None)
    if u is None or len(u)!=len(p)-1: print('SANOQ',p[0],len(p)-1,u and len(u)); bad+=1; continue
    for a,b in zip(u,p[1:]):
        put(a,b,p[0])
        if p[0].endswith('_m'): # matn gaplari alohida ham kerak
            A,B=[re.split(r'(?<=[.!?])\s+(?=[A-ZА-ЯÇĞİÖŞÜʼÂa-z0-9«])',x) for x in(a,b)]
            if len(A)==len(B):
                for x,y in zip(A,B): GAP.append((x,y))
            else: print('GAP',p[0],len(A),len(B)); print('  ',A); print('  ',B)
if S: print('SUHBAT QOLDI',len(S),list(S)[:6])
K={x['i']:x['k'] for x in json.load(open(os.path.join(D,'..','kalitlar.json')))}
# boʻgʻinlar va harf nomlari turkcha yozuvda
LAT=(('sh','ş'),('Sh','Ş'),('gʻ','ğ'),('Gʻ','Ğ'),('j','c'),('J','C'),('x','ḫ'),('X','Ḫ'),('q','ḳ'),('Q','Ḳ'))
def lat(s):
    for a,b in LAT: s=s.replace(a,b)
    return s
for i in items:
    if i['id'][:2]=='h_' and (i.get('harfnom') or re.fullmatch(r'\S{1,4}',i['uz'])) and i['uz'] not in out and i['uz'] not in ('nur','ota','ona','qiz','toj','gul','qoʻl'):
        v=lat(i['uz']).replace('qalin','kalın').replace('ḳalin','kalın').replace('Alif','Elif')
        out[i['uz']]=v
for p in qatorlar('boshqa.txt'):
    if p[0][:1]=='@': p[0]=K[int(p[0][1:])]
    if len(p)!=2: print('FORMAT',p[:2]); bad+=1; continue
    put(p[0],p[1],'boshqa')
for a,b in GAP: out.setdefault(a,b)
open(os.path.join(D,'..','qolda','tr_kurs.txt'),'w',encoding='utf-8').write('\n'.join(k+'|'+v for k,v in out.items())+'\n')
print('tr_kurs',len(out),'xato',bad)
