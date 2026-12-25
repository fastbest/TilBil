import json,sys
L=json.load(open("manba.json",encoding="utf-8"))["m"]; a,b=map(int,sys.argv[1:3])
for i in range(a,min(b,len(L))):
    r=L[i]; print(i, r["en"]+("  «"+r["ru"]+"»" if len(r["en"])<16 and r["ru"] else ""))
