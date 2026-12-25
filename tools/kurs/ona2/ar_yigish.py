"""ar_1..3.txt (id|arabcha) -> ar_umumiy.json"""
import glob,json,os,sys
D=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,D)
import kor_ar as K
A={}
for f in sorted(glob.glob(os.path.join(D,"ar_[0-9].txt"))):
    for l in open(f,encoding="utf-8"):
        l=l.rstrip("\n")
        if l: a,b=l.split("|"); assert a not in A,a; A[a]=b.strip()
I=[i for i,e,r in K.O if not i.startswith("==")]
y=[i for i in I if not A.get(i)]; o=[i for i in A if i not in I]
print(len(I),len(A),"yoʻq",y[:20],"ortiq",o[:20]); assert not y and not o
E={i:e for i,e,r in K.O}
for i,v in A.items():
    if (E[i].rstrip()[-1:]=="?")!=(v[-1:]=="؟"): print("savol?",i,v,"|",E[i])
json.dump(A,open(os.path.join(D,"ar_umumiy.json"),"w",encoding="utf-8"),ensure_ascii=False,indent=0)
