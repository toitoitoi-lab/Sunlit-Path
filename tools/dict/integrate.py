"""B1・B2 の辞書に例文・訳・直した意味を入れる。ex/b1_*.tsv・ex/b2_*.tsv を全部読む。何度実行してもよい。"""
import json,glob,re,sys
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
rows={}
for fn in sorted(glob.glob('/home/claude/ex/b[12]_*.tsv')):
    for l in open(fn,encoding='utf-8'):
        if not l.strip():continue
        i,en,ja,m=l.rstrip('\n').split('\t')
        rows[int(i)]=(en,ja,m)
cnt=0
for name in ['CEFR_B1','CEFR_B2']:
    a=s.index('var '+name+'=[')+len('var '+name+'=')
    b=s.index('];',a)+1
    A=json.loads(s[a:b])
    for r in A:
        if r[0] in rows:
            en,ja,m=rows[r[0]]
            r[4]=m;r[5]=en;r[6]=ja;cnt+=1
    s=s[:a]+json.dumps(A,ensure_ascii=False,separators=(',',':'))+s[b:]
open(p,'w',encoding='utf-8').write(s)
print('updated',cnt)
