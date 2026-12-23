"""Koreyscha matnning lotincha oʻqilishi (talaffuz qoidalari bilan)."""
import re
I = "g kk n d tt r m b pp s ss  j jj ch k t p h".split(" ")
V = "a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i".split()
F = ['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ']
IN = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'
END = {'ㄱ':'k','ㄲ':'k','ㅋ':'k','ㄴ':'n','ㄷ':'t','ㅅ':'t','ㅆ':'t','ㅈ':'t','ㅊ':'t','ㅌ':'t','ㅎ':'t','ㄹ':'l','ㅁ':'m','ㅂ':'p','ㅍ':'p','ㅇ':'ng'}
def soz(w):
    S = [[IN[(ord(c)-0xAC00)//588], (ord(c)-0xAC00)%588//28, F[(ord(c)-0xAC00)%28]] for c in w if '가' <= c <= '힣']
    o = ""
    for i, (a, b, c) in enumerate(S):
        n = S[i+1] if i+1 < len(S) else None
        if n:
            if c.endswith('ㅎ') and n[0] in 'ㄱㄷㅈ': n[0] = {'ㄱ':'ㅋ','ㄷ':'ㅌ','ㅈ':'ㅊ'}[n[0]]; c = c[:-1]
            elif c.endswith('ㅎ') and n[0] in 'ㅇㅅㄴ': c = c[:-1]
            if n[0] == 'ㅎ' and c and c[-1] in 'ㄱㅂㅈㄷㅅ': n[0] = {'ㄱ':'ㅋ','ㅂ':'ㅍ','ㅈ':'ㅊ','ㄷ':'ㅌ','ㅅ':'ㅌ'}[c[-1]]; c = c[:-1]
            if n[0] == 'ㅇ' and c and c != 'ㅇ':
                x = c if c in 'ㄲㅆ' else c[-1]; c = '' if c in 'ㄲㅆ' else c[:-1]
                if n[1] == 20 and x == 'ㅌ': x = 'ㅊ'
                n[0] = x
        if len(c) == 2: c = {'ㄹㄱ':'ㄱ','ㄹㅁ':'ㅁ'}.get(c, c[0])
        if n and c:
            e = END[c]
            if n[0] in 'ㄴㅁ' and e in 'ktp': c = {'k':'ㅇ','t':'ㄴ','p':'ㅁ'}[e]
            if n[0] == 'ㄹ' and e in ('m', 'ng'): n[0] = 'ㄴ'
            if n[0] == 'ㄹ' and e == 'n': c = 'ㄹ'
            if n[0] == 'ㄴ' and c == 'ㄹ': n[0] = 'ㄹ'
        r = I[IN.index(a)]
        if a == 'ㄹ' and i and o.endswith('l'): r = 'l'
        o += r + V[b] + (END[c] if c else '')
    return o
def oqilish(t): return re.sub("[가-힣]+", lambda m: soz(m.group()), t)
