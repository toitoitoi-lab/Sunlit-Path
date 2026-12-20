const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];
const AV={hair:1,hc:1,skin:0,shirt:3,bot:"pants",bc:5,move:"walk",bag:"cross",bagc:0,acc:["aid","glass"]};
for(const [w,hh,tag] of [[390,700,'phone'],[360,640,'phoneS'],[820,1180,'ipadP'],[1180,820,'ipadL'],[844,390,'phoneL']]){
 const p=await (await b.newContext({viewport:{width:w,height:hh}})).newPage();p.on('pageerror',e=>er.push(tag+': '+e.message));
 await p.goto('file:///home/claude/sunlit-path/quest.html');await p.waitForTimeout(400);
 const vis=(sel)=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>{const r=e.getBoundingClientRect();return e.offsetParent!==null&&r.width>0;}).length,sel);
 const o=[tag];
 o.push('title new: はじめる='+await vis('[data-a=newgame]'));
 await p.click('[data-a=newgame]:visible');o.push('maker: 決める='+await vis('[data-a=makerok]'));
 // 進んだ状態を作る
 await p.evaluate(AV=>{const S=__SQ.S;S.name="Anko";S.av=AV;S.done={s1:true,s2:true,s3:true};S.log=[{t:1,ep:1,lv:"a1",sc:"s1",en:"x",said:"yes i am",how:"tile"},{t:2,ep:1,lv:"a1",sc:"s2",en:"x",said:"..",how:"voice"},{t:3,ep:1,lv:"a1",sc:"s3",en:"x",said:"..",how:"type"},{t:4,ep:1,lv:"a1",sc:"s1",en:"x",said:"again",how:"tile"}];S.scr="scene";S.sc="s4";S.li=0;S.phase="pre";__SQ.render();},AV);
 const hud=await p.evaluate(()=>({h:Math.round(document.querySelector('.hud').getBoundingClientRect().height),over:document.documentElement.scrollWidth>innerWidth+1,btn:!!document.querySelector('[data-a=pause]')}));o.push('hud '+JSON.stringify(hud));
 await p.click('[data-a=pause]');if(tag==='phone')await p.screenshot({path:'pause.png'});
 o.push('dialog btns='+await vis('.pov .b')+' fits='+await p.evaluate(()=>{const r=document.querySelector('.povc').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;}));
 await p.click('[data-a=pauseno]');o.push('no→'+await p.evaluate(()=>__SQ.S.scr+'/'+!!document.querySelector('.pov')));
 await p.click('[data-a=pause]');await p.click('[data-a=pauseyes]');o.push('yes→'+await p.evaluate(()=>__SQ.S.scr+' at='+__SQ.S.at+' sc='+__SQ.S.sc+' saved='+JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>/quest|sq/i.test(k)))).sc));
 o.push('title cont: 続き='+await vis('[data-a=cont]')+' 最初='+await vis('[data-a=newgame]'));
 if(tag==='phone')await p.screenshot({path:'title2.png'});
 await p.reload();await p.waitForTimeout(400);
 await p.click('[data-a=cont]:visible');await p.waitForTimeout(200);
 const r0=await p.evaluate(()=>({scr:__SQ.S.scr,n:document.querySelectorAll('#rcl [data-i]').length,shown:document.querySelectorAll('#rcl .in').length,places:[...document.querySelectorAll('.rbp')].map(e=>e.textContent.slice(0,16))}));
 await p.waitForTimeout(1700);const mid=await p.evaluate(()=>document.querySelectorAll('#rcl .in').length);if(tag==='phone')await p.screenshot({path:'recall_mid.png'});
 await p.waitForTimeout(6500);const end=await p.evaluate(()=>({shown:document.querySelectorAll('#rcl .in').length,over:document.documentElement.scrollWidth>innerWidth+1,go:[...document.querySelectorAll('[data-a=rcgo]')].length,goVis:(()=>{const r=document.querySelector('[data-a=rcgo]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight;})()}));
 if(tag==='phone'||tag==='ipadL')await p.screenshot({path:'recall_'+tag+'.png'});
 o.push('recall '+JSON.stringify(r0)+' mid='+mid+' end='+JSON.stringify(end));
 await p.click('[data-a=rcgo]');o.push('go→'+await p.evaluate(()=>__SQ.S.scr+'/'+__SQ.S.sc+'/'+__SQ.S.phase));
 await p.click('[data-a=pause]');await p.click('[data-a=recall]');await p.click('[data-a=rcall]');o.push('pause→recall all='+await p.evaluate(()=>document.querySelectorAll('#rcl .in').length+' btn='+document.querySelector('[data-a=rcgo]').textContent));await p.click('[data-a=rcgo]');o.push('back→'+await p.evaluate(()=>__SQ.S.scr));
 console.log(o.join(' | '));}
console.log('ERR',JSON.stringify(er));await b.close();})();
