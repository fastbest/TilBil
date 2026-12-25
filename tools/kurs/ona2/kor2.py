import json,sys
L=json.load(open("manba.json",encoding="utf-8"))["m"]; a,b=map(int,sys.argv[1:3])
print("; ".join("%d %s%s"%(i,L[i]["en"]," «%s»"%L[i]["ru"] if L[i]["ru"] and (L[i]["en"].isascii() and len(L[i]["en"])<14) else "") for i in range(a,min(b,len(L)))))
