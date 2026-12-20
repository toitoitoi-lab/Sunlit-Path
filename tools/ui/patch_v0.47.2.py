# v0.47.2 / Sunlit Quest v0.2.6：手書き・写真の読み取りを直す
#  1) 読み取りに送る絵を作り直す（横の線なし・字のまわりだけ・線を太くなめらかに・ちょうどよい大きさ）
#  2) 写真は、白黒にして影をならしてから送る
#  3) 読み取った文の、よくある読みちがい（I と l と 1 など）を直す
#  4) 「書けた ▶ 文字にする」を、書く所のすぐ下に大きく置く（手順が分かるように）
# 使い方：python3 tools/ui/patch_v0.47.2.py（v0.47.1 / v0.2.5 の index.html・quest.html に1回だけ）
import io,sys
def load(p): return io.open(p,encoding='utf-8').read()
def save(p,t): io.open(p,'w',encoding='utf-8').write(t)
def rep(t,a,b,n=1):
    assert t.count(a)==n,(a[:70],t.count(a)); return t.replace(a,b)

COMMON = r'''
/* ---- v0.47.2：読み取りに送る絵（手書き） ----
   画面の紙（横の線つき・広い余白）をそのまま送ると、読みちがいが多い。
   字のまわりだけを切り出し、横の線をなくし、線を太くなめらかにして、字の高さをそろえて送る。 */
function inkImage(strokes){
 if(!strokes||!strokes.length)return "";
 var x0=1e9,y0=1e9,x1=-1e9,y1=-1e9,hs=[];
 strokes.forEach(function(st){var a=1e9,b=-1e9;st.p.forEach(function(p){if(p[0]<x0)x0=p[0];if(p[0]>x1)x1=p[0];if(p[1]<y0)y0=p[1];if(p[1]>y1)y1=p[1];if(p[1]<a)a=p[1];if(p[1]>b)b=p[1];});if(b-a>6)hs.push(b-a);});
 hs.sort(function(a,b){return a-b;});
 var hm=hs.length?hs[Math.floor(hs.length/2)]:(y1-y0);hm=Math.max(hm,24);
 var s=Math.max(0.25,Math.min(2.5,72/hm)),pad=48;
 var w=(x1-x0)*s,h=(y1-y0)*s,mx=Math.max(w,h);if(mx>2100){s*=2100/mx;w=(x1-x0)*s;h=(y1-y0)*s;}
 var W=Math.max(420,Math.ceil(w+pad*2)),H=Math.max(180,Math.ceil(h+pad*2)),ox=(W-w)/2-x0*s,oy=(H-h)/2-y0*s;
 var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");
 g.fillStyle="#fff";g.fillRect(0,0,W,H);g.strokeStyle="#000";g.fillStyle="#000";g.lineCap="round";g.lineJoin="round";
 strokes.forEach(function(st){var p=st.p,lw=Math.max(st.w*s,6.5);g.lineWidth=lw;
  if(p.length===1){g.beginPath();g.arc(p[0][0]*s+ox,p[0][1]*s+oy,lw/2,0,6.3);g.fill();return;}
  g.beginPath();g.moveTo(p[0][0]*s+ox,p[0][1]*s+oy);
  for(var i=1;i<p.length-1;i++){var mxp=(p[i][0]+p[i+1][0])/2,myp=(p[i][1]+p[i+1][1])/2;g.quadraticCurveTo(p[i][0]*s+ox,p[i][1]*s+oy,mxp*s+ox,myp*s+oy);}
  var q=p[p.length-1];g.lineTo(q[0]*s+ox,q[1]*s+oy);g.stroke();});
 return c.toDataURL("image/png");}
/* ---- 読み取りに送る絵（写真）：白黒にして、影や紙の色のむらをならす ---- */
function photoForOcr(im){
 try{var m=1600,k=Math.min(1,m/Math.max(im.width,im.height)),W=Math.max(1,Math.round(im.width*k)),H=Math.max(1,Math.round(im.height*k));
  var c=document.createElement("canvas");c.width=W;c.height=H;var g=c.getContext("2d");g.drawImage(im,0,0,W,H);
  var sw=Math.max(8,Math.round(W/24)),sh=Math.max(8,Math.round(H/24)),sm=document.createElement("canvas");sm.width=sw;sm.height=sh;
  var sg=sm.getContext("2d");sg.imageSmoothingEnabled=true;sg.drawImage(c,0,0,sw,sh);
  var bgc=document.createElement("canvas");bgc.width=W;bgc.height=H;var bg=bgc.getContext("2d");bg.imageSmoothingEnabled=true;bg.drawImage(sm,0,0,W,H);
  var d=g.getImageData(0,0,W,H),b=bg.getImageData(0,0,W,H),a=d.data,bb=b.data;
  for(var i=0;i<a.length;i+=4){var v=a[i]*0.3+a[i+1]*0.59+a[i+2]*0.11,u=bb[i]*0.3+bb[i+1]*0.59+bb[i+2]*0.11;
   var r=u>8?v/u:1;/* 紙の明るさを 1 として、字の暗さだけを残す */
   var o=r>=0.94?255:(r<=0.55?0:Math.round((r-0.55)/0.39*255));a[i]=a[i+1]=a[i+2]=o;a[i+3]=255;}
  g.putImageData(d,0,0);return c.toDataURL("image/jpeg",0.88);}catch(e){return "";}}
/* ---- 読み取った文の、よくある読みちがいを直す ----
   直すのは、形が似ていて機械がまちがえやすい字だけ（I・l・1・|、0・O、5・S、rn・m、vv・w）。つづりのまちがいは直さない。
   want（お手本の文）があるときは、その語と「似た字のちがいだけ」の語を、お手本の語にそろえる。 */
function ocrKey(w){return String(w).toLowerCase().replace(/[i1|!]/g,"l").replace(/0/g,"o").replace(/5/g,"s").replace(/rn/g,"m").replace(/vv/g,"w").replace(/[^a-z']/g,"");}
function fixOcr(t,want){
 t=String(t||"").replace(/[\u2018\u2019\u00b4`]/g,"'").replace(/[\u201c\u201d]/g,'"').replace(/[\u3002\uff0e]/g,".").replace(/[\uff0c\u3001]/g,",").replace(/\uff1f/g,"?").replace(/\uff01/g,"!")
  .replace(/[^A-Za-z0-9 .,?!'|\-\n]/g," ").replace(/\s+/g," ").replace(/\s+([.,?!])/g,"$1").replace(/\s*'\s*/g,"'").trim();
 if(!t)return "";
 var ws={};String(want||"").split(/\s+/).forEach(function(x){var b=x.replace(/[.,?!]/g,"");if(b)ws[ocrKey(b)]=b;});
 t=t.split(" ").map(function(tok,i){var m=/^([^A-Za-z0-9|]*)(.*?)([.,?!]*)$/.exec(tok),core=m[2];if(!core)return tok;
  var hit=ws[ocrKey(core)];
  if(hit&&hit.toLowerCase()!==core.toLowerCase())core=hit;
  else if(/^[l1|]$/.test(core))core="I";
  else if(/^[l1|]'(m|ll|ve|d)$/i.test(core))core="I"+core.slice(1);
  return m[1]+core+m[3];}).join(" ");
 return t.replace(/\|/g,"I").replace(/'(?![A-Za-z])/g,"").replace(/(^|[^A-Za-z])'/g,"$1").replace(/\s+/g," ").trim();}
'''

# ================= Sunlit Quest =================
q='quest.html'; t=load(q)
t=rep(t,'function hwImage(){if(!T.strokes.length)return "";var c=document.createElement("canvas");var ex=hwExt();c.width=ex[0];c.height=ex[1];drawStrokes(c.getContext("2d"),1,ex[0],ex[1]);return c.toDataURL("image/png");}',
 COMMON+'function hwImage(){return inkImage(T.strokes);}')
# 写真：見せる絵（色つき）と、読み取り用の絵を分ける
t=rep(t,'T.img=c.toDataURL("image/jpeg",0.82);T.read=false;','T.img=c.toDataURL("image/jpeg",0.82);T.imgOcr=photoForOcr(im);T.read=false;')
t=rep(t,'var img=S.how==="hand"?hwImage():T.img;if(!img)','var img=S.how==="hand"?hwImage():(T.imgOcr||T.img);if(!img)')
# 読み取った文を直す＋結果の所まで画面を送る
t=rep(t,'T.txt=String(t||"").replace(/\\s+/g," ").trim();if(!T.txt){T.good=false;T.msg="{読|よ}み{取|と}れませんでした。{下|した}のキーボードで{入|い}れられます。";}render();};',
 'var k0=cur()&&cur().key;T.txt=fixOcr(t,k0?k0.en:"");if(!T.txt){T.good=false;T.msg="{読|よ}み{取|と}れませんでした。{大|おお}きく、はっきり{書|か}くと{読|よ}みやすくなります。{下|した}のキーボードでも{入|い}れられます。";}render();try{var e=$(".typed");if(e)e.scrollIntoView({block:"center"});}catch(x){}};')
# 手書きの枠：手順が分かる並びに
old_hw=t[t.index("function hwBox(k){"):t.index("function readBox(){")]
new_hw='''function hwBox(k){var oc=canOcr(),full=T.full;
 var go=oc?'<button class="b go hwgo" data-a="read"'+(T.busy?" disabled":"")+'>'+(T.busy?J("{読|よ}み{取|と}っています…"):"✔ "+J("{書|か}けた")+" ▶ "+J("{文字|もじ}にする"))+'</button>':(full?'<button class="b go hwgo" data-a="hwfull">✔ '+J("{書|か}けた")+'</button>':"");
 return '<div class="hw'+(full?" full":"")+'">'+(full&&k?keyQ(k,true):"")+
  (full?"":'<div class="hwstep">'+(oc?J("① {書|か}く　② 「{書|か}けた」を{押|お}す　③ {文|ぶん}を{確|たし}かめて OK"):J("① {書|か}く　② {下|した}のキーボードで{同|おな}じ{文|ぶん}を{入|い}れる　③ OK"))+'</div>')+
  '<div class="row"><button class="b" data-a="hwfull">'+(full?"⤡ "+J("{戻|もど}す"):"⤢ "+J("{広|ひろ}げる"))+'</button><button class="b'+(T.thick?" on":"")+'" data-a="hwthick" aria-pressed="'+!!T.thick+'">'+J("{太|ふと}いペン")+'</button><button class="b" data-a="hwundo">'+J("1つ{戻|もど}す")+'</button><button class="b" data-a="hwclr">'+J("{全部|ぜんぶ}{消|け}す")+'</button>'+(full?'<span style="flex:1"></span>'+go:"")+
  '</div><div class="hwc" id="hwc"><canvas id="hc" aria-label="手書きのスペース"></canvas></div>'+(full?"":go)+'</div>';}
'''
t=t.replace(old_hw,new_hw)
t=rep(t,'.hwc canvas{background:#fff;','.hwstep{font-size:.85rem;color:var(--dim)}.hwgo{font-size:1.05rem}.hw:not(.full) .hwgo{width:100%;min-height:3rem}@media (max-width:480px){.hw>.row{flex-wrap:nowrap;gap:.25rem}.hw>.row .b{font-size:13px;padding:4px 6px;min-height:38px;white-space:nowrap;flex:1 1 auto}.hw.full>.row{flex-wrap:wrap}.hw.full>.row .b{flex:0 1 auto}}\n.hwc canvas{background:#fff;')
# 写真：読み取るボタンを大きく・手順を出す
t=rep(t,'''(canOcr()?'<div class="row"><button class="b go" data-a="read"'+(T.busy?" disabled":"")+'>'+(T.busy?J("{読|よ}み{取|と}っています…"):J("{読|よ}み{取|と}る"))+'</button></div>':"")''',
 '''(canOcr()?'<button class="b go hwgo" style="width:100%;min-height:3rem" data-a="read"'+(T.busy?" disabled":"")+'>'+(T.busy?J("{読|よ}み{取|と}っています…"):"▶ "+J("{写真|しゃしん}の{字|じ}を{文字|もじ}にする"))+'</button>':"")''')
t=rep(t,'''J("{紙|かみ}に{書|か}いて、{写真|しゃしん}を{撮|と}ります。")''','''(canOcr()?J("① {紙|かみ}に{大|おお}きく{書|か}く　② {写真|しゃしん}を{撮|と}る　③ 「{文字|もじ}にする」を{押|お}す　④ {文|ぶん}を{確|たし}かめて OK"):J("① {紙|かみ}に{書|か}く　② {写真|しゃしん}を{撮|と}る　③ {下|した}のキーボードで{同|おな}じ{文|ぶん}を{入|い}れる"))''')
t=rep(t,'VERSION="v0.2.5"','VERSION="v0.2.6"')
t=rep(t,'window.__SQ={','window.__SQ={inkImage:inkImage,fixOcr:fixOcr,photoForOcr:photoForOcr,')
save(q,t)

# ================= Sunlit Path =================
p='index.html'; s=load(p)
s=rep(s,'''function hwImage(){
 if(!S.hw.strokes.length)return "";
 var c=document.createElement("canvas");var ex=hwExt();c.width=ex[0];c.height=ex[1];drawStrokes(c.getContext("2d"),1,ex[0],ex[1]);return c.toDataURL("image/png");
}''',COMMON+'function hwImage(){return inkImage(S.hw.strokes);}')
s=rep(s,'S.inp.img=c.toDataURL("image/jpeg",0.82);if(!GAS','S.inp.img=c.toDataURL("image/jpeg",0.82);S.inp.imgOcr=photoForOcr(im);if(!GAS')
s=rep(s,'var a=S.inp,img=a.method==="hand"?hwImage():a.img;if(!img){toast("まだ書いていません");return false;}','var a=S.inp,img=a.method==="hand"?hwImage():(a.imgOcr||a.img);if(!img){toast("まだ書いていません");return false;}')
s=rep(s,'function(r){a.read=(r&&r.text)||"";a.text=a.read;a.kbOpen=!a.read;S.hw.full=false;if(!a.read)toast("読み取れませんでした。ABCキーボードで入れられます");render();});',
 'function(r){a.read=fixOcr((r&&r.text)||"","");a.text=a.read;a.kbOpen=!a.read;S.hw.full=false;if(!a.read)toast("読み取れませんでした。大きく、はっきり書くと読みやすくなります");render();try{var e=document.querySelector(".typed");if(e)e.scrollIntoView({block:"center"});}catch(x){}});')
i0=s.index("function hwBox(){\n var w=S.hw;");old=s[i0:s.index("\n}\n",i0)+3]
assert "data-a=\"hwfull\"" in old and len(old)<1500,len(old)
new='''function hwBox(){
 var w=S.hw,full=w.full;
 var go=GAS?'<button class="b go hwgo" data-a="read">✔ '+LJ("書けた ▶ 文字にする","Done ▶ Read text")+'</button>':(full?'<button class="b go hwgo" data-a="hwfull">✔ '+L("done")+'</button>':"");
 return '<div class="hw'+(full?" full":"")+'">'+
  (full?"":'<div class="hwstep dim">'+(GAS?LJ("① 書く　② 「書けた」を押す　③ 文を確かめる","1. Write  2. Tap Done  3. Check the text"):LJ("① 書く　② 下のキーボードで同じ文を入れる","1. Write  2. Type the same sentence below"))+'</div>')+
  '<div class="row">'+
  '<button class="b" data-a="hwfull">'+(full?"⤡ "+L("shrink"):"⤢ "+L("expand"))+'</button>'+
  '<button class="b'+(w.thick?" on":"")+'" data-a="hwthick">'+L("thick")+'</button><button class="b" data-a="hwundo">'+L("undo")+'</button><button class="b" data-a="hwclr">'+L("clearall")+'</button>'+
  (full?'<div class="sp"></div>'+go:"")+
  '</div><div class="hwc" id="hwc"><canvas id="cv" aria-label="手書きのスペース"></canvas></div>'+(full?"":go)+'</div>';
}
'''
s=s.replace(old,new)
s=rep(s,'.hw.full{position:fixed;inset:0;z-index:50;','.hwstep{font-size:.85rem}.hw:not(.full) .hwgo{width:100%;min-height:3rem;margin-top:.4rem}@media (max-width:480px){.hw:not(.full)>.row{flex-wrap:nowrap;gap:.25rem}.hw:not(.full)>.row .b{font-size:13px;padding:4px 6px;min-height:38px;white-space:nowrap;flex:1 1 auto}}\n.hw.full{position:fixed;inset:0;z-index:50;')
s=rep(s,'''(a.img?'<img class="photo" src="'+a.img+'" alt="撮った写真">'+(GAS?'<button class="b" data-a="read">'+L("read")+'</button>':""):"")''',
 '''(a.img?'<img class="photo" src="'+a.img+'" alt="撮った写真">'+(GAS?'<button class="b go hwgo" style="width:100%;min-height:3rem" data-a="read">▶ '+LJ("写真の字を文字にする","Read the text in the photo")+'</button>':""):"")''')
s=rep(s,'var VERSION="v0.47.1"','var VERSION="v0.47.2"')
save(p,s)
print("ok")
