// v0.4.1 並べている途中のコンマ・ピリオド。全部の文で、1語ずつ置いて確かめる
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),er=[],bad=[];let n=0;
const p=await (await b.newContext({viewport:{width:360,height:740}})).newPage();p.on('pageerror',e=>er.push(e.message));await p.goto('file:///home/claude/sunlit-path/quest.html');
const r=await p.evaluate(()=>{const Q=__SQ,S=Q.S,T=Q.T,bad=[];let n=0;S.av={hair:2,hc:0,skin:0,shirt:7,bot:'skirt',bc:5,move:'walk',bag:'none',bagc:0,acc:[]};S.scr='scene';S.fin={1:true};
 const txt=()=>[...document.querySelectorAll('.ans .tile')].map(e=>{const c=e.cloneNode(true);c.querySelectorAll('rt').forEach(x=>x.remove());return c.textContent;}).join(' ');
 for(const ep of [1,2])for(const lv of ['a1','a2'])for(let i=1;i<=7;i++){S.ep=ep;S.set.lv=lv;S.sc='s'+i;S.phase='key';T.pool=[];Q.render();Q.ACT.how({v:'tile'});const k=Q.scn(S.sc).key,tk=k.en.split(' ');n++;
  const at=w=>T.pool.findIndex((x,j)=>x===w&&!T.put.includes(j));
  k.tiles.forEach((w,j)=>{Q.ACT.put({v:at(w)});if(txt()!==tk.slice(0,j+1).join(' '))bad.push(k.en+' @'+j+' '+txt());});
  const x=at(k.ex[0]);if(x>=0){Q.ACT.put({v:x});if(/[.?!]/.test(txt()))bad.push('extra '+txt());}
  Q.ACT.tileclr();Q.ACT.put({v:at(k.tiles[1])});Q.ACT.put({v:at(k.tiles[0])});if(/[,.?!]/.test(txt()))bad.push('wrong order '+txt());
  Q.ACT.tileclr();k.tiles.forEach(w=>Q.ACT.put({v:at(w)}));Q.ACT.tileok();if(S.phase!=='done')bad.push('judge '+k.en);}
 return {n,bad};});
console.log(JSON.stringify(r));
await p.evaluate(()=>{const Q=__SQ,S=Q.S,T=Q.T;S.ep=1;S.set.lv='a1';S.sc='s1';S.phase='key';T.pool=[];Q.render();Q.ACT.how({v:'tile'});Q.ACT.put({v:T.pool.indexOf('Yes')});scrollTo(0,9999);});await p.screenshot({path:'/home/claude/v053/p1.png'});
await p.evaluate(()=>{const Q=__SQ,T=Q.T;Q.ACT.put({v:T.pool.indexOf('I')});Q.ACT.put({v:T.pool.indexOf('am')});scrollTo(0,9999);});await p.screenshot({path:'/home/claude/v053/p2.png'});
// ホーム：文字「大」のスマホ
const h=[];for(const w of [360,390]){await p.setViewportSize({width:w,height:844});await p.goto('file:///home/claude/sunlit-path/index.html');h.push(await p.evaluate(()=>{__WP.S.scale=2;__WP.render();const m=document.querySelector('.main');return [m.scrollWidth,m.clientWidth];}));await p.screenshot({path:'/home/claude/v053/h'+w+'.png'});}
console.log('home',JSON.stringify(h),'ERR',JSON.stringify(er));await b.close();})();
