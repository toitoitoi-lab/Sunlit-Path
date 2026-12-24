import os,re,json,sys;sys.path.insert(0,'.')
from conv import kana,CMU
idx=open('/home/claude/sunlit-path/index.html',encoding='utf-8').read()
K=dict(p.split(':',1) for p in re.search(r'var KANA="([^"]*)"',idx).group(1).split('|') if ':' in p)
Q=json.load(open('/tmp/qk.json'));sn=open('/home/claude/sunlit-path/sounds.html',encoding='utf-8').read()
SW=sorted({m.group(1).replace('-','').lower() for m in re.finditer(r'W\("([A-Za-z-]+)"',sn)})
app=set()
for t in json.load(open('/tmp/alltx.json')):
    for w in re.findall(r"[A-Za-z\u00C0-\u017F][A-Za-z\u00C0-\u017F']*",t.replace('’',"'")):app.add(w.lower().rstrip("'"))
from collections import Counter
C=Counter()
for t in json.load(open('/tmp/alltx.json')):
    if re.match(r'^[A-Z“].*[.?!]”?$',t) and ' ' in t:
        for w in re.findall(r"[A-Za-z\u00C0-\u017F][A-Za-z\u00C0-\u017F']*",t.replace('’',"'")):C[w.lower().rstrip("'")]+=1
app=(set(C)|set(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'extra_words.txt')).read().split()))-{'gs','mp','rd','saveserver','da','er','g','u','ed'}
SW=[w for w in SW if kana(w)]
allw=set(K)|set(Q)|app

T={};miss=[]
for w in sorted(allw):
    k=kana(w)
    if k is None and w.endswith("'s") and kana(w[:-2]):
        b=kana(w[:-2]);k=b[:-1]+'ツ' if b.endswith('ト') else (b+'ィズ' if False else b+('イズ' if re.search('(s|x|z|ch|sh)$',w[:-2]) else 'ス' if re.search('[ckfp]$',w[:-2]) else 'ズ'))
    if k is None:
        k=K.get(w) or Q.get(w)
        if w in app and not k:miss.append(w)
        elif k:T[w]=k;continue
        else:continue
    T[w]=k
json.dump({'T':T,'app':sorted(app),'miss':miss,'SW':SW,'Q':sorted(Q)},open('t.json','w'),ensure_ascii=False)
print(len(T),'app',len(app),'miss',len(miss),miss[:80]);print('CMUになく前のまま',[ (w,T[w]) for w in sorted(app) if w in T and w not in CMU][:80])

# つなげる時の音の手がかり：読みの終わりの字と本当の終わりの音がちがう語（語の終わりが母音なのに「ト」「ク」など／th の「ズ」）
F=lambda w:[re.sub(r'\d','',x) for x in CMU[w][0]]
V={'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
R='クグスズトドンブプムルフヴシュチジ'
nl=[w for w in T if (w not in CMU and not w.endswith("'s") and not re.search('(ed|er|est|ing|s)$',w)) or (w in CMU and F(w)[-1] in V and re.search('[クグスズトドンブプムルフヴチジ]$|シュ$',T[w]))]
print('母音で終わる・つながない',len(nl),nl)
json.dump({'T':T,'nl':nl,'app':sorted(app)},open('t.json','w'),ensure_ascii=False)
json.dump(C.most_common(),open('freq.json','w'))
