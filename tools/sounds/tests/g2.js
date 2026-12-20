// v0.4：グループ2で足した所の試験（なぞり書きを画面の上で引く／c・k・ck／学校版のつなぎ／終わった音の数／機械の音 h・r／文字が特大のときのはみ出し）
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:360,height:740},hasTouch:true});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{const S=window.speechSynthesis;if(S)S.speak=function(){};});
await p.goto('file:///home/claude/sunlit-path/sounds.html');await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const X=__SS,bad=[],sl=ms=>new Promise(r=>setTimeout(r,ms));const out={};
 X.S.open=true;
 // 1) なぞり書き：画面の紙の上で、指で引いたのと同じ形で確かめる（「たしかめる」を押す）
 const draw=(strokes)=>{const cv=document.querySelector('#cv'),q=cv.getBoundingClientRect();
  strokes.forEach((st,si)=>{st.forEach((pt,i)=>{const ev=new PointerEvent(i===0?'pointerdown':'pointermove',{clientX:q.left+pt[0],clientY:q.top+pt[1],pointerId:si+1,bubbles:true,cancelable:true});cv.dispatchEvent(ev);});
   cv.dispatchEvent(new PointerEvent('pointerup',{pointerId:si+1,bubbles:true}));});};
 const tr={};
 for(const [id,li,ch] of [["c k",0,"c"],["c k",1,"k"],["e",0,"e"],["h",0,"h"],["r",0,"r"],["m",0,"m"],["d",0,"d"]]){
  const res=[];
  for(const kind of ["good","wobble","half","first","scribble","reverse-ok"]){
   X.S.scr="sound";X.S.id=id;X.S.step=4;X.ACT.again();X.T.let=li;X.T.mode="trace";X.render();await sl(10);
   const g=X.T.geo,sp=X.strokePts(ch),to=q=>[q[0]*g.k+g.ox,q[1]*g.k];let st;
   if(kind==="good")st=sp.map(pp=>pp.map(to));
   if(kind==="wobble")st=sp.map(pp=>pp.map((q,i)=>{const t=to(q);return [t[0]+Math.sin(i*0.9)*g.k*4,t[1]+Math.cos(i*0.7)*g.k*4];}));// 手本から 4（字の太さの半分）くらいゆれる
   if(kind==="half"){const all=[].concat(...sp);st=[all.slice(0,Math.floor(all.length/2)).map(to)];}
   if(kind==="first")st=[sp[0].slice(0,Math.floor(sp[0].length*(sp.length>1?1:0.6))).map(to)];// 2画の字は1画目だけ、1画の字は6割だけ
   if(kind==="scribble")st=[[...Array(80)].map((_,i)=>[g.ox+(10+(i*13)%80)*g.k,(15+(i*29)%110)*g.k])];
   if(kind==="reverse-ok")st=sp.map(pp=>pp.slice().reverse().map(to));// 点検は「線の上を通ったか」だけを見る（書き順の向きは見ない）
   draw(st);document.querySelector('[data-a="chk"]').click();res.push(kind+":"+(X.T.good?"合格":"不合格"));}
  tr[ch]=res.join(" ");
  if(!/good:合格 wobble:合格 half:不合格 first:不合格 scribble:不合格/.test(tr[ch]))bad.push("なぞり "+ch+" "+tr[ch]);}
 out.trace=tr;
 // 線の高さ：上にのびる字（h k d）は 21〜26 から始まる。ほかは小文字の高さ（50）より上に出ない。下は赤い線（104）をこえない
 const hi={};for(const ch of "ckehrmd"){const all=[].concat(...X.strokePts(ch));const top=Math.min(...all.map(q=>q[1])),bot=Math.max(...all.map(q=>q[1]));hi[ch]=[+top.toFixed(1),+bot.toFixed(1)];
  if("hkd".includes(ch)?!(top>=21&&top<=27):!(top>=50&&top<=57))bad.push("高さ "+ch+" 上="+top);if(!(bot>=97&&bot<=104))bad.push("高さ "+ch+" 下="+bot);}
 out.height=hi;
 // 書き順：始まる所と向き
 const so={};for(const ch of "ckehrmd"){so[ch]=X.strokePts(ch).map(pp=>{const a=pp[0],b=pp[Math.min(pp.length-1,6)],e=pp[pp.length-1];return [a.map(Math.round),(Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1])?(b[0]>a[0]?"右へ":"左へ"):(b[1]>a[1]?"下へ":"上へ")),e.map(Math.round)];});}
 out.order=so;
 const want={c:["左へ"],k:["下へ","左へ"],e:["右へ"],h:["下へ"],r:["下へ"],m:["下へ"],d:["左へ","下へ"]};
 for(const ch in want)if(so[ch].map(x=>x[1]).join()!==want[ch].join())bad.push("書き順 "+ch+" "+JSON.stringify(so[ch]));
 // 2) c・k・ck：タイル、同じ音でちがう文字、ck は1つの枠
 X.S.id="c k";X.S.step=7;X.ACT.again();X.render();
 const tl=[...document.querySelectorAll('[data-a="tile"]')].map(e=>e.dataset.v).join(" ");out.tiles_ck=tl;if(tl!=="s a t i p n c k ck")bad.push("タイル "+tl);
 const click=s=>{const e=document.querySelector(s);if(!e)return false;e.click();return true;};
 if(X.WRITE["c k"][0][0]!=="cat")bad.push("1つ目が cat でない");
 ["k","a","t"].forEach(v=>click('[data-a="tile"][data-v="'+v+'"]'));click('[data-a="schk"]');
 out.kat=X.T.msg.slice(0,24);if(X.T.good||X.T.msg.indexOf("{合|あ}っています")<0||!X.T.bad[0]||X.T.bad[1])bad.push("kat のときの知らせ "+X.T.msg);
 click('[data-a="tile"][data-v="c"]');click('[data-a="schk"]');if(!X.T.good)bad.push("cat が合格しない");
 X.T.i=3;X.T.q=1;X.T.put=[];X.T.bad=[];X.render();const nb=document.querySelectorAll('.box').length;if(nb!==3)bad.push("sack の枠が 3 でない "+nb);
 ["s","a","ck"].forEach(v=>click('[data-a="tile"][data-v="'+v+'"]'));click('[data-a="schk"]');if(!X.T.good)bad.push("sack が合格しない");
 X.T.put=[];X.T.q=1;X.render();["s","a","k"].forEach(v=>click('[data-a="tile"][data-v="'+v+'"]'));click('[data-a="schk"]');if(X.T.good)bad.push("sak が合格した");
 X.S.step=6;X.ACT.again();X.T.i=4;X.render();const segs=[...document.querySelectorAll('#word .ch')].map(e=>e.textContent).join("|");out.blend_sack=segs;if(segs!=="s|a|ck")bad.push("読む sack "+segs);
 // 3) 音の復習：前の全部の音
 X.S.id="d";X.S.step=1;X.ACT.again();X.render();let rv=[];for(let i=0;i<20;i++){const e=document.querySelector('.big');if(!e)break;rv.push(e.textContent);click('[data-a="rvnext"]');}
 out.review_d=rv.join(",");if(rv.join(",")!=="s,a,t,i,p,n,c k,e,h,r,m")bad.push("復習 "+rv.join(","));
 // 4) 学校版のつなぎ：ここまで習った／先生が足した単語
 X.S.open=false;X.S.prog={};X.CFG.limit="e";const ul=X.ORDER.map(id=>X.unlocked(id)?1:0).join("");out.limit_e=ul;if(ul!=="111111110000")bad.push("limit e "+ul);
 X.CFG.limit="c k";const ul2=X.ORDER.map(id=>X.unlocked(id)?1:0).join("");if(ul2!=="111111100000")bad.push("limit c k "+ul2);
 X.CFG.limit="";const ul3=X.ORDER.map(id=>X.unlocked(id)?1:0).join("");if(ul3!=="100000000000")bad.push("limit なし "+ul3);
 const n0=X.READ["c k"].length,d0=X.READ.d.length,w0=X.WRITE.d.length;
 addWords([["sick","s-i-ck","びょうきの",true,true],["sock","s-o-ck","くつした",true,true],["mend","m-e-n-d","なおす",true,false],["kat","k-a-t","",true,true],["cat","c-a-t","ネコ",true,true],["snd","s-n-d","",true,true]]);
 out.addWords={ck:X.READ["c k"].slice(n0).map(x=>x[0]),d:X.READ.d.slice(d0).map(x=>x[0]),dw:X.WRITE.d.length-w0};
 if(X.READ["c k"].slice(n0).map(x=>x[0]).join()!=="sick,kat")bad.push("addWords c k "+JSON.stringify(out.addWords));// kat は、分け方が合っていれば入る（つづりの正しさは先生のシートの責任）
 if(X.READ.d.slice(d0).map(x=>x[0]).join()!=="mend,snd"||out.addWords.dw!==1)bad.push("addWords d "+JSON.stringify(out.addWords));
 // 5) 終わった音の数
 X.S.prog={};X.ORDER.forEach(id=>{X.S.prog[id]={d:{}};for(let n=1;n<=8;n++)if(X.hasStep(id,n))X.S.prog[id].d[n]=true;});X.S.prog.d.d[8]=false;
 X.S.scr="home";X.render();click('[data-a="disp"]');const sm=JSON.parse(localStorage.getItem("sunlit_sounds_01")).sum;out.sum=sm;if(!(sm.done===11&&sm.started===1&&sm.total===42&&sm.have===12))bad.push("sum "+JSON.stringify(sm));
 out.home=document.querySelector('.sumrow').textContent.trim().slice(0,30);
 out.need=X.ORDER.map(id=>{let n=0;for(let k=1;k<=8;k++)if(X.hasStep(id,k))n++;return n;}).join("");
 // ホーム：グループ1・2 は押せる。3〜7 は準備中
 const cards=[...document.querySelectorAll('.card')].filter(e=>/グループ|ぐるーぷ/.test(e.querySelector('h3')?.textContent||""));
 out.groups=cards.map(e=>e.querySelectorAll('button.snd').length+"/"+(/準備中|じゅんびちゅう/.test(e.querySelector('h3').textContent)?"準備中":"あり")).join(" ");
 if(out.groups!=="6/あり 6/あり 0/準備中 0/準備中 0/準備中 0/準備中 0/準備中")bad.push("ホーム "+out.groups);
 // 6) 機械の音 h・r：音が出ているか（OfflineAudioContext で作って、大きさと、音の高さの山を見る）
 const spec=async(id)=>{const sr=22050,oc=new OfflineAudioContext(1,sr*0.6,sr);PH[id](oc,0.02,true);const buf=await oc.startRendering();const d=buf.getChannelData(0);let rms=0;for(let i=0;i<d.length;i++)rms+=d[i]*d[i];rms=Math.sqrt(rms/d.length);
  const band=(lo,hi)=>{let e=0;for(let f=lo;f<hi;f+=50){let re=0,im=0;for(let i=2000;i<6000;i++){const w=2*Math.PI*f*i/sr;re+=d[i]*Math.cos(w);im+=d[i]*Math.sin(w);}e+=re*re+im*im;}return e;};
  const tot=band(100,6000)||1;return {rms:+rms.toFixed(4),"1400-1800":+(band(1400,1800)/tot).toFixed(3),"2300-3200":+(band(2300,3200)/tot).toFixed(3)};};
 out.audio={h:await spec("h"),r:await spec("r"),l:await spec("l"),s:await spec("s")};
 if(!(out.audio.h.rms>0.001&&out.audio.h.rms<out.audio.s.rms))bad.push("h の大きさ（s より弱く、0 でない）");
 if(!(out.audio.r.rms>0.001&&out.audio.r["1400-1800"]>out.audio.l["1400-1800"]))bad.push("r の第3フォルマント");
 // 7) 文字が特大（×1.3）・幅 360 で、はみ出しなし・小さいボタンなし
 const over=[];X.S.open=true;X.S.fs=1.3;document.documentElement.style.setProperty("--fs","1.3");
 for(const [id,st,i] of [["c k",4,0],["c k",6,9],["c k",7,3],["m",6,9],["d",7,4],["d",1,6],["h",5,2],["r",5,0]]){X.S.scr="sound";X.S.id=id;X.S.step=st;X.ACT.again();X.T.i=i;if(st===4)X.T.mouth=true;X.render();await sl(20);
  if(document.documentElement.scrollWidth>innerWidth+1)over.push(id+st);[...document.querySelectorAll('button')].forEach(e=>{const q=e.getBoundingClientRect();if(q.width>0&&(q.height<36||q.width<36))over.push("small "+id+st+" "+e.textContent.slice(0,5));});}
 X.S.scr="home";X.render();if(document.documentElement.scrollWidth>innerWidth+1)over.push("home");
 out.over=over;if(over.length)bad.push("特大 "+over.join(","));
 return {bad,out};});
console.log(JSON.stringify(r,null,1));console.log('ERR',JSON.stringify(er));await b.close();})();
