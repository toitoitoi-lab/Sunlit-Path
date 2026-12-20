const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const out=[];
const html=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');
for(const [w,hh,tag] of [[390,844,'phone'],[1180,820,'ipadL'],[820,1180,'ipadP']]){
 const ctx=await b.newContext({viewport:{width:w,height:hh}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 await p.addInitScript(()=>{window.__said=[];const S=window.speechSynthesis;if(S){S.speak=function(u){window.__said.push(u.text);};S.cancel=function(){};}});
 // 前の版で「名前が空のまま保存された」状態をまねる
 await p.goto('file:///home/claude/sunlit-path/quest.html');
 await p.evaluate(()=>{localStorage.setItem('sunlit_quest_01',JSON.stringify({scr:'scene',at:'scene',name:'',av:{hair:0,hc:0,skin:0,shirt:4,bot:'pants',bc:9,move:'walk',bag:'none',bagc:0,acc:[]},call:3,sc:'s1',li:1,phase:'pre',done:{},clue:{},words:[],log:[],set:{rate:0.85,ja:true,furi:false},how:'type',ended:false}));});
 await p.reload();await p.waitForTimeout(150);
 const ver=await p.textContent('.ver');const hasName=await p.evaluate(()=>!!document.querySelector('#nm')&&!!document.querySelector('[data-a=rate]')&&!!document.querySelector('[data-a=fs]'));
 const over0=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 await p.screenshot({path:'/home/claude/sq/shot/t5_title_'+tag+'.png'});
 await p.fill('#nm','けんじ');const note=await p.textContent('#nmn');
 await p.click('[data-a=fs][data-v="1.4"]');await p.click('[data-a=tkana]');const kept=await p.inputValue('#nm');const over1=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
 await p.click('[data-a=fs][data-v="1"]');
 await p.click('[data-a=cont]:visible');const line=await p.textContent('.en');
 // 言えなかったときも読む
 await p.click('[data-a=next]');await p.evaluate(()=>__SQ.ACT.how({v:'type'}));const n0=await p.evaluate(()=>window.__said.length);await p.fill('#ti','I are');await p.click('[data-a=typeok]');await p.waitForTimeout(450);const n1=await p.evaluate(()=>window.__said.slice(-1)[0]+' +'+(window.__said.length));
 // 開き直しても名前が残る
 await p.reload();const nm2=await p.inputValue('#nm');
 out.push(tag+' ver='+ver+' titleHasNameAndSettings='+hasName+' over='+over0+'/'+over1+' note='+note+' kept='+kept+' line='+JSON.stringify(line)+' missSaid='+n1+' afterReload='+nm2);
 await ctx.close();
}
// Sunlit Path の中：上の帯に版の番号、ニックネームが空の名前に入る
const q=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();q.on('pageerror',e=>errs.push('emb '+e.message));
await q.goto('file:///home/claude/sunlit-path/index.html');await q.waitForTimeout(300);await q.evaluate(()=>{__WP.S.nick='Malu';});
await q.evaluate(h=>__WP.questOpen(h),html);await q.waitForTimeout(400);
const fr=q.frames().find(f=>f.url().indexOf('about:srcdoc')===0);
out.push('EMB bar='+await q.textContent('#questOv span')+' name='+await fr.inputValue('#nm')+' note='+await fr.textContent('#nmn'));
await q.screenshot({path:'/home/claude/sq/shot/t5_emb.png'});
console.log(out.join('\n'));console.log('ERR',errs);await b.close();})();
