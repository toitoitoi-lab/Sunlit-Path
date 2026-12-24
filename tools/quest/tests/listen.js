// v0.7「聞いて進む」：はい・いいえ と答えるだけで、話の最後まで行けるか。読む言葉も書き出す
const {chromium}=require('playwright'),fs=require('fs');const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_walk/';fs.mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"cane",bag:"cross",bagc:3,acc:[]},errs=[],eps=(process.argv[2]||'1,2,3,4,5').split(',').map(Number),vo=process.argv[3]||'app';
(async()=>{const b=await chromium.launch();await Promise.all(eps.map(async ep=>{const log=[],p=await (await b.newContext({viewport:{width:390,height:700}})).newPage();p.on('pageerror',e=>errs.push(ep+' '+e.message));
 await p.addInitScript(()=>{window.__said=[];const s=window.speechSynthesis;if(s){s.speak=u=>{__said.push((u.lang==='en-US'?'E:':'J:')+u.text);u.onend&&u.onend();};s.cancel=()=>{};}});
 await p.goto(URL);await p.evaluate(([K,av,ep,vo])=>{const fin={};for(let i=1;i<ep;i++)fin[i]=true;localStorage.setItem(K,JSON.stringify({scr:"title",name:"Sora",av,ep,at:ep===1?"walk":null,fin,ended:ep>1,how:"type",set:{rate:.85,ja:true,furi:true,kana:true,fs:1,lv:"a1",walk:true,listen:true,lvo:vo}}));},[KEY,AV,ep,vo]);
 await p.reload();await p.evaluate(()=>__SQ.ACT.cont());await p.waitForTimeout(300);let g=0,no=0,last='',same=0,asked=new Set();
 while(g++<500){const s=await p.evaluate(()=>{const S=__SQ.S,W=__SQ.W,T=__SQ.T;return {scr:S.scr,ph:S.phase,sc:S.sc,talk:!!W.talk,mode:W.talk&&W.talk.mode,go:!!T.lsgo,i:T.lsi||0,said:__said.splice(0),live:(document.querySelector('#lslive')||{}).innerText||'',fo:document.activeElement&&document.activeElement.getAttribute('aria-label')||document.activeElement.tagName,q:(document.querySelector('.lsq')||{}).innerText};});
  if(s.said.length)log.push(...s.said);else if(vo==='sr'&&s.live!==last){log.push('L:'+s.live);last=s.live;}
  if(s.scr==='end')break;
  if(s.scr==='walk'&&!s.talk){if(s.go){await p.waitForTimeout(120);continue;}
   if(g===3)await p.screenshot({path:SHOT+'listen'+ep+'.png'});
   // 次にすることがあれば「はい」。なければ「いいえ」で順に聞き、まだ行っていない所へ
   const o=await p.evaluate(()=>{const l=__SQ.lsOpts(),i=(__SQ.T.lsi||0)%l.length;return {goal:!!l[i].g,k:l[i].e.k+l[i].e.id,n:l.length};});const enl=await p.evaluate(()=>{const o=__SQ.lsOpts(),q=o[(__SQ.T.lsi||0)%o.length],e=__SQ.lsEn(q,0,(__SQ.FIELD[__SQ.S.ep].zones?document.querySelector('.wkhead b').innerHTML.replace(/<rt>.*?<\/rt>|<[^>]+>/g,''):__SQ.FIELD[__SQ.S.ep].ja),false);return e;});if(/here\.$/.test(enl[0])||/that place|undefined/.test(enl.join(' '))||!enl[1]&&o.goal)errs.push(ep+' 英語 '+enl);const key=s.q+JSON.stringify(await p.evaluate(()=>[__SQ.S.done,__SQ.S.clue]));
   if(o.goal||(!asked.has(key)&&o.k!=='busbus')){asked.add(key);if(o.goal&&(same=last2===key?same+1:0)>6){errs.push(ep+' 進まない '+s.q);break;}var last2=key;await p.keyboard.press('y');}
   else if(no++>o.n){no=0;const hint=await p.$('[data-a=wkhint]');if(hint)await hint.click();else {errs.push(ep+' 行く所がない');break;}}else await p.keyboard.press('n');
   await p.waitForTimeout(60);continue;}no=0;
  if(s.scr==='walk'&&s.mode==='ask'){const n=await p.evaluate(()=>{const a=__SQ.W.talk.ev.ask;let i=a.findIndex(o=>!o.back);return i<0?0:i;});await p.click('[data-a=adopt][data-v="'+n+'"]');await p.waitForTimeout(40);continue;}
  if(s.scr==='walk'&&s.mode==='pz'){await p.evaluate(()=>{const z=__SQ.W.talk.ev.pz,T=__SQ.T;if(z.type==='code'){T.pzv=z.ans.split('').map(Number);__SQ.ACT.pzok();}else z.ans.forEach(a=>__SQ.ACT.pzseq({v:a}));});await p.waitForTimeout(900);continue;}
  if(s.scr==='walk'){await p.keyboard.press('ArrowUp');await p.evaluate(()=>__SQ.ACT.wkok());await p.waitForTimeout(40);continue;}
  if(s.scr==='scene'&&s.ph==='key'){if(s.sc==='s1')await p.screenshot({path:SHOT+'listen_key'+ep+'.png'});await p.evaluate(()=>{const S=__SQ.S;__SQ.T.txt=__SQ.scn(S.sc).key.en;S.how='type';__SQ.render();});await p.waitForTimeout(140);await p.evaluate(()=>__SQ.ACT.typeok());await p.waitForTimeout(140);continue;}
  if(s.scr==='scene'){const f=await p.evaluate(()=>{__SQ.ACT.next();return document.activeElement===document.body?'なし':''});if(f)errs.push(ep+' 焦点 '+f);await p.waitForTimeout(140);continue;}
  if(s.scr==='map'||s.scr==='call'){errs.push(ep+' '+s.scr);break;}
  await p.waitForTimeout(100);}
 const fin=await p.evaluate(()=>[__SQ.S.scr,Object.keys(__SQ.S.done).length]);if(fin[0]!=='end')errs.push(ep+' 終わらない '+fin);const bad=log.filter(x=>/undefined|\{|\||</.test(x));console.log('第'+ep+'話',fin.join(' '),'手数',g,'読んだ数',log.length,'おかしい',bad.slice(0,3));fs.writeFileSync('/tmp/listen'+ep+'.txt',log.join('\n'));}));
console.log('ERR',errs);await b.close();})();
