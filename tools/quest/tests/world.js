// 世界の地図（v0.4）の試験。動かし方：NODE_PATH=$(npm root -g) node world.js
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_world/';
require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"chair",bag:"chairbag",bagc:3,acc:["aid"]};
const errs=[];
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[360,740],[390,844],[820,1180],[1180,820],[1366,1024]]){
 for(const [tag,fin] of [["new",{}],["ep1",{1:true}],["ep2",{1:true,2:true}],["all",{1:1,2:1,3:1,4:1,5:1,6:1,7:1,8:1}]]){
  const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(w+tag+' '+e.message));
  await p.goto(URL);await p.evaluate(([K,av,fin])=>{localStorage.setItem(K,JSON.stringify({scr:"title",name:"Sora",av:av,fin:fin,ep:1,park:{},done:{},clue:{},words:[],set:{rate:.85,ja:true,furi:true,kana:false,fs:1,lv:"a1"}}));},[KEY,AV,fin]);
  await p.reload();await p.waitForTimeout(200);
  await p.click('[data-a=go][data-v=world]:visible');await p.waitForTimeout(150);
  const r=await p.evaluate(()=>{const m=document.querySelector('.wmap').getBoundingClientRect();const pins=[...document.querySelectorAll('.wpin')];
   const out=pins.filter(e=>{const q=e.getBoundingClientRect();return q.left<m.left-14||q.right>m.right+14||q.top<m.top-14||q.bottom>m.bottom+14;}).map(e=>e.dataset.v);
   const small=pins.filter(e=>{const q=e.getBoundingClientRect();return q.width<44||q.height<44;}).map(e=>e.dataset.v);
   return {pins:pins.map(e=>e.dataset.v+':'+[...e.classList].find(c=>c.startsWith('w-'))).join(' '),out,small,ov:document.documentElement.scrollWidth>innerWidth,mapH:Math.round(m.height),info:document.getElementById('winfo').innerText.slice(0,60).replace(/\n/g,' / ')};});
  console.log(w,tag,JSON.stringify(r));if(r.out.length||r.small.length||r.ov)errs.push(w+tag+' layout '+JSON.stringify(r));
  await p.screenshot({path:SHOT+w+'_'+tag+'.png',fullPage:true});
  // 霧の場所はボタンにしない／ヒントは押すと説明が出る
  if(tag==="new"){const n=await p.locator('.wpin').count();if(n!==3)errs.push(w+' new pins '+n);
   await p.click('[data-v=market]');const t=await p.locator('#winfo').innerText();if(!/霧/.test(t))errs.push('hint text '+t);}
  if(tag==="ep1"&&w===390){await p.click('[data-v=market]');await p.click('#winfo [data-a=epgo]');await p.waitForTimeout(200);const sc=await p.evaluate(()=>[__SQ?__SQ.S.ep:null,__SQ?__SQ.S.scr:null]).catch(()=>null);console.log('go ep2 ->',JSON.stringify(sc));}
  await p.close();}}
console.log('ERR',JSON.stringify(errs));await b.close();})();
