"""tuzatish.txt dagi m:<raqam> qatorlarini manbalarga qoʻllaydi (bir necha marta yurgizsa ham boʻladi).
es..pl -> ona2/a_*.txt, zh..fa,ar -> ona2/b_*.txt, kk/ky/tg -> ona/*.txt+json, ru/en -> tools/tarjima/qolda + tarjima.js + manba.json"""
import json,glob,os,re
D=os.path.dirname(os.path.abspath(__file__)); K=D+"/../kurs/"; MF=K+"ona2/manba.json"; JF=D+"/../../app/src/main/assets/web/tarjima.js"
O=json.load(open("/tmp/matnlar.json",encoding="utf-8")); X={t:{x[0]:x[4] for x in O[t]} for t in O}
G={"a":["es","pt","it","fr","de","pl"],"b":["zh","ja","ko","hi","fa","ar"]}; A={}
for q in open(D+"/tuzatish.txt",encoding="utf-8"):
    q=q.rstrip("\n")
    if q and q[0]!="#":
        t,i,y=q.split("|",2)
        if i.startswith("m:"): A[t,int(i[2:])]=y
topildi=set()
for g,T in G.items():
    for f in glob.glob(K+"ona2/"+g+"_*.txt"):
        L=open(f,encoding="utf-8").read().split("\n"); o=list(L)
        for j,l in enumerate(L):
            p=l.split("|")
            if not p[0].strip().isdigit() or len(p)!=7: continue
            n=int(p[0])
            for c,t in enumerate(T,1):
                if (t,n) in A: p[c]=A[t,n]; topildi.add((t,n))
            L[j]="|".join(p)
        if L!=o: open(f,"w",encoding="utf-8").write("\n".join(L)); print("yozildi",os.path.basename(f))
MT=open(MF,encoding="utf-8").read(); M=json.loads(MT)["m"]; MT0=MT; J=open(JF,encoding="utf-8").read(); J0=J
q=lambda s:json.dumps(s,ensure_ascii=False)
F={f:open(f,encoding="utf-8").read() for f in glob.glob(D+"/../tarjima/qolda/*.txt")+glob.glob(K+"ona/*.txt")+glob.glob(K+"ona/*.json")}; F0=dict(F)
for (t,n),y in A.items():
    r=M[n]; uz=[k.split(":",1)[1] for k in r["k"]]
    if t in("en","ru"):
        e=r[t]
        if e==y: topildi.add((t,n)); continue
        for f in F:
            if "qolda" in f:
                L=F[f].split("\n")
                for j,l in enumerate(L):
                    p=l.split("|")
                    if len(p)==3 and p[1]==r["en"] and p[2]==r["ru"]: p[1 if t=="en" else 2]=y; L[j]="|".join(p); topildi.add((t,n))
                F[f]="\n".join(L)
        b=J.index('"%s":{'%t); s=0
        for u in uz:
            a=q(u)+":"+q(e); i=J.find(a,b)
            if i>=0: J=J[:i]+q(u)+":"+q(y)+J[i+len(a):]; s+=1
        if not s: print("tarjima.js da yoʻq",t,n,uz[:1])
        r[t]=y
    elif t in("kk","ky","tg"):
        e=X[t]["m:%d"%n]; c=["kk","ky","tg"].index(t); 
        for f in F: # faqat toʻliq katak mos kelsa (boʻlak almashtirish soʻz ichini buzadi)
            if not re.fullmatch(r"arab\d\.txt",os.path.basename(f)): continue
            L=F[f].split("\n")
            for j,l in enumerate(L):
                p=l.split(" | ")
                if len(p) not in(3,4) or l[:1]=="#": continue
                k=c+len(p)-3
                if p[k].strip()==e and (len(p)==3 or p[0].strip() in uz): p[k]=y; L[j]=" | ".join(p); topildi.add((t,n))
            F[f]="\n".join(L)
if J!=J0: open(JF,"w",encoding="utf-8").write(J)
ind=1 if "\n " in MT[:300] else None
yangi=json.loads(MT); yangi["m"]=M
if yangi!=json.loads(MT): open(MF,"w",encoding="utf-8").write(json.dumps(yangi,ensure_ascii=False,indent=0 if '\n"' in MT[:300] else ind))
for f in F:
    if F[f]!=F0[f]: open(f,"w",encoding="utf-8").write(F[f]); print("yozildi",os.path.basename(f))
print("qoʻllandi",len(topildi),"/",len(A),"topilmadi:",sorted(set(A)-topildi)[:20])
