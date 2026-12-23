// 第2話「The Morning Market」の試験（v0.3）
// 動かし方：NODE_PATH=$(npm root -g) node ep2.js
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_ep2/';
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid","glass"]};
const errs=[],out=[];const ng=(m)=>{errs.push(m);};
// 言いかえ（通る）と、まちがい（通らない）
const PARA={a1:{
 s1:{ok:["Yes, I slept well.","I slept very well, thank you.","Yes, I did.","I did."],ng:["I didn't sleep well.","I sleep well.","I did not slept well."]},
 s2:{ok:["I am helping Kai.","Im helping Kai","I'm shopping with Kai.","We are shopping."],ng:["I'm not helping Kai.","I help Kai.","I was helping Kai."]},
 s3:{ok:["I can help you.","Sure, I can help.","Yes, I can.","Of course I can."],ng:["I can't help you.","I cannot help you.","No, I can't.","Can you help me?"]},
 s4:{ok:["Excuse me, can I have three onions?","May I have three onions, please?","Could I have three onions, please?","Please can I have three onions?","Can I get three onions, please?"],ng:["Please can I have three onions, please?","Can I have three carrots, please?","I don't have three onions.","Can I have onions, please?","Can you have three onions, please?","Can I not have three onions?"]},
 s5:{ok:["I will take it.","Yes, I'll take this fish, please.","OK, I'll take it.","Ill take it","I'll have this one, please."],ng:["I won't take it.","I will not take it.","I took it.","No, thank you."]},
 s6:{ok:["He did not bring it today.","Kai didn't bring his list.","No, he didn't bring it.","He didnt bring it today"],ng:["He brought it today.","He bring it today.","He didn't brought it today.","I didn't bring it today."]},
 s7:{ok:["We were shopping at the market.","I was shopping with Kai this morning.","I was shopping."],ng:["I wasn't shopping with Kai.","I was not shopping with Kai.","I am shopping with Kai.","I shopping with Kai.","I was shopping with Kai with Kai."]}},
a2:{
 s1:{ok:["Kai, what are you doing?","What are you doing now?","What are you looking for?"],ng:["What do you do?","What are you not doing?","What is he doing?","What were you doing?"]},
 s2:{ok:["I went to the lake yesterday.","Yesterday we went to the lake.","We went to the lake with Kai."],ng:["We didn't go to the lake.","We go to the lake.","We went to the market."]},
 s3:{ok:["You should ask the shopkeepers.","We should ask the shop people.","We should ask the people at the market."],ng:["We shouldn't ask the shopkeepers.","We should not ask the shopkeepers.","We should to ask the shopkeepers.","We ask the shopkeepers.","We should ask shopkeepers."]},
 s4:{ok:["Excuse me, what did Kai buy last Sunday?","What did Kai buy here last week?"],ng:["What did Kai bought last Sunday?","What does Kai buy last Sunday?","What didn't Kai buy last Sunday?"]},
 s5:{ok:["We were looking for Kai's dog.","I was looking for Milo at the lake.","I was looking for a small brown dog."],ng:["I wasn't looking for Milo.","I am looking for Milo.","I looked at Milo.","I was look for Milo."]},
 s6:{ok:["Can I have four rolls, please?","Excuse me, may I have four bread rolls?","Could I have four rolls, please?","Please may I have four rolls?"],ng:["May I have three rolls, please?","May I not have four rolls?","I have four rolls.","May you have four rolls, please?"]},
 s7:{ok:["I bought fish, vegetables and bread.","We bought onions, fish and rolls at the market."],ng:["We didn't buy vegetables, fish and bread.","We buy vegetables, fish and bread.","We bought vegetables.","We bought fish, fish and fish."]}}};
const EP1ANS={s1:'Yes, I am.',s2:"I'm from Japan.",s3:'Is Milo big?',s4:'Do you know Milo?',s5:'We are friends.',s6:"He is Kai's dog.",s7:'I like this town.'};
async function page(b,w,hh,tag){const p=await (await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:1})).newPage();
 p.on('pageerror',e=>ng(tag+': '+e.message));p.on('console',m=>{if(m.type()==='error')ng(tag+' console: '+m.text());});
 await p.addInitScript(()=>{const S=window.speechSynthesis;if(S){S.speak=function(){};S.cancel=function(){};}});
 await p.goto(URL);await p.waitForTimeout(150);return p;}
const over=(p)=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
// 今の話を、最後（end）まで通す。how＝tile／type。ans があればそれを打つ（無ければ key.en）
async function play(p,tag,how,ans){let guard=0,keys=0;
 while(guard++<220){const st=await p.evaluate(()=>({scr:__SQ.S.scr,sc:__SQ.S.sc,ph:__SQ.S.phase}));
  if(await over(p))ng(tag+' overflow '+JSON.stringify(st));
  if(st.scr==='end')return keys;
  if(st.scr==='map'){const nx=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-a=place]')].find(x=>!x.disabled&&x.dataset.lock!=='1');return e&&e.dataset.v;});if(!nx){ng(tag+' map: no place');return keys;}await p.click('[data-a=place][data-v='+nx+']');continue;}
  if(st.scr!=='scene'){ng(tag+' unexpected screen '+st.scr);return keys;}
  if(st.ph==='key'){await p.evaluate(h=>__SQ.ACT.how({v:h}),how);
   if(how==='type'){const en=(ans&&ans[st.sc])||await p.evaluate(()=>cur().key.en);await p.fill('#ti',en);await p.keyboard.press('Enter');}
   else{const words=await p.evaluate(()=>cur().key.tiles);for(const wd of words)await p.evaluate(wd=>{const t=[...document.querySelectorAll('[data-a=put]')].find(e=>e.textContent===wd);t.click();},wd);await p.click('[data-a=tileok]');}
   const ph=await p.evaluate(()=>__SQ.S.phase);if(ph!=='done')ng(tag+' not cleared '+st.sc+' ('+how+')');keys++;continue;}
  await p.click('[data-a=next]');}
 ng(tag+' did not reach the end');return keys;}
(async()=>{const b=await chromium.launch();
 // ---- (a)(b) 第1話をクリアする前は開かない → クリアすると開く。(c) 第2話を a1・並べる で通す ----
 let SAVE_CLEAR1='';
 {const p=await page(b,390,700,'ab');
  const t0=await p.evaluate(()=>({open:__SQ.epOpen(2),btn:document.querySelectorAll('[data-a=epsel]').length,lock:(document.querySelectorAll('.ep')[1]||{}).textContent||''}));
  if(t0.open||t0.btn||!/🔒/.test(t0.lock)||!/クリアすると/.test(t0.lock))ng('(a) new: ep2 should be locked '+JSON.stringify(t0));
  await p.click('[data-a=newgame]:visible');await p.fill('#nm','Sora');await p.click('[data-a=makerok]');for(let i=0;i<3;i++)await p.click('[data-a=callsay]');await p.click('[data-a=callend]');
  // 第1話の途中：タイトルにもどっても、第2話は開かない
  await p.evaluate(()=>{__SQ.ACT.pause();__SQ.ACT.pauseyes();});
  const t1=await p.evaluate(()=>({open:__SQ.epOpen(2),btn:document.querySelectorAll('[data-a=epsel]').length,cont:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent).length}));
  if(t1.open||t1.btn||t1.cont!==1)ng('(a) mid ep1: ep2 should be locked '+JSON.stringify(t1));
  // 無理に第2話をえらぼうとしても、開かない
  await p.evaluate(()=>{__SQ.ACT.epsel({v:"2"});__SQ.ACT.epgo({v:"2"});});
  const t1b=await p.evaluate(()=>__SQ.S.ep+'/'+__SQ.S.scr);if(!/^1\//.test(t1b))ng('(a) forced ep2 before clear: '+t1b);
  await p.evaluate(()=>{__SQ.S.scr="title";__SQ.render();});
  await p.click('[data-a=cont]:visible');if(await p.$('[data-a=rcgo]'))await p.click('[data-a=rcgo]');
  const k1=await play(p,'ep1',"tile");
  const e1=await p.evaluate(()=>({scr:__SQ.S.scr,ended:__SQ.S.ended,fin:__SQ.S.fin[1],go:!!document.querySelector('[data-a=epgo][data-v="2"]'),h1:document.querySelector('h1').textContent,sub:document.querySelector('.sub').textContent}));
  if(k1!==7||!e1.ended||!e1.fin||!e1.go||e1.sub!=='EPISODE 1 CLEAR')ng('(b) ep1 end '+JSON.stringify(e1)+' keys='+k1);
  SAVE_CLEAR1=await p.evaluate(k=>localStorage.getItem(k),KEY);
  // タイトル：第2話が開いている。えらべる。ボタンは1組
  await p.evaluate(()=>{__SQ.S.scr="title";__SQ.render();});
  const t2=await p.evaluate(()=>({open:__SQ.epOpen(2),btn:document.querySelectorAll('[data-a=epsel]').length,cont:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent).length,txt:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent)[0].textContent,n1:document.querySelectorAll('.ep')[0].querySelector('.eps2').textContent,n2:document.querySelectorAll('.ep')[1].querySelector('.eps2').textContent}));
  if(!t2.open||t2.btn!==2||t2.cont!==1||!/第1話/.test(t2.txt)||!/7 \/ 7/.test(t2.n1)||!/0 \/ 7/.test(t2.n2))ng('(b) title after clear '+JSON.stringify(t2));
  await p.click('[data-a=epsel][data-v="2"]');
  const t3=await p.evaluate(()=>({txt:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent)[0].textContent,cap:document.querySelector('.cap').textContent,sel:document.querySelector('[data-a=epsel][data-v="2"]').getAttribute('aria-pressed'),hs:[...document.querySelectorAll('[data-a=epsel]')].map(e=>Math.round(e.getBoundingClientRect().height))}));
  if(!/第2話/.test(t3.txt)||!/はじめる/.test(t3.txt)||!/EPISODE 2/.test(t3.cap)||t3.sel!=='true'||t3.hs.some(v=>v<40))ng('(b) select ep2 '+JSON.stringify(t3));
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_title_ep2_selected.png'});
  await p.evaluate(()=>scrollTo(0,document.querySelector('.eps').getBoundingClientRect().top+scrollY-8));await p.screenshot({path:SHOT+'phone_title_eplist.png'});
  await p.click('[data-a=cont]:visible');
  const s0=await p.evaluate(()=>({ep:__SQ.S.ep,scr:__SQ.S.scr,sc:__SQ.S.sc,place:document.querySelector('.cap').textContent,done:Object.keys(__SQ.S.done).length,park:Object.keys(__SQ.S.park[1].done).length,ended:__SQ.S.ended}));
  if(s0.ep!==2||s0.scr!=='scene'||s0.sc!=='s1'||!/Kitchen/.test(s0.place)||s0.done!==0||s0.park!==7||!s0.ended)ng('(c) ep2 start '+JSON.stringify(s0));
  // 途中で中断 → タイトル → 続きから（これまでの話は、第2話の分だけ）
  for(let i=0;i<2;i++)await p.click('[data-a=next]');
  await p.evaluate(()=>__SQ.ACT.how({v:'tile'}));for(const wd of ['I','slept','well'])await p.evaluate(wd=>[...document.querySelectorAll('[data-a=put]')].find(e=>e.textContent===wd).click(),wd);await p.click('[data-a=tileok]');
  await p.evaluate(()=>{__SQ.ACT.pause();__SQ.ACT.pauseyes();});
  const t4=await p.evaluate(()=>({txt:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent)[0].textContent,n2:document.querySelectorAll('.ep')[1].querySelector('.eps2').textContent}));
  if(!/第2話/.test(t4.txt)||!/続きから/.test(t4.txt)||!/1 \/ 7/.test(t4.n2))ng('(c) title mid ep2 '+JSON.stringify(t4));
  await p.reload();await p.waitForTimeout(150);await p.click('[data-a=cont]:visible');
  const r=await p.evaluate(()=>({scr:__SQ.S.scr,places:[...document.querySelectorAll('.rbp')].map(e=>e.textContent),head:document.querySelector('.rchead').textContent}));
  if(r.scr!=='recall'||r.places.length!==1||!/Kitchen/.test(r.places[0])||!/第2話/.test(r.head))ng('(c) recall ep2 '+JSON.stringify(r));
  await p.click('[data-a=rcall]');await p.screenshot({path:SHOT+'phone_recall_ep2.png'});await p.click('[data-a=rcgo]');
  // 第1話にもどっても、第1話の進み具合はそのまま。第2話にまたもどれる
  await p.evaluate(()=>{__SQ.S.scr="title";__SQ.render();});await p.click('[data-a=epsel][data-v="1"]');await p.click('[data-a=cont]:visible');if(await p.$('[data-a=rcgo]'))await p.click('[data-a=rcgo]');
  const b1=await p.evaluate(()=>({ep:__SQ.S.ep,scr:__SQ.S.scr,done:Object.keys(__SQ.S.done).length,park2:__SQ.S.park[2]&&__SQ.S.park[2].sc}));
  if(b1.ep!==1||b1.scr!=='end'||b1.done!==7||b1.park2!=='s1')ng('(c) back to ep1 '+JSON.stringify(b1));
  await p.click('[data-a=epgo][data-v="2"]');if(await p.$('[data-a=rcgo]'))await p.click('[data-a=rcgo]');
  const b2=await p.evaluate(()=>__SQ.S.ep+'/'+__SQ.S.scr+'/'+__SQ.S.sc+'/'+__SQ.S.phase);if(b2!=='2/scene/s1/done')ng('(c) forward to ep2 '+b2);
  // 地図：パン屋は、材料 2 つまで閉まっている
  let mapSeen=[];const k2=await (async()=>{let keys=0,guard=0;while(guard++<220){const st=await p.evaluate(()=>({scr:__SQ.S.scr,sc:__SQ.S.sc,ph:__SQ.S.phase}));if(await over(p))ng('ep2 a1 tile overflow '+JSON.stringify(st));if(st.scr==='end')break;
    if(st.scr==='map'){const m=await p.evaluate(()=>({lock:document.querySelector('[data-a=place][data-v=s6]').dataset.lock==='1',lock5:document.querySelector('[data-a=place][data-v=s5]').dataset.lock==='1',dis:[...document.querySelectorAll('[data-a=place][data-lock]')].filter(e=>e.disabled).length,c:document.querySelector('.card .row span').textContent,fin:!!document.querySelector('[data-a=place][data-v=s7]'),toast:(document.querySelector('.toast')||{}).textContent||''}));mapSeen.push(m);
     if(mapSeen.length===1){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_map_ep2.png'});}
     const nx=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-a=place]')].find(x=>!x.disabled&&x.dataset.lock!=='1');return e&&e.dataset.v;});await p.click('[data-a=place][data-v='+nx+']');continue;}
    if(st.ph==='key'){await p.evaluate(()=>__SQ.ACT.how({v:'tile'}));const words=await p.evaluate(()=>cur().key.tiles);for(const wd of words)await p.evaluate(wd=>[...document.querySelectorAll('[data-a=put]')].find(e=>e.textContent===wd).click(),wd);
     if(st.sc==='s4'){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_s4_key_tile.png'});}
     await p.click('[data-a=tileok]');if(await p.evaluate(()=>__SQ.S.phase)!=='done')ng('ep2 a1 tile not cleared '+st.sc);keys++;continue;}
    await p.click('[data-a=next]');}return keys;})();
  const m=mapSeen.map(x=>(x.lock5?'L':'o')+(x.lock?'L':'o')+x.c.replace(/\s/g,'')+(x.fin?'F':'')+(x.toast?'T':'')).join(' ');
  if(mapSeen.length!==4||!mapSeen[0].lock||!mapSeen[0].lock5||mapSeen[1].lock5||!mapSeen[1].toast||!mapSeen[1].lock||mapSeen[2].lock||!mapSeen[2].toast||!mapSeen[3].fin||!/3 \/ 3/.test(mapSeen[3].c)||mapSeen.some(x=>x.dis))ng('(c) ep2 map '+m);
  const e2=await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));return {scr:__SQ.S.scr,sub:document.querySelector('.sub').textContent,h1:document.querySelector('h1').textContent,fin2:__SQ.S.fin[2],ended:o.ended,eps:[...new Set(o.log.map(e=>e.ep))].join(','),n2:o.log.filter(e=>e.ep===2).length,keys:Object.keys(o.log[o.log.length-1]).join(','),words:o.words.length,epgo:!!document.querySelector('[data-a=epgo]')};},KEY);
  if(k2!==6||e2.sub!=='EPISODE 2 CLEAR'||e2.h1!=='The Morning Market'||!e2.fin2||e2.ended!==true||e2.eps!=='1,2'||e2.n2!==7||e2.keys!=='t,ep,lv,sc,en,said,how'||e2.words!==14||!e2.epgo)ng('(c) ep2 end '+JSON.stringify(e2)+' keys='+k2);
  await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_end_ep2.png'});
  // もう一度、第2話を遊ぶ：第2話だけが最初にもどる。ended（第1話）は変わらない
  await p.click('[data-a=again]');const ag=await p.evaluate(()=>({ep:__SQ.S.ep,sc:__SQ.S.sc,done:Object.keys(__SQ.S.done).length,ended:__SQ.S.ended,p1:Object.keys(__SQ.S.park[1].done).length}));
  if(ag.ep!==2||ag.sc!=='s1'||ag.done!==0||!ag.ended||ag.p1!==7)ng('(c) again ep2 '+JSON.stringify(ag));
  out.push('(a)(b) lock→open ok / (c) a1 tile: ep1 keys='+k1+' ep2 map='+m+' end='+e2.sub+' log ep='+e2.eps+' words='+e2.words);
  await p.context().close();}
 // ---- (c) 第2話：a1 タイピング、a2 並べる、a2 タイピング（第1話クリアずみの保存から始める） ----
 for(const [lv,how,w,hh] of [['a1','type',360,640],['a2','tile',820,1180],['a2','type',390,700]]){const tag='ep2 '+lv+' '+how;const p=await page(b,w,hh,tag);
  await p.evaluate(([k,v,lv])=>{const o=JSON.parse(v);o.set.lv=lv;localStorage.setItem(k,JSON.stringify(o));},[KEY,SAVE_CLEAR1,lv]);await p.reload();await p.waitForTimeout(150);
  await p.click('[data-a=epsel][data-v="2"]');await p.click('[data-a=cont]:visible');
  if(how==='type'){// まちがいの文は通らない（最初の場面で1回）
   for(let i=0;i<8;i++){if(await p.evaluate(()=>__SQ.S.phase)==='key')break;await p.click('[data-a=next]');}
   await p.evaluate(()=>__SQ.ACT.how({v:'type'}));await p.fill('#ti',lv==='a1'?'I sleep well':'What do you do');await p.click('[data-a=typeok]');if(await p.evaluate(()=>__SQ.S.phase)!=='key')ng(tag+' wrong answer accepted');
   const vis=await p.evaluate(()=>{const v=s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.height>0;};return v('.keyq .kqa')&&v('.keyq .kqt');});if(!vis)ng(tag+' ask/prompt missing');
   if(lv==='a2'){await p.focus('#ti');await p.waitForTimeout(900);await p.screenshot({path:SHOT+'phone_s1_a2_type.png'});}}
  const k=await play(p,tag,how);
  const e=await p.evaluate(()=>({sub:document.querySelector('.sub')&&document.querySelector('.sub').textContent,lv:[...new Set(__SQ.S.log.filter(e=>e.ep===2).map(e=>e.lv))].join(','),n:__SQ.S.log.filter(e=>e.ep===2).length}));
  if(k!==7||e.sub!=='EPISODE 2 CLEAR'||e.lv!==lv||e.n!==7)ng(tag+' end '+JSON.stringify(e)+' keys='+k);
  out.push('(c) '+tag+' '+w+'x'+hh+' keys='+k+' '+e.sub);await p.context().close();}
 // ---- (d) ok の正規表現 ----
 {const p=await page(b,820,1180,'d');
  const r=await p.evaluate(PARA=>{const bad=[];let nOk=0,nNg=0;const S=__SQ.S;S.ep=2;
   const pass=(k,t)=>{const n=__SQ.norm(t);return k.ok.test(n)||k.ok.test(n.replace(/\bim\b/g,"i'm").replace(/\bkais\b/g,"kai's").replace(/\bisnt\b/g,"isn't"));};
   const all=[];for(const lv of ['a1','a2']){S.set.lv=lv;for(const id of Object.keys(__SQ.EP2.scenes))all.push([lv,id,__SQ.scn(id).key]);}
   for(const [lv,id,k] of all){const tg=lv+' '+id+': ';
    if(k.tiles.join(' ')+k.end!==k.en.replace(/,/g,''))bad.push(tg+'tiles do not make en');
    if(k.ex.length!==1)bad.push(tg+'ex should be one word');
    if(!pass(k,k.en))bad.push(tg+'en itself fails');else nOk++;
    if(!pass(k,k.tiles.join(' ')))bad.push(tg+'tiles sentence fails');
    if(!pass(k,k.en.toUpperCase()))bad.push(tg+'upper case fails');
    for(const t of PARA[lv][id].ok){if(!pass(k,t))bad.push(tg+'should pass: '+t);else nOk++;}
    for(const t of PARA[lv][id].ng){if(pass(k,t))bad.push(tg+'should fail: '+t);else nNg++;}
    for(let i=0;i<=k.tiles.length;i++){const a=k.tiles.slice();a.splice(i,0,k.ex[0]);if(pass(k,a.join(' ')))bad.push(tg+'extra word passes: '+a.join(' '));else nNg++;}
    for(const [lv2,id2,k2] of all){if(k2===k||k2.en===k.en)continue;if(pass(k,k2.en))bad.push(tg+'other scene passes: '+k2.en);else nNg++;}
    for(const t of ["","yes","no","I am Sora.","I like this town."]){if(pass(k,t))bad.push(tg+'should fail: "'+t+'"');else nNg++;}
    if(k.must&&!k.must.test(__SQ.norm(k.en)))bad.push(tg+'must does not match en');
    if(!/^(be|gv|wh|imp|pron|he3|noun|past1|past2|can|prog|modal|pastprog|there|)$/.test(k.g[1]))bad.push(tg+'grammar id '+k.g[1]);}
   return {bad,nOk,nNg,n:all.length};},PARA);
  r.bad.forEach(x=>ng('(d) '+x));out.push('(d) keys='+r.n+' pass checks='+r.nOk+' fail checks='+r.nNg+' problems='+r.bad.length);
  // 声の入力（ゆるい判定）でも、否定を入れた文・ねらいの言葉がない文は通らない
  const v=await p.evaluate(()=>{const bad=[];const S=__SQ.S;S.ep=2;S.av=S.av||{hair:0,hc:0,skin:0,shirt:4,bot:'pants',bc:9,move:'walk',bag:'none',bagc:0,acc:[]};
   const tryV=(lv,id,t)=>{S.set.lv=lv;S.scr='scene';S.sc=id;S.phase='key';S.li=0;__SQ.T.pool=[];__SQ.render();S.how='voice';__SQ.render();document.querySelector('#ti').value=t;__SQ.ACT.typeok();return S.phase==='done';};
   [['a1','s3',"Yes I can't help you"],['a1','s5',"I won't take it"],['a1','s6','He bring it today'],['a1','s7','I am shopping with Kai'],['a2','s2','We go to the lake'],['a2','s4','What does Kai buy last Sunday'],['a2','s7','We buy vegetables fish and bread']].forEach(a=>{if(tryV(a[0],a[1],a[2]))bad.push('voice should fail: '+a.join(' '));});
   [['a1','s4','can I have three onion please'],['a2','s5','I was looking for my low'],['a1','s2','I am helping Kai']].forEach(a=>{if(!tryV(a[0],a[1],a[2]))bad.push('voice should pass: '+a.join(' '));});
   return bad;});
  v.forEach(x=>ng('(d) '+x));out.push('(d) voice checks problems='+v.length);await p.context().close();}
 // ---- (e) 古い形の保存データ ----
 {const base={scr:'scene',at:'scene',name:'そら',av:AV,call:3,sc:'s4',li:0,phase:'pre',done:{s1:true,s2:true,s3:true},clue:{},words:[{en:'Yes, I am.',ja:'はい、そうです。'}],log:[{t:1,ep:1,lv:'a1',sc:'s1',en:'Yes, I am.',said:'yes i am',how:'tile'},{t:2,ep:1,lv:'a1',sc:'s2',en:"I'm from Japan.",said:'..',how:'type'},{t:3,ep:1,lv:'a1',sc:'s3',en:'Is Milo big?',said:'..',how:'type'}],set:{rate:0.85,ja:true,furi:false,kana:false,kbl:'qwerty',kbv:2,fs:1,bold:false,lv:'a1'},how:'tile',ended:false};
  // 第1話の途中
  let p=await page(b,390,700,'e-mid');await p.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[KEY,base]);await p.reload();await p.waitForTimeout(150);
  const m0=await p.evaluate(()=>({ep:__SQ.S.ep,open:__SQ.epOpen(2),fin:JSON.stringify(__SQ.S.fin),park:JSON.stringify(__SQ.S.park),n1:document.querySelectorAll('.ep')[0].querySelector('.eps2').textContent,lock:document.querySelectorAll('.ep')[1].textContent,cont:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent).length}));
  if(m0.ep!==1||m0.open||m0.fin!=='{}'||m0.park!=='{}'||!/3 \/ 7/.test(m0.n1)||!/🔒/.test(m0.lock)||m0.cont!==1)ng('(e) old mid '+JSON.stringify(m0));
  await p.click('[data-a=cont]:visible');await p.click('[data-a=rcall]');await p.click('[data-a=rcgo]');
  const m1=await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc+'/'+__SQ.S.phase+'/'+document.querySelector('.cap').textContent.slice(0,12));if(!/^scene\/s4\/pre\/11:10Bakery/.test(m1))ng('(e) old mid resume '+m1);
  const km=await play(p,'e-mid','tile');const m2=await p.evaluate(()=>({scr:__SQ.S.scr,ended:__SQ.S.ended,open:__SQ.epOpen(2)}));if(km!==4||m2.scr!=='end'||!m2.ended||!m2.open)ng('(e) old mid finish '+JSON.stringify(m2)+' keys='+km);
  await p.context().close();
  // 第1話クリアずみ
  const done=JSON.parse(JSON.stringify(base));done.scr='end';done.at='end';done.sc='s7';done.phase='post';done.li=0;done.ended=true;done.done={s1:true,s2:true,s3:true,s4:true,s5:true,s6:true,s7:true};done.clue={bread:true,lake:true};
  ['s4','s5','s6','s7'].forEach((s,i)=>done.log.push({t:4+i,ep:1,lv:'a1',sc:s,en:EP1ANS[s],said:'..',how:'tile'}));
  p=await page(b,360,640,'e-done');await p.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[KEY,done]);await p.reload();await p.waitForTimeout(150);
  const d0=await p.evaluate(()=>({ep:__SQ.S.ep,open:__SQ.epOpen(2),btn:document.querySelectorAll('[data-a=epsel]').length,n1:document.querySelectorAll('.ep')[0].querySelector('.eps2').textContent,n2:document.querySelectorAll('.ep')[1].querySelector('.eps2').textContent,over:document.documentElement.scrollWidth>innerWidth+1}));
  if(d0.ep!==1||!d0.open||d0.btn!==2||!/🏁/.test(d0.n1)||!/7 \/ 7/.test(d0.n1)||!/0 \/ 7/.test(d0.n2)||d0.over)ng('(e) old done '+JSON.stringify(d0));
  await p.click('[data-a=cont]:visible');await p.click('[data-a=rcall]');await p.click('[data-a=rcgo]');
  const d1=await p.evaluate(()=>__SQ.S.scr+'/'+document.querySelector('.sub').textContent);if(d1!=='end/EPISODE 1 CLEAR')ng('(e) old done resume '+d1);
  await p.click('[data-a=epgo][data-v="2"]');const d2=await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));return {ep:o.ep,sc:o.sc,ended:o.ended,p1:o.park[1].at+'/'+Object.keys(o.park[1].done).length+'/'+Object.keys(o.park[1].clue).length,done:Object.keys(o.done).length};},KEY);
  if(d2.ep!==2||d2.sc!=='s1'||d2.ended!==true||d2.p1!=='end/7/2'||d2.done!==0)ng('(e) old done → ep2 '+JSON.stringify(d2));
  // こわれた値が入っていても止まらない
  await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));o.ep=7;o.park=null;o.fin="x";o.done=null;o.clue=null;localStorage.setItem(k,JSON.stringify(o));},KEY);await p.reload();await p.waitForTimeout(150);
  const d3=await p.evaluate(()=>__SQ.S.ep+'/'+typeof __SQ.S.park+'/'+typeof __SQ.S.fin+'/'+!!document.querySelector('.eps'));if(d3!=='1/object/object/true')ng('(e) broken values '+d3);
  out.push('(e) old save mid: '+m1+' → finish keys='+km+' / old save cleared: ep2 open, ep1 kept ('+d2.p1+')');await p.context().close();}
 // ---- (f) 5つの画面の大きさ：タイトル・地図・全部の場面  (g) 絵が重ならない ----
 for(const [w,hh,tag] of [[390,700,'phone'],[360,640,'phoneS'],[844,390,'phoneL'],[820,1180,'ipadP'],[1180,820,'ipadL']]){const p=await page(b,w,hh,'f-'+tag);
  await p.evaluate(([k,v])=>{const o=JSON.parse(v);o.fin={1:true,2:true};localStorage.setItem(k,JSON.stringify(o));},[KEY,SAVE_CLEAR1]);await p.reload();await p.waitForTimeout(150);
  let n=0,bad=0,small=0;const chk=async what=>{n++;const r=await p.evaluate(()=>({over:document.documentElement.scrollWidth>innerWidth+1,small:[...document.querySelectorAll('button.ep,[data-a=epgo],[data-a=place],[data-a=cont],[data-a=again]')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<40).length}));if(r.over){bad++;ng('(f) '+tag+' overflow: '+what);}if(r.small){small++;ng('(f) '+tag+' small button: '+what);}};
  // タイトル（第1話・第2話をえらんだとき。ふりがな・カタカナ・特大の字も）
  for(const ep of [1,2])for(const look of [{},{furi:true,kana:true},{fs:1.4}]){await p.evaluate(([ep,look])=>{const S=__SQ.S;S.set.furi=!!look.furi;S.set.kana=!!look.kana;S.set.fs=look.fs||1;document.documentElement.style.setProperty('--fs',String(S.set.fs));S.scr='title';__SQ.T.selEp=ep;__SQ.render();},[ep,look]);
   const c=await p.evaluate(()=>[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent).length+'/'+[...document.querySelectorAll('[data-a=newgame]')].filter(e=>e.offsetParent).length);if(c!=='1/1')ng('(f) '+tag+' title buttons '+c);await chk('title ep'+ep+' '+JSON.stringify(look));}
  await p.evaluate(()=>{const S=__SQ.S;S.set.furi=false;S.set.kana=false;S.set.fs=1;document.documentElement.style.setProperty('--fs','1');__SQ.T.selEp=null;});
  for(const ep of [1,2]){await p.evaluate(ep=>{__SQ.epSwitch(ep);},ep);
   // 地図（持ち物 0〜全部）と終わりの画面
   const items=await p.evaluate(()=>__SQ.EPD[__SQ.S.ep].d.map.items.map(i=>i[0]));
   for(let i=0;i<=items.length;i++){await p.evaluate(([items,i])=>{const S=__SQ.S;S.clue={};S.done={s1:true,s2:true,s3:true};items.slice(0,i).forEach((k,j)=>{S.clue[k]=true;S.done['s'+(4+j)]=true;});if(i===items.length)S.done.s6=true;S.scr='map';__SQ.render();},[items,i]);await chk('map ep'+ep+' items='+i);}
   await p.evaluate(()=>{__SQ.S.scr='end';__SQ.render();});await chk('end ep'+ep);
   if(ep===2&&tag==='ipadL'){await p.screenshot({path:SHOT+'ipadL_end_ep2.png'});}
   // 全部の場面 × レベル × 場面の進み具合
   for(const lv of ['a1','a2'])for(const sc of ['s1','s2','s3','s4','s5','s6','s7']){
    const info=await p.evaluate(([lv,sc])=>{const S=__SQ.S;S.set.lv=lv;S.scr='scene';S.sc=sc;const s=__SQ.scn(sc);return {pre:s.pre.length,post:s.post.length,whos:[s.who].concat(s.who2?[s.who2]:[])};},[lv,sc]);
    // (g) 相手と自分の絵が重ならない
    const g=await p.evaluate(whos=>whos.map(who=>{const me=__SQ.mePos(who);return who.filter(x=>x[0]!=='dog').map(x=>Math.abs(x[1]-me[0]));}),info.whos);
    g.forEach(a=>a.forEach(d=>{if(d<36)ng('(g) '+tag+' ep'+ep+' '+lv+' '+sc+' overlap diff='+d);}));
    for(let li=0;li<info.pre;li++){await p.evaluate(([sc,li])=>{const S=__SQ.S;S.sc=sc;S.phase='pre';S.li=li;__SQ.render();},[sc,li]);await chk('ep'+ep+' '+lv+' '+sc+' pre'+li);}
    for(const how of ['tile','type','voice','abc']){await p.evaluate(([sc,how])=>{const S=__SQ.S;S.sc=sc;S.phase='key';S.li=0;S.how=how;__SQ.T.pool=[];__SQ.T.peek=true;__SQ.T.howOpen=false;__SQ.render();},[sc,how]);await chk('ep'+ep+' '+lv+' '+sc+' key '+how);
     const q=await p.evaluate(()=>!!document.querySelector('.keyq .kqa')&&!!document.querySelector('.keyq .kqt')&&!!document.querySelector('#cv'));if(!q)ng('(f) '+tag+' ep'+ep+' '+lv+' '+sc+' question line missing');}
    await p.evaluate(()=>{__SQ.T.peek=false;__SQ.S.phase='done';__SQ.render();});await chk('ep'+ep+' '+lv+' '+sc+' done');
    for(let li=0;li<info.post;li++){await p.evaluate(([sc,li])=>{const S=__SQ.S;S.sc=sc;S.phase='post';S.li=li;__SQ.render();},[sc,li]);await chk('ep'+ep+' '+lv+' '+sc+' post'+li);}
    if(ep===2&&lv==='a1'&&(tag==='phone'||tag==='ipadL')){await p.evaluate(sc=>{const S=__SQ.S;S.sc=sc;S.phase='pre';S.li=1;__SQ.render();scrollTo(0,0);},sc);await p.screenshot({path:SHOT+tag+'_'+sc+'.png'});await (await p.$('#cv')).screenshot({path:SHOT+tag+'_cv_'+sc+'.png'});}}
   // これまでの話
   await p.evaluate(ep=>{const S=__SQ.S;S.log=['s1','s2','s3','s4','s5','s6','s7'].map((s,i)=>({t:i,ep:ep,lv:'a1',sc:s,en:'x',said:'x',how:'tile'}));S.set.lv='a1';S.scr='recall';__SQ.render();document.querySelectorAll('#rcl [data-i]').forEach(e=>e.classList.add('in'));},ep);await chk('recall ep'+ep);
   const rn=await p.evaluate(()=>document.querySelectorAll('.rbp').length);if(rn!==7)ng('(f) '+tag+' recall ep'+ep+' places='+rn);}
  // (g) 相手の人数 1〜2 人の、いろいろな自分のキャラクター（車いす・クラッチ）でも描ける
  await p.evaluate(()=>{const S=__SQ.S;for(const mv of ['chair','crutch','cane']){S.av.move=mv;for(const sc of ['s1','s2','s3','s4','s5','s6','s7']){S.scr='scene';S.sc=sc;S.phase='pre';S.li=0;__SQ.render();}}});
  out.push('(f)(g) '+tag+' '+w+'x'+hh+' screens checked='+n+' overflow='+bad+' small='+small);await p.context().close();}
 console.log(out.join('\n'));console.log('ERR',errs);await b.close();process.exit(errs.length?1:0);})();
