import ctypes as C,numpy as np,espeakng_loader as L,sys,json
lib=C.CDLL(L.get_library_path());buf=[]
CB=C.CFUNCTYPE(C.c_int,C.POINTER(C.c_short),C.c_int,C.c_void_p)
def cb(w,n,e):
    if w and n>0: buf.append(np.ctypeslib.as_array(w,shape=(n,)).copy())
    return 0
_cb=CB(cb)
SR=lib.espeak_Initialize(2,0,L.get_data_path().encode(),0);lib.espeak_SetSynthCallback(_cb)
print('sr',SR,'voice',lib.espeak_SetVoiceByName(b'en-us'))
def say(t,rate=120,pitch=50):
    buf.clear();lib.espeak_SetParameter(1,rate,0);lib.espeak_SetParameter(3,pitch,0);b=t.encode()
    lib.espeak_Synth(b,len(b)+1,0,1,0,0x1101 if 0 else 0x101,None,None);lib.espeak_Synchronize()
    return np.concatenate(buf) if buf else np.zeros(1,np.int16)
def trim(x,th=0.012):
    a=np.abs(x.astype(float))/32768;i=np.where(a>th)[0]
    return x[max(0,i[0]-60):i[-1]+200] if len(i) else x[:0]
if __name__=='__main__':
    import wave
    for n,p in dict(s='s',s2='s:',a='a',t='t',i='I',p='p',n='n',n2='n:',m='m:',ng='N:',k='k',e='E',h='h',r='r:',d='d',g='g',b='b',o='0',u='V',l='l:',f='f',ai='eI',j='dZ',oa='oU',ie='aI',ee='i:',orr='o@',z='z',w='w',v='v',oo='U',ooL='u:',y='j',x='ks',ch='tS',sh='S',th='T',thV='D',qu='kw',ou='aU',oi='OI',ue='ju:',er='3:',ar='A@').items():
        x=trim(say('[['+p+']]',90));print(n,p,round(len(x)/SR,3),'peak',np.abs(x).max() if len(x) else 0)
