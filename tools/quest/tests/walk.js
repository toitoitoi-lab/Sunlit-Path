// 町を歩く（v0.4）の試験。動かし方：NODE_PATH=$(npm root -g) node walk.js
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_walk/';
require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid","glass"]};
const ANS={a1:{s1:'Yes, I am.',s2:"I'm from Japan.",s3:'Is Milo big?',s4:'Do you know Milo?',s5:'We are friends.',s6:"He is Kai's dog.",s7:'I like this town.'},
 a2:{s1:'Where is your house?',s2:'I came here today.',s3:'What color is Milo?',s4:'Did you see Milo today?',s5:'Is there a lake near here?',s6:'Can you see a brown dog?',s7:'It was fun.'}};
const errs=[];
(async()=>{const b=await chromium.launch();
for(const [w,h,tag,mv,lv,way] of [[390,844,'phone','cane','a1','button'],[360,640,'small','walk','a2','tap'],[820,1180,'ipadP','crutch','a2','button'],[1180,820,'ipadL','chair','a1','key'],[844,390,'phoneL','walk','a1','button'],[1366,768,'chromebook','walk','a2','pad']]){
 const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>errs.push(tag+' '+e.message));
 await p.goto(URL);await p.evaluate(([K,av,lv])=>localStorage.setItem(K,JSON.stringify({scr:"title",at:"walk",name:"Sora",av,ep:1,how:"type",set:{rate:.85,ja:true,furi:true,kana:false,fs:1,lv,walk:true}})),[KEY,{...AV,move:mv,bag:mv==='chair'?'chairbag':'cross'},lv]);
 await p.reload();await p.click('[data-a=cont]:visible');await p.waitForTimeout(250);
 const chk=async n=>{const r=await p.evaluate(()=>{const c=document.querySelector('#wk');const q=c&&c.getBoundingClientRect(),k=document.querySelector('#wkct').getBoundingClientRect();
   return {ov:document.documentElement.scrollWidth>innerWidth+1,cv:q&&[q.width|0,q.height|0],bottom:Math.max(q.bottom,k.bottom)|0,small:[...document.querySelectorAll('#wkct button')].filter(e=>{const z=e.getBoundingClientRect();return z.height<44||z.width<44}).length};});
   if(r.ov||r.small||r.bottom>h+2)errs.push(tag+' '+n+' '+JSON.stringify(r));return r;};
 console.log(tag,JSON.stringify(await chk('start')));await p.screenshot({path:SHOT+tag+'_1.png'});
 const st=()=>p.evaluate(()=>({scr:__SQ.S.scr,sc:__SQ.S.sc,ph:__SQ.S.phase,w:__SQ.S.w,goal:__SQ.wkGoals().map(g=>g[3]),talk:!!__SQ.W.talk}));
 // 遠くの湖の柵：まだ入れない理由が出る
 if(tag==='phone'){await p.evaluate(()=>{const e=__SQ.wkEnts().find(e=>e.id==='gate');__SQ.ACT.wkgo({v:'gate'});});await p.waitForTimeout(9000);const t=await p.evaluate(()=>document.querySelector('#wkct').innerText);if(!/湖|みずうみ/.test(t))errs.push('gate '+t);await p.screenshot({path:SHOT+tag+'_gate.png'});await p.click('[data-a=wkok]');}
 let g=0,n=0;
 while(g++<160){const s=await st();if(s.scr==='end')break;
  if(s.scr==='walk'){n++;
   if(s.talk){await p.click('[data-a=wkok]');continue;}
   await chk('goal'+n);if(n>1)await p.screenshot({path:SHOT+tag+'_g'+n+'.png'});
   const gid=s.goal[0];
   if(way==='button')await p.click('[data-a=wkgo]');
   else if(way==='key'||way==='pad'){// 矢印だけで行く
    const path=await p.evaluate(id=>{const e=__SQ.wkEnts().find(z=>z.id===id);const q=e.k==='door'?__SQ.wkPath(e.x,e.y+1,false):__SQ.wkPath(e.x,e.y,true);return {q,e:[e.x,e.y]};},gid);
    for(const d of path.q){if(way==='key'){const k={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}[d];await p.keyboard.down(k);await p.keyboard.up(k);}else await p.click('[data-dir='+d+']');await p.waitForFunction(()=>!__SQ.W.mv);}
    const s2=await st(),dx=path.e[0]-s2.w.x,dy=path.e[1]-s2.w.y,d=dx<0?'l':dx>0?'r':dy<0?'u':'d';if(Math.abs(dx)+Math.abs(dy)!==1){errs.push(tag+' '+gid+' not next '+JSON.stringify(s2.w));break;}
    if(way==='key'){const k={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}[d];await p.keyboard.press(k);await p.waitForTimeout(80);await p.keyboard.press('Enter');}else{await p.click('[data-dir='+d+']');await p.waitForTimeout(80);await p.click('#wact');}}
   else{// 画面を押す：見えていれば相手を、見えなければ、近づく道の途中を押す
    for(let i=0;i<14;i++){const t=await p.evaluate(id=>{const S=__SQ.S,W=__SQ.W,e=__SQ.wkEnts().find(z=>z.id===id),c=document.querySelector('#wk'),r=c.getBoundingClientRect(),k=r.width/c.width;if(S.scr!=='walk')return null;const at=(x,y)=>[r.left+((x+.5)*48-W.cx)*k,r.top+((y+.5)*48-W.cy)*k],ins=q=>q[0]>r.left+8&&q[0]<r.right-8&&q[1]>r.top+8&&q[1]<r.bottom-8;let q=at(e.x,e.y);if(ins(q))return q;
      const path=e.k==='door'?__SQ.wkPath(e.x,e.y+1,false):__SQ.wkPath(e.x,e.y,true);let x=S.w.x,y=S.w.y,last=null;const D={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]};for(const d of path){x+=D[d][0];y+=D[d][1];const z=at(x,y);if(ins(z))last=z;else break;}return last;},gid);
     if(!t)break;await p.mouse.click(t[0],t[1]);await p.waitForTimeout(120);await p.waitForFunction(()=>__SQ.S.scr!=='walk'||(!__SQ.W.mv&&!__SQ.W.path.length&&!__SQ.W.then),null,{timeout:15000});if((await st()).talk)await p.click('[data-a=wkok]');if((await st()).scr!=='walk')break;}}
   try{await p.waitForFunction(()=>__SQ.S.scr!=='walk',null,{timeout:15000});}catch(e){errs.push(tag+' '+way+' stuck '+gid+' '+JSON.stringify(await st()));break;}
   continue;}
  if(s.ph==='key'){if(s.sc==='s2'){/* 途中で閉じても続きから */await p.reload();await p.click('[data-a=cont]:visible');await p.waitForTimeout(100);if(await p.locator('[data-a=rcgo]').count())await p.click('[data-a=rcgo]:visible');if((await st()).sc!=='s2')errs.push(tag+' resume');}
   await p.evaluate(()=>__SQ.ACT.how({v:'type'}));await p.fill('#ti',ANS[lv][s.sc]);await p.keyboard.press('Enter');if((await st()).ph!=='done'){errs.push(tag+' '+s.sc+' ng');break;}continue;}
  await p.click('[data-a=next]');}
 const e=await st();console.log(tag,way,lv,'->',e.scr,'walks',n);if(e.scr!=='end')errs.push(tag+' no end');await p.close();}
// 地図：どの時点でも、行き先と宝物に行ける
const p=await b.newPage();await p.goto(URL);const r=await p.evaluate(av=>{const S=__SQ.S,out=[];S.av=av;S.set.walk=true;const steps=[[{},{}],[{s1:1},{}],[{s1:1,s2:1},{}],[{s1:1,s2:1,s3:1},{}],[{s1:1,s2:1,s3:1,s4:1},{bread:1}],[{s1:1,s2:1,s3:1,s4:1,s5:1},{bread:1,lake:1}]];
 for(const lv of ['a1','a2'])steps.forEach(([d,c],i)=>{S.set.lv=lv;S.done=d;S.clue=c;S.w=null;__SQ.wkInit();for(const e of __SQ.wkEnts()){if(e.k==='dog')continue;const q=e.k==='door'?__SQ.wkPath(e.x,e.y+1,false):__SQ.wkPath(e.x,e.y,true);if(!q&&!(i<5&&e.y<7))out.push(lv+i+e.id);if(q&&i<5&&e.y<7)out.push('open too early '+e.id);}});return out;},AV);
if(r.length)errs.push('reach '+r.join());
// 横向きの絵：全部の組み合わせでエラーがない
await p.evaluate(()=>{const c=document.createElement('canvas'),x=c.getContext('2d');for(const move of ['walk','chair','crutch','cane'])for(const cr of ['both','left','right'])for(const bag of ['none','pack','knap','cross','chairbag'])for(let hair=0;hair<6;hair++)for(const bot of ['pants','skirt'])for(const fr of [0,1,2])for(const l of [true,false])__SQ.drawSide(x,{hair,hc:1,skin:1,shirt:1,bot,bc:2,move,cr,bag,bagc:2,acc:['aid','sun']},0,0,2,l,fr);});
console.log('ERR',JSON.stringify(errs,null,1));await b.close();})();
