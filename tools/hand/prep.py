import re,base64,json,glob
D='/home/claude/hwx/ml/package/dist/char-cnn/'
s=open(D+'core.js').read()
core=s[s.index('var BITS_OF'):s.index('// ../../library/src/assetbase.js')]
core=re.sub(r'function expandToInt8\(buf\) \{.*?\n\}\n','',core,flags=re.S)
open('/home/claude/hwx/core.js','w').write(core)
b=lambda f:base64.b64encode(open(D+'options/all/'+f,'rb').read()).decode()
open('/home/claude/hwx/model.js','w').write('var HWM=["%s","%s"];\n'%(b('all-base.q4.bin'),b('all-base.head.bin')))
out=[]
for f in sorted(glob.glob('/home/claude/hwx/src/uji/data/UJIpenchars-w*')):
    w=f[-3:];cur=None;st=None
    for l in open(f,encoding='latin-1'):
        m=re.match(r'\s*\.SEGMENT\s+CHARACTER\s.*"(.)"',l)
        if m:cur=[w,m.group(1),[]];out.append(cur);st=None;continue
        if '.PEN_DOWN' in l:st=[];cur and cur[2].append(st);continue
        if '.PEN_UP' in l:st=None;continue
        m=re.match(r'\s*(-?\d+)\s+(-?\d+)',l)
        if m and st is not None:st.append([int(m.group(1)),int(m.group(2))])
out=[o for o in out if o[2]]
json.dump(out,open('/home/claude/hwx/uji.json','w'));print(len(out),len(set(o[0] for o in out)))
