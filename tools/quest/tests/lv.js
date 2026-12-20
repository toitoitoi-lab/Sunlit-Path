const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const out=[];
const html=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');
const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>{window.__said=[];const S=window.speechSynthesis;if(S){S.speak=function(u){window.__said.push(u.text);};S.cancel=function(){};}});
await p.goto('file:///home/claude/sunlit-path/quest.html');
out.push('levels '+await p.evaluate(()=>[...document.querySelectorAll('[data-a=lv]')].map(e=>e.dataset.v+(e.disabled?'(off)':'')).join(',')));
await p.click('[data-a=lv][data-v=a2]');await p.click('[data-a=newgame]:visible');await p.click('.mktop [data-a=makerok]');for(let i=0;i<3;i++)await p.click('[data-a=callsay]');await p.click('[data-a=callend]');
for(let i=0;i<4;i++)await p.click('[data-a=next]');await p.waitForTimeout(400);
out.push('a2 key '+await p.evaluate(()=>cur().key.en+' | g='+document.querySelector('.keybox .item').textContent+' | hud='+[...document.querySelectorAll('.hud .lv')].map(e=>e.textContent).join('/')+' | over='+(document.documentElement.scrollWidth>innerWidth+1)));
out.push('said order '+JSON.stringify(await p.evaluate(()=>window.__said.slice(-2))));
await p.screenshot({path:'/home/claude/sq/shot/a2_key_phone.png'});
// 途中でレベルを変える → その場面の最初から
await p.click('[data-a=go][data-v=set]');await p.click('[data-a=lv][data-v=a1]');await p.click('[data-a=back]');
out.push('switch '+await p.evaluate(()=>__SQ.S.phase+'/'+__SQ.S.li+' key='+cur().key.en));
// Sunlit Path の中：文法フォーカスへ
const q=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();q.on('pageerror',e=>errs.push('emb '+e.message));
await q.goto('file:///home/claude/sunlit-path/index.html');await q.waitForTimeout(300);
await q.evaluate(h=>__WP.questOpen(h),html);await q.waitForTimeout(400);
const fr=q.frames().find(f=>f.url().indexOf('about:srcdoc')===0);
await fr.click('[data-a=newgame]:visible');await fr.click('.mktop [data-a=makerok]');for(let i=0;i<3;i++)await fr.click('[data-a=callsay]');await fr.click('[data-a=callend]');await fr.click('[data-a=next]');await fr.click('[data-a=next]');
const hasBtn=await fr.evaluate(()=>!!document.querySelector('[data-a=gram]'));
await fr.click('[data-a=gram]');await q.waitForTimeout(300);
out.push('gram link btn='+hasBtn+' → '+await q.evaluate(()=>__WP.S.view+' / '+__WP.GRAM[__WP.S.gf.g].id+' / overlay='+!!document.getElementById('questOv')));
// もどって続きから
await q.evaluate(()=>{__WP.S.view='home';__WP.render();});await q.evaluate(h=>__WP.questOpen(h),html);await q.waitForTimeout(400);
const fr2=q.frames().find(f=>f.url().indexOf('about:srcdoc')===0);await fr2.click('[data-a=cont]:visible');
out.push('resume '+await fr2.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc+'/'+__SQ.S.phase));
console.log(out.join('\n'));console.log('ERR',errs);await b.close();})();
