import json,math,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFont
S=10;EM=54/(1040/2048)
font=ImageFont.truetype('andika0.ttf',int(round(EM*S)))
samp=json.load(open('samp.json'));out={};info={}
def rdp(pts,eps):
    if len(pts)<3:return pts
    a,b=np.array(pts[0]),np.array(pts[-1]);d=b-a;L=np.hypot(*d);dm=0;idx=0
    for i in range(1,len(pts)-1):
        p=np.array(pts[i])-a;dist=abs(d[0]*p[1]-d[1]*p[0])/L if L>0 else np.hypot(*p)
        if dist>dm:dm=dist;idx=i
    if dm>eps:return rdp(pts[:idx+1],eps)[:-1]+rdp(pts[idx:],eps)
    return [pts[0],pts[-1]]
for ch,strokes in samp.items():
    W,H=100*S,150*S;im=Image.new('L',(W,H),0);dr=ImageDraw.Draw(im)
    l,t,r,b=dr.textbbox((0,0),ch,font=font,anchor='ls')
    x=50*S-(l+r)/2;dr.text((x,104*S),ch,font=font,fill=255,anchor='ls')
    a=np.array(im)>127
    din=cv2.distanceTransform(a.astype(np.uint8),cv2.DIST_L2,5);dout=cv2.distanceTransform((~a).astype(np.uint8),cv2.DIST_L2,5)
    sd=cv2.GaussianBlur((din-dout).astype(np.float32),(0,0),2.0);gy,gx=np.gradient(sd)
    ys,xs=np.where(a);info[ch]=dict(x0=xs.min()/S,x1=xs.max()/S,y0=ys.min()/S,y1=ys.max()/S,stroke=float(np.percentile(din[a],95))*2/S)
    res=[]
    for st in strokes:
        if len(st)<=4:
            n,lab,stats,cent=cv2.connectedComponentsWithStats(a.astype(np.uint8))
            best=min(range(1,n),key=lambda i:stats[i][cv2.CC_STAT_AREA]);cx,cy=cent[best]/S
            res.append([[round(cx,1),round(cy-0.6,1)],[round(cx,1),round(cy+0.6,1)]]);continue
        P=np.array(st,dtype=np.float64)*S
        for it in range(400):
            xi=np.clip(P[:,0].round().astype(int),0,W-1);yi=np.clip(P[:,1].round().astype(int),0,H-1)
            g=np.stack([gx[yi,xi],gy[yi,xi]],1);n=np.hypot(g[:,0],g[:,1])[:,None]+1e-6
            P+=g/n*0.6*np.minimum(1,n*3)
            if it%4==0:
                Q=P.copy();Q[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4;P=Q
        P/=S;pts=[list(P[0])]
        for q in P[1:]:
            if math.hypot(q[0]-pts[-1][0],q[1]-pts[-1][1])>0.5:pts.append(list(q))
        pts=rdp(pts,0.35);res.append([[round(q[0],1),round(q[1],1)] for q in pts])
    out[ch]=res
json.dump(out,open('snap.json','w'));json.dump(info,open('ginfo.json','w'))
for ch in out:print(ch,[len(s) for s in out[ch]],{k:round(v,1) for k,v in info[ch].items()})
