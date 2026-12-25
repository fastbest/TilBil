"""Dialoglarda soʻzlovchi va tinglovchi jinsi tarjimadagi feʼl/sifat shakliga mosmi"""
import json,re,os,collections
D=os.path.dirname(os.path.abspath(__file__)); W=D+"/../../app/src/main/assets/web/"
s=open(W+"suhbat.js",encoding="utf-8").read(); S=json.JSONDecoder().raw_decode(s[s.index("{"):])[0]
O=json.load(open("/tmp/matnlar.json",encoding="utf-8")); M=json.load(open(D+"/../kurs/ona2/manba.json",encoding="utf-8"))["m"]
K={k:"m:%d"%n for n,r in enumerate(M) for k in r["k"]}; X={t:{x[0]:x[4] for x in O[t]} for t in O}
for n,r in enumerate(M): X["ru"]["m:%d"%n]=r["ru"]; X["en"]["m:%d"%n]=r["en"]
Q=collections.defaultdict(set); joy={}
for m in S["mavzular"]:
    for d in m["suhbatlar"]:
        q=d["qatorlar"]; J={x["k"]:x["jins"] for x in q}
        for i,x in enumerate(q):
            b=[J[k] for k in J if k!=x["k"]]; o=b[0] if len(set(b))==1 else ("e" if b else "?")
            if len(set(b))>1: o="?"
            k=K.get("a:"+x["uz"]); 
            if k: Q[k].add((x["jins"],o)); joy.setdefault(k,x["id"])
T=json.load(open(D+"/../kurs/pl/toliq.json",encoding="utf-8")); J2={"m":"a","z":"a","a":"e","s":"e"}
for blok in T["b2"]:
    q=blok["suhbat"]
    for i,x in enumerate(q):
        b=[y["k"] for y in q if y["k"]!=x["k"]]; Q["k:"+x["id"].split("_",1)[1]].add((J2.get(x["k"],"?"),J2.get(b[0],"?") if b else "?"))
for blok in T["suhbatlar"]:
    q=[x for x in blok["qatorlar"] if x["k"]!="M"]
    for x in q:
        b=[y["k"] for y in q if y["k"]!=x["k"]]; Q["k:"+x["id"].split("_",1)[1]].add((J2.get(x["k"],"?"),J2.get(b[0],"?") if b else "?"))
B={"hi":(r"(ता|रहा|गया|सका|था) हूँ|मैं[^।?!]*था\b|[ँंा-ौ]?ऊँगा|ूँगा", r"(ती|रही|गई|सकी) हूँ|ऊँगी|ूँगी"),"pl":(r"\w+łem\b|\w+łbym\b",r"\w+łam\b|\w+łabym\b"),"pt":(r"\b[Oo]brigado\b|\b(estou|sou|fico|fiquei|estava) (muito |um pouco )?\w+ado\b",r"\b[Oo]brigada\b|\b(estou|sou|fico|fiquei|estava) (muito |um pouco )?\w+ada\b"),
"es":(r"\b(estoy|soy|quedé|Encantad)o?\b[^.]{0,12}\b\w+[aeiou]do\b|Encantado",r"\b(estoy|soy|quedé)\b[^.]{0,12}\b\w+[aeiou]da\b|Encantada"),"it":(r"\b(sono|sarei|ero) (molto |già |anche )?\w+[aeiu]to\b",r"\b(sono|sarei|ero) (molto |già |anche )?\w+[aeiu]ta\b"),
"fr":(r"\b[Jj]e (me |m’|m')?(suis|serais) (très |allé|resté|venu|né)(?!\w*e\b)\w*|Enchanté\b",r"\b[Jj]e (me |m’|m')?(suis|serais) \w+(ée|ie|ue|se|te)\b|Enchantée"),"ru":(r"\b[Яя]\b[^.!?]{0,25}?\b\w+(ал|ел|ил|ыл|ол|ял|лся|ёл|рад|должен|уверен|согласен)\b",r"\b[Яя]\b[^.!?]{0,25}?\b\w*(ала|ела|ила|ыла|ола|яла|лась|шла|рада|должна|уверена|согласна)\b")}
C={"hi":(r"(ते|रहे|गए|सके) हो\b|ओगे|ोगे|तुम[^।?!]*थे\b",r"(ती|रही|गई|सकी) हो\b|ओगी|ोगी|तुम[^।?!]*थीं"),"pl":(r"\w+łeś\b|\w+łbyś\b",r"\w+łaś\b|\w+łabyś\b"),"ru":(r"\b[Тт]ы\b[^.!?]{0,25}?\b\w+(ал|ел|ил|ыл|ял|лся|ёл|должен|рад)\b",r"\b[Тт]ы\b[^.!?]{0,25}?\b\w+(ала|ела|ила|ыла|яла|лась|шла|должна|рада)\b"),"it":(r"\b[Ss]ei (mai |già )?\w+[aiu]to\b",r"\b[Ss]ei (mai |già )?\w+[aiu]ta\b"),"es":(r"Bienvenido\b",r"Bienvenida\b"),"pt":(r"Bem-vindo\b",r"Bem-vinda\b"),"it2":(r"Benvenuto\b",r"Benvenuta\b")}
n=0
for k,v in Q.items():
    for ro,(nom,P) in enumerate((("soʻzlovchi",B),("tinglovchi",C))):
        j={a[ro] for a in v}
        if len(j)>1 or "?" in j: j=j-{"?"}; 
        if len(j)!=1: continue
        j=j.pop()
        for t,(e,a) in P.items():
            m=X[t[:2]].get(k)
            if not m or (ro==1 and any("?"==x[1] for x in v)): continue
            he,ha=re.search(e,m),re.search(a,m)
            if (j=="a" and he and not ha) or (j=="e" and ha and not he): n+=1; print(k,joy.get(k,""),nom,j,t[:2],m[:110],"|",(X["en"].get(k) or "")[:60])
print(n,len(Q))
