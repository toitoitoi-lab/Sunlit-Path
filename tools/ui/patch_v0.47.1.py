# v0.47.1：手書きの白いスペースを、枠いっぱいに広げる（広げたとき・スマホを横にしたとき）。Sunlit Path と Sunlit Quest の両方。
import re
def patch(path,strokes,thick,cvsel,boxsel,ver_from,ver_to):
    s=open(path,encoding='utf-8').read()
    assert 'var VERSION="%s"'%ver_from in s,path
    # drawStrokes：白くぬる広さを受け取る
    a='function drawStrokes(ctx,k){ctx.fillStyle="#fff";ctx.fillRect(0,0,LW*k,LH*k);'
    if a in s:
        s=s.replace(a,'function drawStrokes(ctx,k,W,H){W=W||LW;H=H||LH;ctx.fillStyle="#fff";ctx.fillRect(0,0,W*k,H*k);')
    else:
        m=re.search(r'function drawStrokes\(ctx,k\)\{\s*ctx\.fillStyle="#fff";ctx\.fillRect\(0,0,LW\*k,LH\*k\);',s);assert m,path
        s=s[:m.start()]+'function drawStrokes(ctx,k,W,H){W=W||LW;H=H||LH;ctx.fillStyle="#fff";ctx.fillRect(0,0,W*k,H*k);'+s[m.end():]
    i=s.index('function drawStrokes(ctx,k,W,H)');j=s.index('function ',i+10);seg=s[i:j]
    seg2=re.sub(r'for\(var y=(\d+);y<LH;y\+=(\d+)\)\{ctx\.beginPath\(\);ctx\.moveTo\(0,y\*k\);ctx\.lineTo\(LW\*k,y\*k\);ctx\.stroke\(\);\}',r'for(var y=\1;y<H;y+=\2){ctx.beginPath();ctx.moveTo(0,y*k);ctx.lineTo(W*k,y*k);ctx.stroke();}',seg)
    assert seg2!=seg,(path,seg[:400]);s=s[:i]+seg2+s[j:]
    # mountHW：白いスペースを枠いっぱいに。今ある字が全部入る大きさに合わせる
    i=s.index('function mountHW(){');j=s.index('var cu=null;',i)
    new='''function hwExt(){var mx=0,my=0;%s.forEach(function(st){st.p.forEach(function(pt){if(pt[0]>mx)mx=pt[0];if(pt[1]>my)my=pt[1];});});return [Math.max(LW,mx+40),Math.max(LH,my+40)];}
function mountHW(){var box=%s,cv=%s;if(!box||!cv)return;var bw=Math.max(40,box.clientWidth-8),bh=Math.max(40,box.clientHeight-8);
 /* v0.47.1：白いスペースは枠いっぱい。大きさ（k）は、もとの広さ（LW×LH）と今ある字が全部入るように決める。枠が横長・縦長でも、余った所まで書ける */
 var ex=hwExt(),k=Math.max(0.05,Math.min(bw/ex[0],bh/ex[1])),dpr=window.devicePixelRatio||1;
 cv.style.width=bw+"px";cv.style.height=bh+"px";cv.width=Math.floor(bw*dpr);cv.height=Math.floor(bh*dpr);
 var ctx=cv.getContext("2d"),kk=k*dpr;drawStrokes(ctx,kk,bw/k,bh/k);
 '''%(strokes,boxsel,cvsel)
    s=s[:i]+new+s[j:]
    # かき始めたときのぬり直しも、枠いっぱい
    i=s.index('function mountHW(){');j=s.index('function hwImage',i);seg=s[i:j]
    seg2=seg.replace('p:[pos(e)]};%s.push(cu);drawStrokes(ctx,kk);'%strokes,'p:[pos(e)]};%s.push(cu);drawStrokes(ctx,kk,bw/k,bh/k);'%strokes)
    assert seg2!=seg,path;s=s[:i]+seg2+s[j:]
    # 画像にするとき：書いた所まで入れる
    i=s.index('function hwImage(){');j=s.index('return c.toDataURL("image/png");',i)
    seg=s[i:j];seg2=re.sub(r'c\.width=LW;c\.height=LH;drawStrokes\(c\.getContext\("2d"\),1\);','var ex=hwExt();c.width=ex[0];c.height=ex[1];drawStrokes(c.getContext("2d"),1,ex[0],ex[1]);',seg)
    assert seg2!=seg,path;s=s[:i]+seg2+s[j:]
    s=s.replace('var VERSION="%s"'%ver_from,'var VERSION="%s"'%ver_to)
    return s
p='/home/claude/sunlit-path/index.html'
s=patch(p,'S.hw.strokes','S.hw.thick','$("cv")','$("hwc")','v0.47','v0.47.1')
# 向きを変えたとき・広げたときに、もう一度合わせる
if 'window.addEventListener("orientationchange"' not in s:
    s=s.replace('window.addEventListener("resize",function(){if($("cv"))mountHW();});','window.addEventListener("resize",function(){if($("cv"))mountHW();});\nwindow.addEventListener("orientationchange",function(){setTimeout(function(){if($("cv"))mountHW();},300);});',1)
open(p,'w',encoding='utf-8').write(s)
q='/home/claude/sunlit-path/quest.html'
t=patch(q,'T.strokes','T.thick','$("#hc")','$("#hwc")','v0.2.2','v0.2.2')
t=t.replace('window.addEventListener("resize",function(){if($("#hwc"))mountHW();});','window.addEventListener("resize",function(){if($("#hwc"))mountHW();});\nwindow.addEventListener("orientationchange",function(){setTimeout(function(){if($("#hwc"))mountHW();},300);});',1)
open(q,'w',encoding='utf-8').write(t)
print('ok')
