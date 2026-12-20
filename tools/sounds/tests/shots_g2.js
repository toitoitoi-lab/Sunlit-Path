// v0.4：グループ2の7文字の「文字の練習」と口の図を、スマホの幅で画像に撮る
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const W=+(process.argv[2]||390);
const c=await b.newContext({viewport:{width:W,height:844},deviceScaleFactor:2,hasTouch:true});const p=await c.newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{const S=window.speechSynthesis;if(S)S.speak=function(){};});
await p.goto('file:///home/claude/sunlit-path/sounds.html');await p.waitForTimeout(600);
const D='/home/claude/work_sounds/shots/';const tag=W===390?'':'_'+W;
for(const [id,li,ch] of [["c k",0,"c"],["c k",1,"k"],["e",0,"e"],["h",0,"h"],["r",0,"r"],["m",0,"m"],["d",0,"d"]]){
 for(const mode of ["see","trace"]){
  await p.evaluate(([id,li,mode])=>{const X=__SS;X.S.open=true;X.S.scr="sound";X.S.id=id;X.S.step=4;X.ACT.again();X.T.let=li;X.T.mode=mode;X.render();scrollTo(0,0);},[id,li,mode]);
  await p.waitForTimeout(mode==="see"?2600:250);
  if(mode==="see")await p.screenshot({path:D+'moji_'+ch+'_full'+tag+'.png'});
  const el=await p.$('#paper');await el.screenshot({path:D+'moji_'+ch+'_'+mode+tag+'.png'});}
}
for(const [id,ch] of [["c k","ck"],["e","e"],["h","h"],["r","r"],["m","m"],["d","d"]]){
 await p.evaluate((id)=>{const X=__SS;X.S.id=id;X.S.step=4;X.ACT.again();X.T.mouth=true;X.render();const b=document.querySelector('[data-a="mouth"]').parentNode.nextElementSibling;b.id="kuchi";b.scrollIntoView({block:"start"});},id);
 await p.waitForTimeout(200);const card=await p.$('#kuchi');await card.screenshot({path:D+'kuchi_'+ch+tag+'.png'});}
for(const [id,st,i,tag2] of [["c k",6,4,"yomu_sack"],["c k",7,3,"kaku_sack"],["d",7,4,"kaku_hand"],["m",6,9,"yomu_stamp"],["r",5,0,"kiku_r"],["e",1,6,"fukushu_ck"]]){
 await p.evaluate(([id,st,i])=>{const X=__SS;X.S.scr="sound";X.S.id=id;X.S.step=st;X.ACT.again();X.T.i=i;X.render();scrollTo(0,0);},[id,st,i]);await p.waitForTimeout(200);await p.screenshot({path:D+'s_'+tag2+tag+'.png',fullPage:st===7});}
await p.evaluate(()=>{const X=__SS;X.S.open=false;X.S.scr="home";X.render();scrollTo(0,0);});await p.waitForTimeout(150);await p.screenshot({path:D+'s_home'+tag+'.png',fullPage:true});
console.log('ERR',JSON.stringify(er));await b.close();})();
