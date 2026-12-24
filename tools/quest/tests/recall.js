// v0.8 続きから：これまでの話（流れる）→ 文法の札 → えらんで練習 → いつでも続きへ
const {chromium}=require('playwright');const URL='file://'+require('path').resolve(__dirname,'../../../quest.html'),KEY='sunlit_quest_01',SHOT=__dirname+'/shots_adv/';require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"chair",bag:"none",bagc:0,acc:[]},errs=[],ng=m=>errs.push(m);
const L=(ep,sc,lv)=>({t:1,ep,lv:lv||'a1',sc,en:'x',said:'x',how:'type'});
(async()=>{const b=await chromium.launch();for(const [w,h,tag,voice] of [[390,660,'phone',1],[360,600,'small',0],[820,1180,'ipadP',1],[1180,820,'ipadL',1],[844,390,'phoneL',1]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>ng(tag+' '+e.message));
 // 声のまね：voice=1 は文の長さで終わる。0 は「終わった」が来ない機器
 await p.addInitScript(v=>{window.__sd=[];let t;const s=speechSynthesis;s.speak=u=>{__sd.push([u.text,u.rate]);if(v)t=setTimeout(()=>u.onend&&u.onend(),120);};s.cancel=()=>clearTimeout(t);},voice);
 const seed=async o=>{await p.goto(URL);await p.evaluate(([K,o])=>localStorage.setItem(K,JSON.stringify(o)),[KEY,o]);await p.reload();};
 const base={scr:'title',at:'walk',name:'Sora',av:AV,ep:1,how:'type',done:{s1:true,s2:true,s3:true,s4:true,s5:true},log:['s1','s2','s3','s4','s5'].map(s=>L(1,s)),words:[],weak:{'1a1s1':1,'1a1s4':1},rv:{'1a1s3':1},set:{rate:.85,ja:true,furi:false,kana:false,fs:1,lv:'a1',walk:true}};
 const st=()=>p.evaluate(()=>({scr:__SQ.S.scr,show:document.querySelectorAll('#rcl .in').length,all:document.querySelectorAll('#rcl [data-i]').length,ch:document.querySelectorAll('.rcch.in .rcc').length,st:__SQ.T.rvs&&__SQ.T.rvs.st}));
 const lay=async n=>{const r=await p.evaluate(()=>({o:document.documentElement.scrollWidth>innerWidth+1,s:[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent&&!e.closest('.qbar')&&!e.closest('.hud')&&e.getBoundingClientRect().height<40).map(e=>e.dataset.a),cut:[...document.querySelectorAll('#app button')].filter(e=>e.offsetParent&&e.scrollWidth>e.clientWidth+2).map(e=>e.dataset.a+':'+e.innerText)}));if(r.o||r.s.length||r.cut.length)ng(tag+' '+n+JSON.stringify(r));};
 await seed(base);await p.click('[data-a=cont]:visible');let s=await st();if(s.scr!=='recall')ng(tag+' 初めの画面 '+s.scr);await p.waitForTimeout(900);const mid=await st();if(voice&&!(mid.show>0&&mid.show<mid.all))ng(tag+' 流れない '+JSON.stringify(mid));if(mid.ch)ng(tag+' 札が早い');await p.screenshot({path:SHOT+'rc_'+tag+'1.png'});
 if(!voice){await p.waitForTimeout(6000);const m2=await st();if(m2.show<=mid.show)ng(tag+' 声が来ないと止まる');await p.click('[data-a=rcall]');}else await p.waitForTimeout(3500);
 s=await st();if(s.show!==s.all||s.ch!==4)ng(tag+' 終わり '+JSON.stringify(s));// 3場面＋★の s1（s4 は流した中）
 const rt=await p.evaluate(()=>[__sd[0][1],document.querySelectorAll('.rcw:not(.ok2)').length]);if(rt[0]!==1.25||rt[1]!==2)ng(tag+' 速さ・★ '+rt);await p.waitForTimeout(700);await lay('札');await p.screenshot({path:SHOT+'rc_'+tag+'2.png'});
 // 練習
 await p.click('.rcc.wk');for(let i=0;i<30;i++){s=await st();await lay('練習'+s.st);if(s.st===0||s.st===2||s.st===4)await p.screenshot({path:SHOT+'rc_'+tag+'_p'+s.st+'.png'});if(s.st===5)break;
  if((s.st===2||s.st===3)&&!(await p.$('.ok'))){await p.click('[data-a=rvans][data-v="2"]');if(!(await p.$('.adhint')))ng(tag+' ちがう時の案内');await p.click('[data-a=rvans][data-v="1"]');}
  if(s.st===4&&!(await p.$('.ok'))){const en=await p.evaluate(()=>__SQ.rvTgt(__SQ.T.rvs.k,__SQ.T.rvs.n).en);await p.fill('#ti','banana');await p.click('[data-a=typeok]');if(await p.$('.ok'))ng(tag+' まちがいが通る');await p.fill('#ti',en.toLowerCase().replace(/[.?!']/g,''));await p.keyboard.press('Enter');if(!(await p.$('.ok')))ng(tag+' 言えたが通らない '+en);}
  await p.click('[data-a=rvnext]');}
 const k=await p.evaluate(()=>[Object.keys(__SQ.S.weak),Object.keys(__SQ.S.rv)]);if(k[0].length!==1||k[1].length!==2)ng(tag+' ✔ '+JSON.stringify(k));
 await p.click('.rvnx [data-a=rvend]');s=await st();if(s.scr!=='recall'||s.ch<3)ng(tag+' もどり '+JSON.stringify(s));await p.click('[data-a=rcmore]');s=await st();if(s.all!==20)ng(tag+' 最初から '+s.all);await p.click('[data-a=rcall]');await p.click('[data-a=rcsp][data-v="1"]');
 // 訳を消しても、流れ直さない
 const lab=await p.$('[data-a=tja]');if(lab&&await lab.isVisible()){await lab.click();s=await st();if(s.show!==s.all)ng(tag+' 訳で流れ直す');await lab.dispose();}
 await p.click('[data-a=rcgo]');s=await st();if(s.scr!=='walk')ng(tag+' 続きへ '+s.scr);if(await p.evaluate(()=>speechSynthesis.speaking))ng(tag+' 声が残る');
 // すぐに「続きへ」も押せる
 await seed(base);await p.click('[data-a=cont]:visible');await p.click('[data-a=rcgo]');s=await st();if(s.scr!=='walk')ng(tag+' すぐ続きへ '+s.scr);
 // 新しい話の始めは、前の話を思い出してから
 await seed({...base,ep:2,at:'',fin:{1:true},done:{}});await p.click('[data-a=cont]:visible');s=await st();const t=await p.evaluate(()=>document.querySelector('.rchead')&&document.querySelector('.rchead').innerText);if(s.scr!=='recall'||!/1話/.test(t||''))ng(tag+' 次の話 '+s.scr+t);await p.click('[data-a=rcgo]');s=await st();if(!/walk|scene/.test(s.scr))ng(tag+' 次の話へ '+s.scr);
 console.log(tag,JSON.stringify(rt),t&&t.slice(0,30).replace(/\n/g,' '),'→',s.scr);await p.close();}
console.log('ERR',errs);await b.close();})();
