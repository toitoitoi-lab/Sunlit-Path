import sys,re
src={}
for f in ['CEFR_B1.tsv','CEFR_B2.tsv']:
    for l in open(f):
        i,w,pos,m=l.rstrip('\n').split('\t');src[i]=(w,pos,m)
bad=0;n=0
for fn in sys.argv[1:]:
    for ln,l in enumerate(open(fn),1):
        if not l.strip():continue
        p=l.rstrip('\n').split('\t')
        if len(p)!=4:print(fn,ln,'cols',len(p));bad+=1;continue
        i,en,ja,m=p;n+=1
        w=src[i][0].lower()
        e=en.lower()
        stem=w[:max(3,len(w)-3)] if len(w)>4 else w
        if w not in e and stem not in e and w.replace(' ','-') not in e:
            print('NOWORD',i,w,'|',en);bad+=1
        if re.search(r'[/―～…①-⑩]',en):print('CHAR',i,en);bad+=1
        if ('A:' in en)!=('A：' in ja) or ('B:' in en)!=('B：' in ja):print('AB',i,en,'|',ja);bad+=1
        if not re.search(r'[.!?"]$',en.strip()):print('END',i,en);bad+=1
        if re.search(r'[A-Za-z]{2,}',ja.replace('Kai','')) and not re.search(r'「[^」]*[A-Za-z]',ja):print('JA-EN?',i,ja)
print('rows',n,'bad',bad)
