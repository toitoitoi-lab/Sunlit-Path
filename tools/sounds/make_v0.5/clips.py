import json,base64,subprocess,wave,numpy as np
from synth import say,trim
P=dict(a='a',e='E',i='I',o='0',u='V',ai='eI',oa='oU',ie='aI',ee='i:',or_='o@',oo='U',ooL='u:',ou='aU',oi='OI',ue='ju:',er='3:',ar='A@')
out={};D={}
for n,p in P.items():
    n=n.rstrip('_');r=[]
    for rate in (230,95):
        x=trim(say('[['+p+']]',rate,62)).astype(float);x=x/np.sqrt((x**2).mean())*4600;pk=np.abs(x).max();x*=min(1,29000/pk)
        f=int(22050*.012);x[:f]*=np.linspace(0,1,f);x[-f*3:]*=np.linspace(1,0,f*3)
        # 高さ（基本周波数）
        m=x[len(x)//3:len(x)//3+2048]-0;ac=np.correlate(m,m,'full')[len(m)-1:];k=np.argmax(ac[60:300])+60
        w=wave.open('t.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(22050);w.writeframes(x.astype(np.int16).tobytes());w.close()
        subprocess.run('ffmpeg -y -loglevel error -i t.wav -c:a libmp3lame -b:a 40k -write_xing 0 -id3v2_version 0 t.mp3',shell=True,check=True)
        r.append(base64.b64encode(open('t.mp3','rb').read()).decode());D.setdefault(n,[]).append((round(len(x)/22050,2),round(22050/k)))
    out[n]=r
json.dump(dict(c=out,d={k:[v[0][0],v[1][0]] for k,v in D.items()}),open('clips.json','w'));print(D,sum(len(a)+len(b) for a,b in out.values())//1024,'KB')
