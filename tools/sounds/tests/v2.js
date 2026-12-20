const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.addInitScript(()=>{const S=window.speechSynthesis;if(S)S.speak=function(){};});
await p.goto('file:///home/claude/sunlit-path/sounds.html');await p.waitForTimeout(500);
const r=await p.evaluate(async()=>{const X=__SS,bad=[],sl=ms=>new Promise(r=>setTimeout(r,ms));
 // 聞き取りの音の分け方：全部の音が機械の音にある／場所が合っている
 for(const id of X.ORDER)for(const it of X.LISTEN[id]){const ph=it[3];
  ph.forEach(q=>{if(!PH[q])bad.push(it[0]+": 音がない "+q);});
  const key=X.phKey(id);const idxs=ph.map((q,i)=>q===key?i:-1).filter(i=>i>=0);
  const pos=idxs.length===0?0:(idxs.length>1?-1:(idxs[0]===0?1:(idxs[0]===ph.length-1?3:2)));
  if(pos!==it[2])bad.push(id+" "+it[0]+": 場所が合わない 分け方="+ph.join("-")+" 場所="+it[2]+" 計算="+pos);}
 // 全部の音を鳴らす命令が動く
 const snd={};Object.keys(PH).forEach(q=>{try{snd[q]=PH[q](ac(),ac().currentTime+0.02,true)>0;}catch(e){snd[q]="ERR "+e.message;}});
 // ゆっくり＝1つずつ：点が順に光る
 X.S.open=true;X.S.scr="sound";X.S.id="s";X.S.step=5;X.ACT.again();X.T.i=3;X.render();
 const dots=document.querySelectorAll('#word .wseg').length;document.querySelector('[data-a="lslow"]').click();const seen=[];
 for(let k=0;k<40;k++){await sl(80);const i=[...document.querySelectorAll('#word .wseg')].findIndex(e=>e.classList.contains('lit'));if(seen[seen.length-1]!==i)seen.push(i);}
 // 口の図
 X.S.step=4;X.ACT.again();X.render();document.querySelector('[data-a="mouth"]').click();
 const svg=document.querySelector('svg[role="img"]');const mb=svg&&svg.getBoundingClientRect();
 const mouths=X.ORDER.map(id=>id+":"+(mouthSvg(id).length>3000));
 // v0.4：図がない音は h だけ（合う図がない）。図がない音でも、説明は出る。全部の音に、口の説明と「声を出す・出さない」がある
 const noFig=X.ORDER.filter(id=>!(mouthSvg(id).length>3000));if(noFig.join(",")!=="h,r")bad.push("口の図がない音が、h・r だけでない: "+noFig.join(","));
 X.ORDER.forEach(id=>{if(!MOUTH[id])bad.push("口の説明がない "+id);if(typeof MVOICE[id]!=="boolean")bad.push("声の印がない "+id);});
 X.S.id="h";X.S.step=4;X.ACT.again();X.T.mouth=true;X.render();if(document.querySelector('svg[role="img"]'))bad.push("h に図が出ている");if(document.querySelector("#app").textContent.indexOf("McCloy")>=0)bad.push("h に出どころが出ている");
 X.S.id="c k";X.ACT.again();X.T.mouth=true;X.render();if(document.querySelector("#app").textContent.indexOf("Richard Wright・Dan McCloy（CC0）")<0)bad.push("出どころの行がない");
 // 書体：英語の字を出す所が Andika
 const ff=[...document.querySelectorAll('.ltr')].filter(e=>getComputedStyle(e).fontFamily.indexOf("Andika")!==0).length;if(ff)bad.push("Andika でない .ltr "+ff);
 X.S.id="s";X.ACT.again();X.render();document.querySelector('[data-a="mouth"]').click();
 return {bad,snd:Object.keys(snd).filter(k=>snd[k]!==true),nPh:Object.keys(snd).length,dots,seen,mouth:mb&&[Math.round(mb.width),Math.round(mb.height)],mouths,over:document.documentElement.scrollWidth>innerWidth};});
console.log(JSON.stringify(r),'ERR',JSON.stringify(er));
await p.evaluate(()=>{document.querySelector('svg[role="img"]').scrollIntoView({block:"center"});});await p.waitForTimeout(200);await p.screenshot({path:'/home/claude/snd/v2_mouth.png'});
for(const id of ["a","t","p","n","i"]){await p.evaluate((id)=>{const X=__SS;X.S.id=id;X.S.step=4;X.ACT.again();X.T.mouth=true;X.render();document.querySelector('svg[role="img"]').scrollIntoView({block:"center"});},id);await p.waitForTimeout(150);await p.screenshot({path:'/home/claude/snd/v2_mouth_'+id+'.png',clip:{x:0,y:150,width:390,height:560}});}
await p.evaluate(()=>{const X=__SS;X.S.id="s";X.S.step=5;X.ACT.again();X.T.i=3;X.render();scrollTo(0,0);});await p.waitForTimeout(200);await p.screenshot({path:'/home/claude/snd/v2_kiku.png'});
await b.close();})();
