// 第3〜5話（v0.5 冒険）の通し試験。動かし方：NODE_PATH=$(npm root -g) node adv.js
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_adv/';require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid","glass"]},errs=[];
(async()=>{const b=await chromium.launch();
const V=[[360,640,'small'],[390,844,'phone'],[820,1180,'ipadP'],[1180,820,'ipadL'],[844,390,'phoneL'],[1366,768,'pc']];let vi=0;
for(const ep of [2,3,4,5])for(const lv of ['a1','a2']){const [w,h,tag]=V[vi++%6];
 const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();const T=tag+ep+lv;p.on('pageerror',e=>errs.push(T+' '+e.message));
 await p.goto(URL);await p.evaluate(([K,av,lv,ep])=>{const fin={};for(let i=1;i<ep;i++)fin[i]=true;localStorage.setItem(K,JSON.stringify({scr:"title",at:"",name:"Sora",av,ep,fin,how:"type",set:{rate:.85,ja:true,furi:true,kana:false,fs:1,lv,walk:true}}));},[KEY,AV,lv,ep]);
 await p.reload();await p.click('[data-a=cont]:visible');let n=0,shot={},log=[];
 while(n++<400){await p.waitForTimeout(20);
  const s=await p.evaluate(()=>{const S=__SQ.S,W=__SQ.W,t=W.talk,k=document.querySelector('#wkct');return {scr:S.scr,sc:S.sc,ph:S.phase,mode:t&&t.mode,talk:!!t,adv:t&&t.adv,ask:t&&t.mode==='ask'?t.ev.ask.map(o=>!!o.back):0,pz:t&&t.mode==='pz'?t.ev.pz:0,key:S.scr==='scene'&&S.phase==='key'?__SQ.scn(S.sc).key.en:'',ov:document.documentElement.scrollWidth>innerWidth+1,bot:k?k.getBoundingClientRect().bottom|0:0,small:k?[...k.querySelectorAll('button')].filter(e=>{const z=e.getBoundingClientRect();return z.height<40||z.width<40}).map(e=>e.textContent).join('/'):'',w:S.w&&[S.w.x,S.w.y],g:S.scr==='walk'?__SQ.wkGoals():[]};});
  if(s.ov)errs.push(T+' overflow '+JSON.stringify(s).slice(0,200));if(s.small)errs.push(T+' small '+s.small);
  const nm=s.scr+(s.mode||'')+(s.talk?'t':'')+(s.w?'z'+(s.w[0]/12|0):'')+(s.scr==='scene'?s.sc+s.ph:'');if(!shot[nm]){shot[nm]=1;await p.screenshot({path:SHOT+T+'_'+nm+'.png'});}
  if(s.scr==='end'){log.push('END');break;}
  if(s.scr==='scene'){if(s.ph==='key'){await p.evaluate(()=>__SQ.ACT.how({v:'type'}));await p.fill('#ti',s.key);await p.keyboard.press('Enter');if(await p.evaluate(()=>__SQ.S.phase)!=='done'){errs.push(T+' key ng '+s.key);break;}}else await p.click('[data-a=next]');continue;}
  if(s.scr==='walk'){if(s.mode==='ask'){const bad=s.ask.indexOf(true),v=(bad>=0&&!shot['bad'+n])&&!shot['b'+s.ask+s.w]?bad:s.ask.indexOf(false);shot['b'+s.ask+s.w]=1;await p.click('[data-a=adopt][data-v="'+v+'"]');continue;}
   if(s.pz){if(!shot['pzng'+s.pz.en]){shot['pzng'+s.pz.en]=1;/* 先に、まちがえてみる */if(s.pz.type==='code')await p.click('[data-a=pzok]');else for(let i=0;i<s.pz.ans.length;i++)await p.click('[data-a=pzseq] >> nth=0');if(!await p.locator('.adhint').count())errs.push(T+' no hint');await p.screenshot({path:SHOT+T+'_pzng.png'});await p.click('[data-a=wkbag]');await p.screenshot({path:SHOT+T+'_bag.png'});await p.click('[data-a=wkok]');if(!await p.locator('.adhint').count())errs.push(T+' bag back');}
    if(s.pz.type==='code')for(let i=0;i<s.pz.ans.length;i++)for(let k=0;k<+s.pz.ans[i];k++)await p.click('[data-a=pzup][data-v="'+i+'"]');else for(const a of s.pz.ans)await p.click('[data-a=pzseq][data-v="'+a+'"]');if(s.pz.type==='code')await p.click('[data-a=pzok]');continue;}
   if(s.talk){await p.click('[data-a=wkok]');continue;}
   log.push(s.g.map(g=>g[0]).join('+'));if(log.length>60){errs.push(T+' loop '+log.join(' '));break;}
   if(await p.locator('[data-a=wkhint]').count())await p.click('[data-a=wkhint]');
   if(!await p.locator('[data-a=wkgo]').count()){errs.push(T+' no go '+log.join(' '));break;}
   await p.click('[data-a=wkgo] >> nth='+(lv==='a2'?'-1':'0'));
   try{await p.waitForFunction(()=>__SQ.S.scr!=='walk'||__SQ.W.talk||(!__SQ.W.goal&&!__SQ.W.then&&!__SQ.W.path.length&&!__SQ.W.mv),null,{timeout:20000});}catch(e){errs.push(T+' stuck '+log.join(' ')+JSON.stringify(s.w));break;}continue;}
  errs.push(T+' ? '+s.scr);break;}
 console.log(T,n,log.join(' '));if(log[log.length-1]!=='END')errs.push(T+' no end');
 // 宝物・調べる物に、全部行けるか（終わったあとの町）
 const r=await p.evaluate(()=>{const S=__SQ.S,F=__SQ.FIELD[S.ep],o=[];S.scr='walk';F.ents.forEach(e=>{if(e.on&&!e.on())return;const z=!F.zones?[0,0,F.w,F.h]:F.zones.find(z=>e.x>=z[0]&&e.x<z[0]+z[2]&&e.y>=z[1]&&e.y<z[1]+z[3]);const st=F.ents.filter(d=>Array.isArray(d.to)&&d.to[0]>=z[0]&&d.to[0]<z[0]+z[2]&&d.to[1]>=z[1]&&d.to[1]<z[1]+z[3])[0];const f=st?st.to:F.start;S.w={ep:S.ep,x:f[0],y:f[1],d:'u'};if(!__SQ.wkFree(f[0],f[1]))o.push('start '+e.id+f);const q=e.k==='door'?__SQ.wkPath(e.x,e.y+1,false):__SQ.wkPath(e.x,e.y,true);if(!q)o.push(e.id);});return o;});
 if(r.length)errs.push(T+' reach '+r);await p.close();}
// 判定：手本・よく出る言い方が通り、ちがう文は通らない
const p=await b.newPage();await p.goto(URL);const c=await p.evaluate(()=>{const o=[],S=__SQ.S;[3,4,5].forEach(ep=>['a1','a2'].forEach(lv=>{const E=__SQ.EPD[ep],sc=E.d.scenes;Object.keys(sc).forEach(id=>{const k=((lv==='a2'?E.a2[id]:null)||sc[id]).key,n=__SQ.norm(k.en),q=ep+lv+id;if(!k.ok.test(n))o.push(q+' ok '+n);if(k.must&&!k.must.test(n))o.push(q+' must');if(k.tiles.join(' ').toLowerCase()!==k.en.replace(/[.,!?]/g,'').toLowerCase())o.push(q+' tiles');if(k.ok.test(k.tiles.concat(k.ex).join(' ').toLowerCase()))o.push(q+' ex');const bad=k.tiles.slice();bad.splice(1,1);if(k.ok.test(__SQ.norm(bad.join(' '))))o.push(q+' loose '+bad.join(' '));});}));return o;});errs.push(...c);
// 歩かない進め方・先生用モード
for(const ep of [3,4,5]){const p=await b.newPage();p.on('pageerror',e=>errs.push('nw '+e.message));await p.goto(URL);await p.evaluate(([K,av,ep])=>localStorage.setItem(K,JSON.stringify({scr:"title",at:"",name:"Sora",av,ep,fin:{1:1,2:1,3:1,4:1},how:"type",set:{rate:.85,ja:true,furi:false,fs:1,lv:'a1',walk:false}})),[KEY,AV,ep]);await p.reload();await p.click('[data-a=cont]:visible');let n=0,sn='';while(n++<150){const s=await p.evaluate(()=>({scr:__SQ.S.scr,ph:__SQ.S.phase,sc:__SQ.S.sc,k:__SQ.S.scr==='scene'?__SQ.scn(__SQ.S.sc).key.en:''}));sn=s.scr;if(s.scr!=='scene')break;if(s.ph==='key'){await p.evaluate(()=>__SQ.ACT.how({v:'type'}));await p.fill('#ti',s.k);await p.keyboard.press('Enter');}else await p.click('[data-a=next]');}
 if(sn!=='end')errs.push('nw ep'+ep+' '+sn);await p.close();}
console.log('ERR',JSON.stringify(errs,null,1));await b.close();})();
