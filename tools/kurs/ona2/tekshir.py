"""a_*.txt: n|es|pt|it|fr|de|pl   b_*.txt: n|zh|ja|ko|hi|fa|ar  -> <til>.json; yetishmaganini aytadi"""
import glob,json,os,re,collections
D=os.path.dirname(os.path.abspath(__file__)); B=json.load(open(os.path.join(D,"manba.json"),encoding="utf-8")); L=B["m"]
G={"a":["es","pt","it","fr","de","pl"],"b":["zh","ja","ko","hi","fa","ar"]}
HARF={"es":"a-záéíóúüñ","pt":"a-záàâãçéêíóôõúü","it":"a-zàèéìíòóù","fr":"a-zàâæçéèêëîïôœùûüÿ","de":"a-zäöüß","pl":"a-ząćęłńóśźż"}
YOZ={"zh":"[\u4e00-\u9fff]","ja":"[\u3040-\u30ff\u4e00-\u9fff]","ko":"[\uac00-\ud7a3]","hi":"[\u0900-\u097f]","fa":"[\u0600-\u06ff]","ar":"[\u0600-\u06ff]"}
T={t:{} for g in G.values() for t in g}; x=0
def kerak(t,r): # shu til uchun kerakmi
    if t=="ar" and not any(k[:2] in("q:","u:","x:") for k in r["k"]) and (r["b"].startswith("ar_") or r["b"] in("hikoya","hksoz","lugat")): return False
    return not all(re.match("q:%s_"%t,k) for k in r["k"])
for g,TL in G.items():
    for f in sorted(glob.glob(os.path.join(D,g+"_*.txt"))):
        for l in open(f,encoding="utf-8"):
            l=l.rstrip("\n")
            if not l.strip() or l[0]=="#": continue
            p=l.split("|"); n=p[0].strip(); p=[v.strip() for v in p[1:]]
            if not n.isdigit() or len(p)!=len(TL) or int(n)>=len(L): x+=1; print("FORMAT",os.path.basename(f),len(p),l[:90]); continue
            n=int(n); r=L[n]
            for t,v in zip(TL,p):
                if v in("-",""):
                    if kerak(t,r): x+=1; print("BOʻSH",n,t)
                    continue
                if n in T[t]: x+=1; print("TAKROR",n,t)
                T[t][n]=v
                if sorted(re.findall(r"\{\w+\}",r["en"]))!=sorted(re.findall(r"\{\w+\}",v)): x+=1; print("{}",n,t,v)
                if re.search("[а-яА-ЯёЁ]",v) and not re.search("[а-яА-Я]",r["en"]): x+=1; print("KIRILL",n,t,v)
                if r["en"].count("\u200b")!=v.count("\u200b"): print("zw",n)
                if (r["en"].strip()[-1:]=="?")!=(v[-1:] in "?？؟") : print("  savol?",n,t,v[:60],"|",r["en"][:60])
for t in T:
    K=[i for i,r in enumerate(L) if kerak(t,r)]; y=[i for i in K if i not in T[t]]
    O=[]
    for i in y:
        if O and O[-1][1]==i-1: O[-1][1]=i
        else: O.append([i,i])
    print(t,len(K)-len(y),"/",len(K),"yetishmaydi:",O[:6])
    J={}
    for i,v in T[t].items():
        for k in L[i]["k"]: J[k]=v
    json.dump(J,open(os.path.join(D,t+".json"),"w",encoding="utf-8"),ensure_ascii=False,indent=0)
print("muammo:",x)
