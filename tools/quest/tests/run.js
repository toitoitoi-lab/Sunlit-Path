const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const errs=[];const res=[];
for(const [w,hh,tag,how,LV] of [[1180,820,'ipadL','type','a1'],[820,1180,'ipadP','tile','a1'],[390,844,'phone','type','a2'],[390,844,'phoneT','tile','a2'],[1180,820,'ipadL2','tile','a2']]){
 const p=await (await b.newContext({viewport:{width:w,height:hh},deviceScaleFactor:1})).newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(tag+' console: '+m.text());});
 await p.addInitScript(()=>{window.__said=[];const S=window.speechSynthesis;if(S){S.speak=function(u){window.__said.push(u.text);};S.cancel=function(){};}});
 await p.goto('file:///home/claude/sunlit-path/quest.html');await p.waitForTimeout(200);await p.evaluate(()=>{const d=document.querySelector('.tset');if(d)d.open=true;});await p.waitForTimeout(100);
 let over=0;const chk=async()=>{const o=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);if(o)over++;};
 const shot=async n=>{if(tag==='phoneT'||tag==='ipadL2')return;await p.waitForTimeout(320);await p.evaluate(()=>scrollTo(0,0));if(tag!=='phoneT')await p.screenshot({path:'/home/claude/sq/shot/'+tag+'_'+n+'.png',fullPage:false});};
 await chk();await shot('01title');if(LV==='a2'){await p.click('[data-a=lv][data-v=a2]');await chk();}
 await p.click('[data-a=newgame]:visible');await chk();
 await p.fill('#nm','Sora');
 // キャラクター：全部の組み合わせを描いてエラーが出ないか
 const combos=await p.evaluate(()=>{let n=0;const c=document.createElement('canvas');c.width=96;c.height=128;const x=c.getContext('2d');for(const mv of ['walk','chair','crutch','cane'])for(const bag of ['none','pack','knap','cross','chairbag'])for(const acc of ['none','aid','sun','glass'])for(let hair=0;hair<6;hair++)for(const bot of ['pants','skirt'])for(const back of [false,true]){__SQ.drawAv(x,{hair,hc:1,skin:1,shirt:2,bot,bc:5,move:mv,bag,bagc:3,acc},0,0,4,back);n++;}return n;});
 if(tag==='ipadL'){await p.click('[data-a=move][data-v=chair]');await p.click('[data-a=bag][data-v=chairbag]');await p.click('[data-a=acc][data-v=aid]');await p.click('[data-a=acc][data-v=glass]');}
 if(tag==='ipadP'){await p.click('[data-a=move][data-v=crutch]');await p.click('[data-a=bag][data-v=pack]');await p.click('[data-a=acc][data-v=sun]');await p.click('[data-a=preset][data-v="3"]');}
 if(tag==='phone'){await p.click('[data-a=move][data-v=cane]');await p.click('[data-a=bag][data-v=cross]');await p.click('[data-a=acc][data-v=glass]');}
 await chk();await shot('02maker');
 await p.click('[data-a=makerok]');await chk();await shot('03call');
 for(let i=0;i<3;i++){await p.click('[data-a=callsay]');await chk();}
 await p.click('[data-a=callend]');await chk();await shot('04s1');
 const ans=LV==='a2'?{s1:'Where is your house?',s2:'I came here today.',s3:'What color is Milo?',s4:'Did you see Milo today?',s5:'Is there a lake near here?',s6:'Can you see a brown dog?',s7:'It was fun.'}:{s1:'Yes, I am.',s2:"I'm from Japan.",s3:'Is Milo big?',s4:'Do you know Milo?',s5:'We are friends.',s6:"He is Kai's dog.",s7:'I like this town.'};
 let guard=0,wrongTried=0;
 while(guard++<200){
  const st=await p.evaluate(()=>({scr:__SQ.S.scr,sc:__SQ.S.sc,ph:__SQ.S.phase}));
  await chk();
  if(st.scr==='end')break;
  if(st.scr==='map'){const lock=await p.evaluate(()=>{const l=document.querySelector('[data-a=place][data-v=s6]');return l.dataset.lock==='1';});
   await shot('map_'+guard);
   const nx=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-a=place]')].find(x=>!x.disabled&&x.dataset.lock!=='1');return e&&e.dataset.v;});
   res.push(tag+' map lakeLocked='+lock+' go='+nx);await p.click('[data-a=place][data-v='+nx+']');continue;}
  if(st.ph==='key'){
   await p.evaluate(h=>__SQ.ACT.how({v:h}),how);
   if(st.sc==='s3')await shot('05key');
   if(how==='type'){
    if(!wrongTried){wrongTried=1;await p.fill('#ti','Milo is big');await p.click('[data-a=typeok]');const ph=await p.evaluate(()=>__SQ.S.phase);if(ph!=='key')errs.push('wrong answer accepted');}
    await p.fill('#ti',ans[st.sc]);await p.keyboard.press('Enter');
   }else{
    const words=await p.evaluate(()=>cur().key.tiles);
    for(const wd of words){await p.evaluate(wd=>{const t=[...document.querySelectorAll('[data-a=put]')].find(e=>e.textContent===wd);t.click();},wd);}
    await chk();if(st.sc==='s4')await shot('06tile');
    await p.click('[data-a=tileok]');
   }
   const ph=await p.evaluate(()=>__SQ.S.phase);if(ph!=='done')errs.push(tag+' not cleared '+st.sc);
   if(st.sc==='s6')await shot('07done');
   continue;}
  await p.click('[data-a=next]');
 }
 await shot('08end');
 const fin=await p.evaluate(()=>({scr:__SQ.S.scr,words:__SQ.S.words.length,log:__SQ.S.log.length,said:window.__said.length,first:window.__said[0]}));
 await p.click('[data-a=go][data-v=words]');await chk();await shot('09words');
 await p.click('[data-a=back]');await p.click('[data-a=go][data-v=set]');await p.click('[data-a=tfuri]');await chk();await shot('10set');
 // 続きから：読みこみ直して保存を確かめる
 await p.reload();await p.waitForTimeout(150);await p.click('[data-a=cont]:visible');const re=await p.evaluate(()=>__SQ.S.scr);
 res.push(tag+' '+LV+' '+JSON.stringify(fin)+' combos='+combos+' over='+over+' resume='+re+' guard='+guard);
}
console.log(res.join('\n'));console.log('ERR',errs);await b.close();})();
