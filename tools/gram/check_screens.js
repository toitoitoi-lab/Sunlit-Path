// KANA=2 を付けると、カナ（つなげて）を出したまま見て、カナのない語も書き出す
// 文法フォーカスの全部の画面を開き、①はみ出し ②読み上げに渡る文 ③英字の書体 を確かめる。node check_screens.js [単元,単元]
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const only=(process.argv[2]||"").split(",").filter(Boolean);const says={},errs=[],over=[],font={};let n=0;
for(const vp of [[390,844],[1180,820],[844,390]])for(const ui of ["ja","en"]){const p=await (await b.newContext({viewport:{width:vp[0],height:vp[1]}})).newPage();p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(k=>{window.__KN=k;window.__nk=window.__nk||{};},+process.env.KANA||0);await p.addInitScript(()=>{window.__NORV=1;window.__U=[];Object.defineProperty(window,'speechSynthesis',{value:{speak(u){window.__U.push(u.text);setTimeout(()=>u.onend&&u.onend(),0);},cancel(){},getVoices(){return[]},speaking:false,pending:false,addEventListener(){}}});});
await p.goto('file://'+require('path').resolve(__dirname,'../../index.html'));await p.waitForTimeout(300);
const ids=(await p.evaluate(()=>window.__WP.GRAM.map(g=>g.id))).filter(i=>!only.length||only.includes(i));
for(const id of ids){const r=await p.evaluate(async([id,ui,vw])=>{const W=window.__WP,S=W.S;S.ui=ui;const g=W.GRAM.find(x=>x.id===id),gi=W.GRAM.indexOf(g);let n=0;const over=[],bad=[];const wait=ms=>new Promise(r=>setTimeout(r,ms));
 if(window.__KN){S.kana=window.__KN;}S.gfList=false;S.gfBasis=false;S.view="gram";if(!S.gf||S.gf.pt==null)W.render();
 const look=async tag=>{W.render();n++;if(window.__KN)document.querySelectorAll(".en").forEach(e=>{if(e.closest(".kb,.typed,textarea,.az"))return;const c=e.cloneNode(true);c.querySelectorAll("ruby,rt").forEach(x=>x.remove());(c.textContent.match(/[A-Za-z][A-Za-z'’]+/g)||[]).forEach(w=>window.__nk[w]=(window.__nk[w]||0)+1);});if(document.documentElement.scrollWidth>innerWidth+2)over.push(tag);
  const tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;while(t=tw.nextNode()){if(/[A-Za-z]/.test(t.data)&&t.parentElement&&!/^(SCRIPT|STYLE)$/.test(t.parentElement.tagName)){const f=getComputedStyle(t.parentElement).fontFamily;if(!/^"?Andika/.test(f)&&!bad.some(x=>x[0]===f))bad.push([f,t.data.slice(0,30),tag]);}}
  if(ui==="ja"&&vw===1180){document.querySelectorAll('[data-a=say]').forEach(e=>W.segs(e.dataset.t,'Y').forEach(s=>{if(s.t)window.__U.push(W.ttsFix(s.t));}));}};
 S.gf.g=gi;const st=3+g.parts.length+1+(g.talk?1:0);
 const RS=()=>{Object.assign(S.gf,{pt:0,bi:0,cur:-1,mk:"order",mi:0,built:[],pi:0,pp:{},ki:0,kp:{},kf:{},ks:0,oi:0,own:null,q:0,sp:{},sf:{},ct:0,ci:0,cp:{},ti:0,ta:{}});S.inp=null;};
 for(let k=0;k<st;k++){RS();S.gf.step=k;const isP=k>=1&&k<=g.parts.length;
  if(g.talk&&k===g.parts.length+1){for(let c=0;c<g.talk.length;c++)for(const [s,r,q] of [[0,-1,-1],[1,0,-1],[1,1,-1],[1,2,-1],[2,0,-1],[3,1,0],[3,2,1]]){S.gf.tk={c,s,r,q};await look(k+'/talk'+c+s);}continue;}
  if(!isP){if(k===0)await look(k);
   else for(let i=0;i<10;i++){S.gf.q=i;S.gf.ti=i;S.gf.ct=i%g.comps.length;S.gf.ci=i%3;try{await look(k+"/"+i);}catch(e){}}
  }else for(let pt=0;pt<5;pt++){S.gf.pt=pt;for(let i=0;i<(pt===0?1:4);i++){S.gf.bi=i;S.gf.mi=i%3;S.gf.pi=i;S.gf.ki=i;S.gf.oi=i%2;if(pt===2)S.gf.mk=i%2?"pick":"order";await look(k+"/"+pt+"/"+i);}}
 }
 await wait(60);const u=window.__U;window.__U=[];return {n,over,bad,u};},[id,ui,vp[0]]);
 n+=r.n;r.over.forEach(x=>over.push(vp+ui+id+":"+x));r.bad.forEach(x=>font[x[0]]=x);r.u.forEach(x=>(says[x]=says[x]||new Set()).add(id));}
if(process.env.KANA)console.log("カナのない語",vp+ui,JSON.stringify(await p.evaluate(()=>window.__nk)).slice(0,3000));await p.close();}
await b.close();const L=Object.keys(says);console.log('画面',n,'はみ出し',over.length,over.slice(0,5),'エラー',[...new Set(errs)].slice(0,5),'読み上げの文',L.length);
console.log('Andika でない英字',Object.values(font));
const odd=L.filter(x=>/[^\x20-\x7Eéèêàç]/.test(x)||/[()\/~+=_*]/.test(x)||!x.trim());console.log('声に出すと変になりそうな文',odd.length,odd.slice(0,40));
const het=L.filter(x=>/\b(read|live|lives|close|use|wind|tear|lead|minute|object|record|desert|present|bow|row|content|perfect|separate|excuse)\b/i.test(x));fs.writeFileSync('/tmp/het.txt',het.join('\n'));console.log('同じつづりで音が変わる語',het.length);})();
