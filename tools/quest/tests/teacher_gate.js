// 先生用モードと、「まだ入れない」のしくみの試験（v0.3）
// 動かし方：NODE_PATH=$(npm root -g) node teacher_gate.js
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_ep2/';
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid"]};
const errs=[],out=[];const ng=m=>errs.push(m);
// 生徒の保存：第1話の途中（地図。パン屋だけ済んでいる）
const MID={scr:'map',at:'map',name:'そら',av:AV,call:3,sc:'s4',li:0,phase:'post',done:{s1:true,s2:true,s3:true,s4:true},clue:{bread:true},words:[{en:'Yes, I am.',ja:'x'},{en:"I'm from Japan.",ja:'x'},{en:'Is Milo big?',ja:'x'},{en:'Do you know Milo?',ja:'x'}],
 log:['s1','s2','s3','s4'].map((s,i)=>({t:i+1,ep:1,lv:'a1',sc:s,en:'x',said:'x',how:'tile'})),set:{rate:0.85,ja:true,furi:false,kana:false,kbl:'qwerty',kbv:2,fs:1,bold:false,lv:'a1'},how:'tile',ended:false};
async function page(b,w,hh,tag,save){const p=await (await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:1})).newPage();
 p.on('pageerror',e=>ng(tag+': '+e.message));p.on('console',m=>{if(m.type()==='error')ng(tag+' console: '+m.text());});
 await p.addInitScript(()=>{const S=window.speechSynthesis;if(S){S.speak=function(){};S.cancel=function(){};}});
 /* 学校版のまね：サーバーが「先生です」と答える */
 await p.addInitScript(()=>{function R(){this.ok=null;}R.prototype.withSuccessHandler=function(f){var r=new R();r.ok=f;return r;};R.prototype.withFailureHandler=function(){return this;};R.prototype.isQuestTeacher=function(){var f=this.ok;setTimeout(function(){f&&f(true);},20);};window.google={script:{run:new R()}};});
 await p.goto(URL);if(save){await p.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[KEY,save]);await p.reload();}await p.waitForTimeout(150);return p;}
const over=p=>p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
const rec=p=>p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));return JSON.stringify({log:o.log.length,words:o.words.length,ended:o.ended,fin:o.fin,ep:o.ep,at:o.at,sc:o.sc,phase:o.phase,done:o.done,clue:o.clue,park:o.park,lvl:1+Math.floor(o.words.length/2)});},KEY);
const said=p=>p.evaluate(()=>{const seen={};__SQ.S.log.forEach(e=>{seen[e.ep+e.sc]=1;});return Object.keys(seen).length;});
const tiles=async p=>{await p.evaluate(()=>__SQ.ACT.how({v:'tile'}));const words=await p.evaluate(()=>cur().key.tiles);for(const wd of words)await p.evaluate(wd=>[...document.querySelectorAll('[data-a=put]')].find(e=>e.textContent===wd).click(),wd);await p.click('[data-a=tileok]');};
const toKey=async p=>{for(let i=0;i<10;i++){if(await p.evaluate(()=>__SQ.S.phase)==='key')return;await p.click('[data-a=next]');}};
const toMapOrNext=async p=>{for(let i=0;i<12;i++){const s=await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.phase);if(!/^scene\/(done|post)/.test(s))return;await p.click('[data-a=next]');}};
(async()=>{const b=await chromium.launch();
 for(const [w,hh,tag] of [[390,700,'phone'],[360,640,'phoneS'],[844,390,'phoneL'],[820,1180,'ipadP'],[1180,820,'ipadL']]){
  // ================= 「まだ入れない」：第1話の地図 =================
  let p=await page(b,w,hh,'gate-'+tag,Object.assign({},MID,{done:{s1:true,s2:true,s3:true},clue:{},log:MID.log.slice(0,3),words:MID.words.slice(0,3),sc:'s3'}));
  await p.click('[data-a=cont]:visible');await p.click('[data-a=rcall]');await p.click('[data-a=rcgo]');
  const press=async id=>{await p.click('[data-a=place][data-v='+id+']');return p.evaluate(()=>({scr:__SQ.S.scr,sc:__SQ.S.sc,msg:(document.querySelector('#gatebox')||{}).textContent||'',dis:[...document.querySelectorAll('[data-a=place][data-lock]')].filter(e=>e.disabled).length,marks:[...document.querySelectorAll('[data-a=place][data-lock]')].map(e=>e.textContent).join('|'),vis:(()=>{const e=document.querySelector('#gatebox');if(!e)return false;const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})()}));};
  const g=[];
  let r=await press('s6');g.push(r.msg);if(r.scr!=='map'||!/道は、まだ分からない/.test(r.msg)||!/パン屋か図書館/.test(r.msg)||r.dis||!/🚧 まだ入れない/.test(r.marks)||!r.vis)ng(tag+' ep1 gate (no clue) '+JSON.stringify(r));
  if(await over(p))ng(tag+' overflow ep1 gate');if(tag==='phone'){await p.screenshot({path:SHOT+'phone_gate_ep1_lake.png'});}
  await p.click('[data-a=gateok]');if(await p.$('#gatebox'))ng(tag+' gate box should close');
  await p.click('[data-a=place][data-v=s4]');await toKey(p);await tiles(p);await toMapOrNext(p);
  r=await press('s6');g.push(r.msg);if(r.scr!=='map'||!/図書館で聞いてみよう/.test(r.msg))ng(tag+' ep1 gate (bread only) '+JSON.stringify(r));
  // 図書館だけ済んでいるとき
  await p.evaluate(()=>{const S=__SQ.S;S.clue={lake:true};S.done={s1:true,s2:true,s3:true,s5:true};__SQ.T.gate=null;__SQ.render();});
  r=await press('s6');g.push(r.msg);if(r.scr!=='map'||!/先にパン屋へ行こう/.test(r.msg))ng(tag+' ep1 gate (lake only) '+JSON.stringify(r));
  await p.evaluate(()=>{const S=__SQ.S;S.clue={bread:true};S.done={s1:true,s2:true,s3:true,s4:true};__SQ.T.gate=null;__SQ.render();});
  await p.click('[data-a=place][data-v=s5]');await toKey(p);await tiles(p);await toMapOrNext(p);
  const open1=await p.evaluate(()=>({toast:(document.querySelector('.toast')||{}).textContent||'',lock:document.querySelectorAll('[data-a=place][data-lock]').length}));if(!/湖へ行こう/.test(open1.toast)||open1.lock)ng(tag+' ep1 lake should open '+JSON.stringify(open1));
  await p.click('[data-a=place][data-v=s6]');const in1=await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc);if(in1!=='scene/s6')ng(tag+' ep1 lake enter '+in1);
  // ================= 話の一覧：第2話は、まだ入れない =================
  await p.evaluate(()=>{__SQ.ACT.pause();__SQ.ACT.pauseyes();});
  await p.click('[data-a=eplock][data-v="2"]');const el=await p.evaluate(()=>({scr:__SQ.S.scr,ep:__SQ.S.ep,msg:(document.querySelector('#gatebox')||{}).textContent||'',h:Math.round(document.querySelector('[data-a=eplock]').getBoundingClientRect().height),dis:document.querySelector('[data-a=eplock]').disabled}));
  if(el.scr!=='title'||el.ep!==1||!/第1話をクリアすると、市場へ行けます/.test(el.msg)||el.h<40||el.dis)ng(tag+' episode lock '+JSON.stringify(el));if(await over(p))ng(tag+' overflow episode lock');
  if(tag==='phone'){await p.evaluate(()=>scrollTo(0,document.querySelector('.eps').getBoundingClientRect().top+scrollY-8));await p.screenshot({path:SHOT+'phone_gate_eplist.png'});}
  await p.context().close();
  // ================= 「まだ入れない」：第2話の地図 =================
  p=await page(b,w,hh,'gate2-'+tag,Object.assign({},MID,{ep:2,fin:{1:true},ended:true,park:{1:{at:'end',sc:'s7',li:0,phase:'post',done:{s1:true,s2:true,s3:true,s4:true,s5:true,s6:true,s7:true},clue:{bread:true,lake:true}}},scr:'map',at:'map',sc:'s3',done:{s1:true,s2:true,s3:true},clue:{}}));
  await p.click('[data-a=epsel][data-v="2"]');await p.click('[data-a=cont]:visible');if(await p.$('[data-a=rcgo]'))await p.click('[data-a=rcgo]');
  const press2=async id=>{await p.click('[data-a=place][data-v='+id+']');return p.evaluate(()=>({scr:__SQ.S.scr,msg:(document.querySelector('#gatebox')||{}).textContent||'',n:document.querySelectorAll('[data-a=place][data-lock]').length}));};
  r=await press2('s5');g.push(r.msg);if(r.scr!=='map'||!/魚の店は、まだ開いていない/.test(r.msg)||!/野菜の店へ行こう/.test(r.msg)||r.n!==2)ng(tag+' ep2 gate fish '+JSON.stringify(r));
  if(tag==='phone'){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_gate_ep2_fish.png'});}
  r=await press2('s6');g.push(r.msg);if(r.scr!=='map'||!/まだ焼けていない/.test(r.msg)||!/野菜の店へ行こう/.test(r.msg))ng(tag+' ep2 gate bakery(1) '+JSON.stringify(r));if(await over(p))ng(tag+' overflow ep2 gate');
  await p.click('[data-a=place][data-v=s4]');await toKey(p);await tiles(p);await toMapOrNext(p);
  r=await press2('s6');g.push(r.msg);if(r.scr!=='map'||!/魚の店へ行こう/.test(r.msg)||r.n!==1)ng(tag+' ep2 gate bakery(2) '+JSON.stringify(r));
  await p.click('[data-a=place][data-v=s5]');const in5=await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc);if(in5!=='scene/s5')ng(tag+' ep2 fish enter '+in5);
  await toKey(p);await tiles(p);await toMapOrNext(p);await p.click('[data-a=place][data-v=s6]');const in6=await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc);if(in6!=='scene/s6')ng(tag+' ep2 bakery enter '+in6);
  if(tag==='phone')out.push('入れない理由:\n  '+g.join('\n  '));
  await p.context().close();
  // ================= 先生用モード =================
  p=await page(b,w,hh,'tch-'+tag,MID);
  await p.click('[data-a=cont]:visible');await p.click('[data-a=rcall]');await p.click('[data-a=rcgo]');
  await p.evaluate(()=>store());/* 古い形の保存を、今の形で書き直してから比べる */const before=await rec(p),saidBefore=await said(p);
  await p.click('[data-a=go][data-v=set]');
  const pos=await p.evaluate(()=>{const c=document.querySelector('.tchc'),all=[...document.querySelectorAll('#app .card')];return {last:all[all.length-1]===c,on:__SQ.tchOn()};});if(!pos.last||pos.on)ng(tag+' teacher card should be the last card '+JSON.stringify(pos));
  await p.click('[data-a=tchask]');const ask=await p.evaluate(()=>({on:__SQ.tchOn(),q:document.querySelector('.tchc').textContent}));if(ask.on||!/先生用モードにしますか/.test(ask.q))ng(tag+' confirm '+JSON.stringify(ask));
  if(await over(p))ng(tag+' overflow teacher confirm');
  if(tag==='phone'){await p.evaluate(()=>document.querySelector('.tchc').scrollIntoView({block:'center'}));await p.screenshot({path:SHOT+'phone_teacher_confirm.png'});}
  await p.click('[data-a=tchno]');if(await p.evaluate(()=>__SQ.tchOn()))ng(tag+' いいえ should not turn on');
  await p.click('[data-a=tchask]');await p.click('[data-a=tchyes]');
  const t0=await p.evaluate(()=>({on:__SQ.tchOn(),scr:__SQ.S.scr,bar:(document.querySelector('.tchbar')||{}).textContent||'',open2:__SQ.epOpen(2),sel:document.querySelectorAll('[data-a=epsel]').length,lock:document.querySelectorAll('[data-a=eplock]').length,newg:[...document.querySelectorAll('[data-a=newgame]')].filter(e=>e.offsetParent).length,cont:[...document.querySelectorAll('[data-a=cont]')].filter(e=>e.offsetParent).length,
   barC:(()=>{const e=document.querySelector('.tchbar'),cs=getComputedStyle(e);const L=c=>{const m=c.match(/\d+/g).map(Number).map(v=>{v/=255;return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4);});return 0.2126*m[0]+0.7152*m[1]+0.0722*m[2];};const a=L(cs.color),bb=L(cs.backgroundColor);return Math.round((Math.max(a,bb)+0.05)/(Math.min(a,bb)+0.05)*10)/10;})(),offH:Math.round(document.querySelector('.tchbar [data-a=tchoff]').getBoundingClientRect().height)}));
  if(!t0.on||t0.scr!=='title'||!/先生用モード/.test(t0.bar)||!t0.open2||t0.sel!==2||t0.lock||t0.newg||t0.cont!==1||t0.barC<4.5||t0.offH<40)ng(tag+' teacher on '+JSON.stringify(t0));
  if(await over(p))ng(tag+' overflow teacher title');
  if(tag==='phone'){await p.screenshot({path:SHOT+'phone_teacher_title.png'});}
  // 第2話を開く → 場面を前後に動く
  await p.click('[data-a=epsel][data-v="2"]');await p.click('[data-a=cont]:visible');
  const walk=[await p.evaluate(()=>__SQ.S.ep+__SQ.S.sc)];
  for(let i=0;i<6;i++){await p.click('[data-a=tnext]');walk.push(await p.evaluate(()=>__SQ.S.sc));if(await over(p))ng(tag+' overflow teacher scene '+i);}
  const endDis=await p.evaluate(()=>document.querySelector('[data-a=tnext]').disabled);
  await p.click('[data-a=tprev]');await p.click('[data-a=tprev]');walk.push(await p.evaluate(()=>__SQ.S.sc));
  if(walk.join(',')!=='2s1,s2,s3,s4,s5,s6,s7,s5'||!endDis)ng(tag+' teacher walk '+walk.join(',')+' endDis='+endDis);
  // 「言えたことにする」と、ふつうに答える：どちらも記録に入らない
  await toKey(p);const hs=await p.evaluate(()=>[...document.querySelectorAll('.tchnav .b')].map(e=>Math.round(e.getBoundingClientRect().height)));if(hs.length!==3||hs.some(v=>v<40))ng(tag+' teacher nav buttons '+hs);
  if(await over(p))ng(tag+' overflow teacher key');
  if(tag==='phone'){await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:SHOT+'phone_teacher_scene.png'});}
  await p.click('[data-a=tpass]');const ph1=await p.evaluate(()=>__SQ.S.phase);if(ph1!=='done')ng(tag+' tpass '+ph1);
  await p.click('[data-a=tnext]');await toKey(p);await tiles(p);const ph2=await p.evaluate(()=>__SQ.S.phase);if(ph2!=='done')ng(tag+' teacher answer '+ph2);
  // 最後まで進めても、クリアの印は付かない。地図は全部の場所に入れる
  await toMapOrNext(p);
  const mp=await p.evaluate(()=>({scr:__SQ.S.scr,lock:document.querySelectorAll('[data-a=place][data-lock]').length,dis:[...document.querySelectorAll('[data-a=place]')].filter(e=>e.disabled).length,fin:!!document.querySelector('[data-a=place][data-v=s7]')}));if(mp.scr!=='map'||mp.lock||mp.dis||!mp.fin)ng(tag+' teacher map '+JSON.stringify(mp));
  if(await over(p))ng(tag+' overflow teacher map');
  await p.click('[data-a=place][data-v=s7]');await toKey(p);await p.click('[data-a=tpass]');await toMapOrNext(p);
  const te=await p.evaluate(()=>({scr:__SQ.S.scr,fin2:!!__SQ.S.fin[2],ended:__SQ.S.ended}));if(te.scr!=='end'||te.fin2||te.ended)ng(tag+' teacher end '+JSON.stringify(te));
  await p.click('[data-a=again]');
  // 読みこみ直しても、先生用モードのまま。Sunlit Path が読む log・ended は、そのまま
  await p.reload();await p.waitForTimeout(150);const mid=JSON.parse(await rec(p)),b0=JSON.parse(before);
  if(!(await p.evaluate(()=>__SQ.tchOn()))||mid.log!==b0.log||mid.words!==b0.words||mid.ended!==b0.ended)ng(tag+' teacher reload '+JSON.stringify(mid));
  // オフ：元の進み具合にもどる。記録は、オンにする前と同じ
  await p.click('.tchbar [data-a=tchoff]');
  const after=await rec(p),saidAfter=await said(p);
  const t1=await p.evaluate(()=>({on:__SQ.tchOn(),bar:!!document.querySelector('.tchbar'),open2:__SQ.epOpen(2),lock:document.querySelectorAll('[data-a=eplock]').length,n1:document.querySelectorAll('.ep')[0].querySelector('.eps2').textContent,tch:JSON.parse(localStorage.getItem('sunlit_quest_01')).tch}));
  if(after!==before||saidAfter!==saidBefore||t1.on||t1.bar||t1.open2||t1.lock!==1||!/4 \/ 7/.test(t1.n1)||t1.tch!==null)ng(tag+' teacher off: before='+before+' after='+after+' '+JSON.stringify(t1));
  await p.click('[data-a=cont]:visible');await p.click('[data-a=rcall]');await p.click('[data-a=rcgo]');const back=await p.evaluate(()=>__SQ.S.ep+'/'+__SQ.S.scr+'/'+document.querySelectorAll('[data-a=place][data-lock]').length);if(back!=='1/map/1')ng(tag+' after off resume '+back);
  await p.context().close();
  // キャラクターを作る前の人が、タイトルから先生用モードにする → オフにすると、元（キャラクターなし）にもどる
  p=await page(b,w,hh,'tch0-'+tag);
  await p.click('[data-a=tchask]');await p.click('[data-a=tchyes]');await p.click('[data-a=epsel][data-v="2"]');await p.click('[data-a=cont]:visible');
  const f0=await p.evaluate(()=>__SQ.S.ep+'/'+__SQ.S.scr+'/'+__SQ.S.sc);await p.click('[data-a=tnext]');await p.click('.tchbar [data-a=tchoff]');
  const f1=await p.evaluate(k=>{const o=JSON.parse(localStorage.getItem(k));return {av:o.av,ep:o.ep,log:o.log.length,at:o.at,start:[...document.querySelectorAll('[data-a=newgame]')].filter(e=>e.offsetParent).length};},KEY);
  if(f0!=='2/scene/s1'||f1.av!==null||f1.ep!==1||f1.log||f1.at||f1.start!==1)ng(tag+' teacher from fresh '+f0+' '+JSON.stringify(f1));
  await p.context().close();
  out.push(tag+' '+w+'x'+hh+': gates ep1/ep2 ok, episode lock ok, teacher on/walk('+walk.join('>')+')/off ok, bar contrast='+t0.barC);}
 console.log(out.join('\n'));console.log('ERR',errs);await b.close();process.exit(errs.length?1:0);})();
