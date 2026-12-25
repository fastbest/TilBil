"""arabcha umumiy darslar uchun manba: id  inglizcha «ruscha»; python3 kor_ar.py [boshi oxiri]"""
import os,sys,io,contextlib
D=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.join(D,"../yangi"),os.path.join(D,"..")]
with contextlib.redirect_stdout(io.StringIO()): import qurish as q
O=[]
for n,u in enumerate(q.U,1):
    O.append(("== u%d"%n,u["nom"]["en"],""))
    for i,g in enumerate((g for d in u["d"] for g in d),1): O.append(("%d_%d"%(n,i),g["en"],g["ru"]))
for n,m in enumerate(q.SU,1):
    O.append(("s%d"%n,m["nom"]["en"],m["nom"]["ru"]))
    if m["boshqa"]: O.append(("s%d_x"%n,m["boshqa"]["nom"]["en"],m["boshqa"]["nom"]["ru"]))
    for g in m["qatorlar"]+m["matn"]: O.append((g["id"],g["en"],g["ru"]))
for n,m in enumerate(q.B2,1):
    O.append(("b%d"%n,m["nom"]["en"],m["nom"]["ru"]))
    for b in ("lugat","suhbat","matn","togri","munozara","yozma"):
        for g in m[b]: O.append((g["id"],g["en"],g["ru"]))
if __name__=="__main__":
    a,b=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,len(O))
    print(len(O)); [print(i,e+(" «%s»"%r if len(e)<16 else "")) for i,e,r in O[a:b]]
