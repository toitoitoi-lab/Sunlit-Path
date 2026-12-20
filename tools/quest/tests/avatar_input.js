const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid","glass"]};
// 1) 場面に自分が立つ：全場面を撮る
{const p=await (await b.newContext({viewport:{width:820,height:1180}})).newPage();p.on('pageerror',e=>er.push(e.message));
 await p.goto('file:///home/claude/sunlit-path/quest.html');await p.waitForTimeout(400);
 const scs=Object.keys(await p.evaluate(()=>__SQ.EP1.scenes));const shots=[];
 for(const [nm,av] of [['cross',AV],['chair',{...AV,move:"chair",bag:"chairbag"}],['crutch',{...AV,move:"crutch",bag:"pack"}]])
 for(const sc of scs){for(const ph of ['pre','post']){
  const r=await p.evaluate(([sc,av,ph])=>{const S=__SQ.S;S.name="sora";S.av=av;S.scr="scene";S.at="scene";S.sc=sc;S.li=ph==='post'?1:0;S.phase=ph;try{__SQ.render();}catch(e){return "EX "+e.message;}
   const s=__SQ.EP1.scenes[sc];const who=(ph==='post'&&s.who2)?s.who2:s.who;return JSON.stringify({who:who.map(w=>w[0]+'@'+w[1]),me:mePos(who)});},[sc,av,ph]);
  if(nm==='cross')console.log(sc,ph,r);
  if(ph==='pre'||sc==='s4'||r.indexOf('who2')>=0){const f='sc_'+nm+'_'+sc+'_'+ph+'.png';await (await p.$('#cv')).screenshot({path:f});shots.push(f);}}}
 await p.evaluate(()=>{__SQ.S.scr="title";__SQ.render();});await (await p.$('#cv')).screenshot({path:'sc_title.png'});
 require('fs').writeFileSync('shots.json',JSON.stringify(shots));}
// 2) スマホ：入力方法をたたむ・声／タイピングの並び
for(const [w,hh,tag] of [[390,844,'phone'],[360,740,'phoneS'],[390,420,'phoneKB'],[820,1180,'ipadP'],[1180,820,'ipadL']]){
 const p=await (await b.newContext({viewport:{width:w,height:hh}})).newPage();p.on('pageerror',e=>er.push(tag+e.message));
 await p.goto('file:///home/claude/sunlit-path/quest.html');await p.waitForTimeout(400);
 for(const how of ['voice','type','tile','abc','hand','photo']){
  await p.evaluate(([how,AV])=>{const S=__SQ.S;S.name="sora";S.av=AV;S.set.lv="a2";S.scr="scene";S.at="scene";S.sc="s3";S.li=0;S.phase="key";S.how=how;__SQ.T.full=false;__SQ.T.howOpen=false;__SQ.render();},[how,AV]);
  let foc='';if(how==='voice'||how==='type'){await p.focus('#ti');await p.waitForTimeout(950);foc=await p.evaluate(()=>{const v=(s)=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight+1;};const g=(s)=>{const e=document.querySelector(s);return e?Math.round(e.getBoundingClientRect().top)+'-'+Math.round(e.getBoundingClientRect().bottom):null;};return ' ask='+v('.keyq .kqa')+' prompt='+v('.keyq .kqt')+' input='+v('#ti')+' ok='+v('[data-a=typeok]')+' ['+g('.keyq')+' ti '+g('#ti')+' H='+innerHeight+']';});
   if(tag==='phoneKB'||tag==='phone')await p.screenshot({path:'in_'+tag+'_'+how+'.png'});}
  const r=await p.evaluate(()=>({cur:getComputedStyle(document.querySelector('.howcur')).display,tabs:getComputedStyle(document.querySelector('.howtabs')).display,over:document.documentElement.scrollWidth>innerWidth+1,curTxt:document.querySelector('.howcur').textContent.slice(0,22)}));
  console.log(tag,how,JSON.stringify(r)+foc);}
 if(w<=480){await p.evaluate(()=>{__SQ.S.how="voice";__SQ.render();});await p.click('.howcur');const o=await p.evaluate(()=>getComputedStyle(document.querySelector('.howtabs')).display+' n='+document.querySelectorAll('.howtabs .b').length);await p.screenshot({path:'open_'+tag+'.png'});
  await p.click('.howtabs [data-v=type]');const a=await p.evaluate(()=>__SQ.S.how+' '+getComputedStyle(document.querySelector('.howtabs')).display);console.log(tag,'open:',o,'→ pick:',a);}}
console.log('ERR',JSON.stringify(er));await b.close();})();
