const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];
for(const [nm,w,hh] of [["S",390,844],["S360",360,740],["Sland",844,390],["L",1180,820],["P",820,1180],["CB",1366,768]]){
 const c=await b.newContext({viewport:{width:w,height:hh},hasTouch:nm!=="CB"});const p=await c.newPage();p.on('pageerror',e=>errs.push(nm+": "+e.message));
 await p.addInitScript(()=>{const S=window.speechSynthesis;if(S){S.speak=function(u){};}});
 await p.goto('file:///home/claude/sunlit-path/sounds.html');await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const X=__SS,sl=ms=>new Promise(r=>setTimeout(r,ms));let over=[],n=0,log=[];
  const chk=(tag)=>{n++;if(document.documentElement.scrollWidth>innerWidth+1)over.push(tag);
   // 押す所の大きさ
   [...document.querySelectorAll('button')].forEach(e=>{const q=e.getBoundingClientRect();if(q.width>0&&(q.height<36||q.width<36))log.push(tag+":"+e.textContent.slice(0,6)+":"+Math.round(q.width)+"x"+Math.round(q.height));});};
  const click=(sel)=>{const e=document.querySelector(sel);if(!e)return false;e.click();return true;};
  chk("home");
  for(const disp of ["kana","furi","kanji"]){X.S.disp=disp;X.render();chk("home-"+disp);}
  for(const id of X.ORDER){
   if(!click('[data-a="snd"][data-v="'+id+'"]')){log.push("locked:"+id);X.S.scr='home';X.S.open=true;X.render();click('[data-a="snd"][data-v="'+id+'"]');}
   for(let st=1;st<=8;st++){click('[data-a="step"][data-v="'+st+'"]');await sl(20);chk(id+st);
    if(!X.hasStep(id,st))continue;
    if(st===1){let _g=0;while(click('[data-a="rvnext"]')){chk(id+"1r");}}
    if(st===2||st===3||st===8){click('[data-a="tdone"]');chk(id+st+"d");}
    if(st===4){const nl=X.letters(id).length;for(let li=0;li<nl;li++){if(nl>1){if(!click('[data-a="let"][data-v="'+li+'"]'))log.push("NOlet:"+id);await sl(20);chk(id+"4let"+li);}for(const m of ["see","trace","copy","free"]){click('[data-a="mode"][data-v="'+m+'"]');await sl(20);chk(id+"4"+m);}}
      click('[data-a="mouth"]');chk(id+"4mouth");click('[data-a="air"]');await sl(30);chk(id+"4air");click('.air [data-a="air"]');click('[data-a="wdone"]');chk(id+"4d");}
    if(st===5){let g=0;while(X.T.i<X.LISTEN[id].length&&g++<60){const it=X.LISTEN[id][X.T.i];
       if(X.T.q===1){click('[data-a="lhas"][data-v="'+(it[2]>0?0:1)+'"]');chk(id+"5wrong");click('[data-a="lhas"][data-v="'+(it[2]>0?1:0)+'"]');}
       else if(X.T.q===2)click('[data-a="lpos"][data-v="'+it[2]+'"]');else click('[data-a="lnext"]');chk(id+"5");}}
    if(st===6){let g=0;while(X.T.i<X.READ[id].length&&g++<40){click('[data-a="dot"][data-v="0"]');click('[data-a="bja"]');chk(id+"6");click('[data-a="bok"]');}chk(id+"6d");}
    if(st===7){let g=0;while(X.T.i<X.WRITE[id].length&&g++<40){const it=X.WRITE[id][X.T.i];
       // わざとまちがえる → 正しく入れる
       const wrong=X.tiles(id).find(c=>X.phKey(c)!==X.phKey(X.lab(it[1][0])));it[1].forEach((c,k)=>click('[data-a="tile"][data-v="'+(k===0&&wrong?wrong:X.lab(c))+'"]'));click('[data-a="schk"]');chk(id+"7wrong");
       while(X.T.put.length)click('[data-a="sdel"]');it[1].forEach(c=>click('[data-a="tile"][data-v="'+X.lab(c)+'"]'));click('[data-a="schk"]');chk(id+"7ok");click('[data-a="snext"]');}
      chk(id+"7d");click('[data-a="again"]');click('[data-a="how"][data-v="hand"]');await sl(20);chk(id+"7hand");click('[data-a="show"]');chk(id+"7show");click('[data-a="shok"]');}
   }
   log.push(id+":"+(X.allDone(id)?"done":"NOT"));click('[data-a="home"]');chk("home2");
  }
  click('[data-a="set"]');chk("set");click('.ov [data-a="set"]');
  return {n,over,small:[...new Set(log.filter(x=>x.includes("x")))].slice(0,8),done:log.filter(x=>/:(done|NOT|locked)/.test(x)||x.startsWith("locked")||x.startsWith("NOlet"))};});
 console.log(nm,JSON.stringify(r));
 if(nm==="S"){for(const [id,st,tag] of [["t",4,"moji"],["t",6,"yomu"],["n",7,"kaku"],["s",5,"kiku"]]){await p.evaluate(([id,st])=>{const X=__SS;X.S.scr="sound";X.S.id=id;X.S.step=st;X.ACT.again();if(st===4){X.T.mode="trace";}X.render();scrollTo(0,0);},[id,st]);await p.waitForTimeout(250);await p.screenshot({path:'/home/claude/snd/s_'+tag+'.png'});}
  await p.evaluate(()=>{__SS.S.scr="home";__SS.render();});await p.screenshot({path:'/home/claude/snd/s_home.png'});}
 await c.close();}
console.log('ERR',JSON.stringify(errs));await b.close();})();
