// v0.6：ふりかえり（続きの前のチェック）・ワンポイント・地図の最後の1ページ（前の話にもどる）
const {chromium}=require('playwright');const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_adv/';require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"chair",bag:"none",bagc:0,acc:[]},errs=[],ng=(m)=>errs.push(m);
(async()=>{const b=await chromium.launch();
for(const [w,h,tag] of [[360,640,'small'],[390,844,'phone'],[820,1180,'ipadP'],[1180,820,'ipadL']]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>ng(tag+' '+e.message));
 const seed=async o=>{await p.goto(URL);await p.evaluate(([K,o])=>localStorage.setItem(K,JSON.stringify(o)),[KEY,o]);await p.reload();};
 const lay=async n=>{const r=await p.evaluate(()=>({o:document.documentElement.scrollWidth>innerWidth+1,s:[...document.querySelectorAll('button')].filter(e=>e.offsetParent&&(e.getBoundingClientRect().height<40||e.getBoundingClientRect().width<40)).map(e=>e.dataset.a)}));if(r.o)ng(tag+' over '+n);const sm=r.s.filter(a=>/^(rv|roam|adsay|adopt)/.test(a));if(sm.length)ng(tag+' small '+n+sm);};
 const L=(ep,sc,t)=>({t,ep,lv:'a1',sc,en:'x',said:'x',how:'type'});
 // ① 第3話の途中の人（前の版の記録）。手本を見た文が先に出る。チェックに合うまで続きに進めない
 const base={scr:'title',at:'walk',name:'Sora',av:AV,ep:3,fin:{1:true,2:true},done:{s1:1,s2:1},clue:{m1:true},park:{},words:[],how:'type',log:[L(1,'s1',1),L(1,'s2',2),L(2,'s1',3),L(3,'s1',4),L(3,'s2',5)],weak:{'1a1s2':1},w:{ep:3,x:14,y:12,d:'u'},set:{rate:.85,ja:true,furi:true,kana:false,fs:1,lv:'a1',walk:true}};
 await seed(base);await lay('title');await p.screenshot({path:SHOT+'rv_'+tag+'_title.png',fullPage:true});
 await p.click('[data-a=cont]:visible');let s=await p.evaluate(()=>[__SQ.S.scr,__SQ.T.rvs.l.join()]);if(s.join()!=='review,1a1s2,3a1s2')ng(tag+' due '+s);
 for(let i=0;i<2;i++){await lay('p0');if(!i)await p.screenshot({path:SHOT+'rv_'+tag+'_0.png'});await p.click('[data-a=rvnext]');await lay('p1');if(!i)await p.screenshot({path:SHOT+'rv_'+tag+'_1.png'});await p.click('[data-a=rvnext]');
  for(let q=0;q<2;q++){if(await p.locator('[data-a=rvnext]').count())ng(tag+' can skip');await p.click('[data-a=rvans][data-v="2"]');if(!await p.locator('.adhint').count())ng(tag+' no why');if(!q&&!i)await p.screenshot({path:SHOT+'rv_'+tag+'_2.png'});await lay('q');await p.click('[data-a=rvans][data-v="1"]');await p.click('[data-a=rvnext]');}}
 await p.click('[data-a=rvgo]');s=await p.evaluate(()=>[__SQ.S.scr,Object.keys(__SQ.S.rv).length,Object.keys(__SQ.S.weak).length]);if(!/^(walk|recall),2,0$/.test(s.join()))ng(tag+' after '+s);
 if(s[0]==='recall'){await p.click('[data-a=rcgo]');}
 // ② 途中でやめても、次もチェックから
 await seed(base);await p.click('[data-a=cont]:visible');await p.click('[data-a=rvnext]');await p.reload();if(await p.evaluate(()=>__SQ.S.scr)!=='title')ng(tag+' reload');await p.click('[data-a=cont]:visible');if(await p.evaluate(()=>__SQ.S.scr)!=='review')ng(tag+' reload2');
 // ③ 手本を見て答えると、ワンポイントが開き、弱い所の印が付く
 await p.evaluate(()=>{const S=__SQ.S;S.scr='scene';S.sc='s3';S.phase='key';__SQ.T.pool=[];__SQ.render();__SQ.ACT.how({v:'type'});__SQ.ACT.peek();});await p.fill('#ti',"I'm looking for an old map.");await p.keyboard.press('Enter');s=await p.evaluate(()=>[__SQ.S.phase,!!document.querySelector('.onep[open]'),!!__SQ.S.weak['3a1s3']]);if(s.join()!=='done,true,true')ng(tag+' onep '+s);await lay('onep');await p.screenshot({path:SHOT+'rv_'+tag+'_onep.png'});
 // ④ 前の話にもどってかけらを探す → 続きの話にもどると、元のまま
 await seed(Object.assign({},base,{fin:{1:true,2:true,3:true,4:true},ep:5,at:'walk',done:{s1:1},clue:{mbox:true},log:[],weak:{}}));const before=await p.evaluate(()=>JSON.stringify([__SQ.S.ep,__SQ.S.done,__SQ.S.clue,__SQ.S.at]));
 for(const n of [1,2,3,4]){await p.click('[data-a=roam][data-v="'+n+'"]');await lay('roam'+n);if(n===1)await p.screenshot({path:SHOT+'rv_'+tag+'_roam.png'});let g=0;
  while(g++<80){const t=await p.evaluate(()=>{const t=__SQ.W.talk;return {sh:Object.keys(__SQ.S.sh).length,talk:!!t,mode:t&&t.mode,ask:t&&t.mode==='ask'?t.ev.ask.findIndex(o=>!o.back):-1,pz:t&&t.mode==='pz'?t.ev.pz:null,g:__SQ.wkGoals().length};});
   if(t.mode==='ask')await p.click('[data-a=adopt][data-v="'+t.ask+'"]');
   else if(t.pz){if(t.pz.type==='code'){for(let i=0;i<t.pz.ans.length;i++)for(let k=0;k<+t.pz.ans[i];k++)await p.click('[data-a=pzup][data-v="'+i+'"]');await p.click('[data-a=pzok]');}else for(const a of t.pz.ans)await p.click('[data-a=pzseq][data-v="'+a+'"]');}
   else if(t.talk){await p.click('[data-a=wkok]');}
   else if(!t.g)break;
   else{if(await p.locator('[data-a=wkhint]').count())await p.click('[data-a=wkhint]');await p.click('[data-a=wkgo] >> nth=0');try{await p.waitForFunction(()=>__SQ.W.talk||(!__SQ.W.goal&&!__SQ.W.then&&!__SQ.W.path.length&&!__SQ.W.mv),null,{timeout:15000});}catch(e){ng(tag+' stuck '+n);break;}}}
  // 終えた場面が、もう一度始まらない
  const rs=await p.evaluate(()=>{const o=[];__SQ.FIELD[__SQ.S.ep].ents.forEach(e=>{if(e.on&&!e.on())return;__SQ.W.talk=null;__SQ.wkUse(e);if(__SQ.S.scr!=='walk')o.push(e.id);__SQ.S.scr='walk';});__SQ.W.talk=null;__SQ.render();return o;});if(rs.length)ng(tag+' restart '+n+rs);
  await p.click('[data-a=roamq]');const af=await p.evaluate(()=>JSON.stringify([__SQ.S.ep,__SQ.S.done,__SQ.S.clue,__SQ.S.at]));if(af!==before)ng(tag+' back '+n+af);}
 if(await p.evaluate(()=>__SQ.shN()[0])!==6)ng(tag+' shards');await lay('all');await p.screenshot({path:SHOT+'rv_'+tag+'_all.png',fullPage:true});await p.close();}
console.log('ERR',JSON.stringify(errs));await b.close();})();
