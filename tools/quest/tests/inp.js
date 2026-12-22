const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const out=[];
const html=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');
async function toKey(fr,page){await fr.click('[data-a=newgame]:visible');await fr.click('.mktop [data-a=makerok]');for(let i=0;i<3;i++)await fr.click('[data-a=callsay]');await fr.click('[data-a=callend]');await fr.click('[data-a=next]');await fr.click('[data-a=next]');}
for(const [w,hh,tag] of [[390,844,'phone'],[1180,820,'ipadL']]){
 // 単体
 const p=await (await b.newContext({viewport:{width:w,height:hh}})).newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 await p.addInitScript(()=>{const S=window.speechSynthesis;if(S){S.speak=function(){};S.cancel=function(){};}});
 await p.goto('file:///home/claude/sunlit-path/quest.html');await toKey(p);
 const ov=async n=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(o)out.push(tag+' OVERFLOW '+n);};
 const tabs=await p.evaluate(()=>[...document.querySelectorAll('[data-a=how]')].map(e=>e.dataset.v).join(','));
 // ABC キーボード
 await p.evaluate(()=>__SQ.ACT.how({v:'abc'}));await ov('abc');await p.click('[data-a=caps]');for(const c of ['Y','e','s',' ','i',' ','a','m']){await p.click('.kb [data-a=key][data-v="'+c+'"]');}
 const typed=await p.evaluate(()=>__SQ.T.txt);await p.screenshot({path:'/home/claude/sq/shot/inp_abc_'+tag+'.png'});
 await p.click('[data-a=kbl][data-v=qwerty]');await ov('qwerty');await p.click('[data-a=txtok]');const ph1=await p.evaluate(()=>__SQ.S.phase+'/'+__SQ.S.log.slice(-1)[0].how);
 // 次の場面：声で（枠に入れる）
 await p.click('[data-a=next]');for(let i=0;i<8;i++){const ph=await p.evaluate(()=>__SQ.S.phase);if(ph==='key')break;await p.click('[data-a=next]');}
 await p.evaluate(()=>__SQ.ACT.how({v:'voice'}));await ov('voice');await p.fill('#ti',"I'm from Japan");await p.click('[data-a=typeok]');const ph2=await p.evaluate(()=>__SQ.S.phase+'/'+__SQ.S.log.slice(-1)[0].how);
 // 次：手書き（読み取りなし → 書いてからキーボードで入れる）
 for(let i=0;i<10;i++){const ph=await p.evaluate(()=>__SQ.S.phase);if(ph==='key')break;await p.click('[data-a=next]');}
 await p.evaluate(()=>__SQ.ACT.how({v:'hand'}));await ov('hand');
 const box=await p.locator('#hc').boundingBox();await p.mouse.move(box.x+20,box.y+20);await p.mouse.down();await p.mouse.move(box.x+120,box.y+60);await p.mouse.move(box.x+200,box.y+30);await p.mouse.up();
 const strokes=await p.evaluate(()=>__SQ.T.strokes.length);await p.screenshot({path:'/home/claude/sq/shot/inp_hand_'+tag+'.png'});
 /* v0.4.2：公開版の手書きも「文字にする」を押してから、キーボードで直す */await p.evaluate(()=>__SQ.ACT.read());await p.waitForFunction(()=>__SQ.T.read&&!__SQ.T.busy);await p.evaluate(()=>__SQ.ACT.clr({}));
 await p.click('[data-a=hwfull]');const full=await p.evaluate(()=>!!document.querySelector('.hw.full'));await p.click('[data-a=hwfull]');
 await p.click('[data-a=clr]');for(const c of 'is milo big'){await p.click('.kb [data-a=key][data-v="'+c+'"]');}await p.click('[data-a=txtok]');const ph3=await p.evaluate(()=>__SQ.S.phase+'/'+__SQ.S.log.slice(-1)[0].how);
 await p.click('[data-a=next]');for(let i=0;i<10;i++){const sc=await p.evaluate(()=>__SQ.S.scr);if(sc==='map')break;await p.click('[data-a=next]');}
 await p.click('[data-a=place][data-v=s4]');for(let i=0;i<10;i++){const ph=await p.evaluate(()=>__SQ.S.phase);if(ph==='key')break;await p.click('[data-a=next]');}
 await p.evaluate(()=>__SQ.ACT.how({v:'photo'}));await ov('photo');const photoUi=await p.evaluate(()=>!!document.querySelector('#ph'));
 out.push(tag+' tabs='+tabs+' typed='+JSON.stringify(typed)+' abc='+ph1+' voice='+ph2+' hand strokes='+strokes+' full='+full+' '+ph3+' photoUi='+photoUi);
 // Sunlit Path の中：読み取り（サーバーのまね）と、ニックネーム
 const q=await (await b.newContext({viewport:{width:w,height:hh}})).newPage();q.on('pageerror',e=>errs.push(tag+' emb: '+e.message));
 await q.addInitScript(()=>{const S=window.speechSynthesis;if(S){S.speak=function(){};S.cancel=function(){};}});
 await q.goto('file:///home/claude/sunlit-path/index.html');await q.waitForTimeout(300);
 await q.evaluate(()=>{__WP.S.nick='まる';window.google={script:{run:{withSuccessHandler(f){this._s=f;return this;},withFailureHandler(f){return this;},readImage(o){const s=this._s;window.__ocrCalled=(o.img||'').slice(0,22);setTimeout(()=>s({text:'Yes I am'}),50);}}}};});
 await q.evaluate(h=>__WP.questOpen(h),html);await q.waitForTimeout(400);
 const fr=q.frames().find(f=>f.url().indexOf('about:srcdoc')===0);
 await fr.click('[data-a=newgame]:visible');const nick=await fr.inputValue('#nm');const note=await fr.textContent('#nmn');
 await fr.click('.mktop [data-a=makerok]');for(let i=0;i<3;i++)await fr.click('[data-a=callsay]');await fr.click('[data-a=callend]');await fr.click('[data-a=next]');const line=await fr.textContent('.en');await fr.click('[data-a=next]');
 await fr.evaluate(()=>__SQ.ACT.how({v:'hand'}));const hasRead=await fr.evaluate(()=>!!document.querySelector('[data-a=read]'));
 await fr.locator("#hc").scrollIntoViewIfNeeded();const fb=await fr.locator("#hc").boundingBox();await q.mouse.move(fb.x+20,fb.y+20);await q.mouse.down();await q.mouse.move(fb.x+100,fb.y+50);await q.mouse.up();
 await fr.click('[data-a=read]');await q.waitForTimeout(300);const got=await fr.evaluate(()=>__SQ.T.txt+'|ocr='+__SQ.T.ocr);const called=await q.evaluate(()=>window.__ocrCalled);
 await fr.click('[data-a=txtok]');const ph=await fr.evaluate(()=>__SQ.S.phase+'/'+__SQ.S.log.slice(-1)[0].how);
 out.push(tag+' EMB nick='+nick+' note='+note+' line='+line+' readBtn='+hasRead+' ocr='+got+' called='+called+' '+ph);
}
console.log(out.join('\n'));console.log('ERR',errs);await b.close();})();
