// 手書きの読み取り（機器の中）の画面の試験。線のデータは /home/claude/hwx/ink.json（UJIpenchars から作る。リポジトリには入れない）
const {chromium}=require('playwright');const fs=require('fs');const INK=JSON.parse(fs.readFileSync(process.env.INK||'/home/claude/hwx/ink.json'));
(async()=>{const b=await chromium.launch(),er=[],fail=[];let n=0;const ok=(c,m)=>{n++;if(!c)fail.push(m);};
// 1) 冒険・公開版：実際に画面に線を引いて読む
for(const vp of [{width:390,height:844},{width:1180,height:820}]){const p=await (await b.newContext({viewport:vp})).newPage();p.on('pageerror',e=>er.push(e.message));await p.goto('file:///home/claude/sunlit-path/quest.html');
 await p.evaluate(()=>{const S=__SQ.S;S.av={hair:2,hc:0,skin:0,shirt:7,bot:'skirt',bc:5,move:'walk',bag:'none',bagc:0,acc:[]};S.ep=1;S.scr='scene';S.sc='s1';S.phase='key';S.set.lv='a1';__SQ.render();__SQ.ACT.how({v:'hand'});__SQ.ACT.hwfull();});
 const cv=await p.locator('#hc').boundingBox();const st=INK.w06[0][1],X=Math.max(...st.flatMap(s=>s.p.map(q=>q[0])))+40,k=Math.min(cv.width/X,cv.height/420);
 for(const s of st){await p.mouse.move(cv.x+s.p[0][0]*k,cv.y+s.p[0][1]*k);await p.mouse.down();for(const q of s.p.filter((_,i)=>i%2===0||i===s.p.length-1))await p.mouse.move(cv.x+q[0]*k,cv.y+q[1]*k);await p.mouse.up();}
 await p.screenshot({path:'/home/claude/hwx/q1_'+vp.width+'.png'});const t0=Date.now();await p.click('[data-a=read]:visible');await p.waitForFunction(()=>!__SQ.T.busy&&__SQ.T.read,null,{timeout:20000});
 const t=await p.evaluate(()=>__SQ.T.txt);console.log('quest',vp.width,t,Date.now()-t0+'ms');ok(t==='Yes, I am.','quest '+t);await p.screenshot({path:'/home/claude/hwx/q2_'+vp.width+'.png'});
 await p.click('[data-a=txtok]');ok(await p.evaluate(()=>__SQ.S.phase)==='done','accepted');
 // ちがう文を書いたら、ちがう文として読む
 await p.evaluate(s=>{const S=__SQ.S;S.phase='key';S.sc='s6';__SQ.ACT.how({v:'hand'});__SQ.T.strokes=s;__SQ.T.read=false;__SQ.render();},INK.w06[2][1]);await p.click('[data-a=read]:visible');await p.waitForFunction(()=>!__SQ.T.busy&&__SQ.T.read);ok(await p.evaluate(()=>__SQ.T.txt)==='Can you see a brown dog?','other sentence read as written '+await p.evaluate(()=>__SQ.T.txt));await p.click('[data-a=txtok]');ok(await p.evaluate(()=>__SQ.S.phase)==='key','wrong not accepted');}
// 2) 本体：公開版（機器の中）と学校版（Google が読めた／空だった／こわれた字だった）
const src=fs.readFileSync('/home/claude/sunlit-path/index.html','utf8');fs.writeFileSync('/home/claude/hwx/priv.html',src.replace('<?= mode ?>','private'));
for(const [name,url,sv] of [['public','file:///home/claude/sunlit-path/index.html',null],['school-ok','file:///home/claude/hwx/priv.html','I went to the park yesterday.'],['school-empty','file:///home/claude/hwx/priv.html',''],['school-bad','file:///home/claude/hwx/priv.html','Iwemt tothe pnk'],['school-down','file:///home/claude/hwx/priv.html','ERR']]){
 const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>er.push(name+' '+e.message));
 await p.addInitScript(sv=>{function R(){}R.prototype={withSuccessHandler(f){const r=Object.assign(new R(),this);r.o=f;return r;},withFailureHandler(f){const r=Object.assign(new R(),this);r.n=f;return r;}};const A={boot:()=>({nick:'そら',cls:'1年',answers:{}}),readImage:()=>{if(sv==='ERR')throw new Error('x');return {text:sv};}};['boot','readImage','getDict','logEvent','getGramBest'].forEach(k=>R.prototype[k]=function(a){setTimeout(()=>{try{const r=(A[k]||(()=>null))(a);this.o&&this.o(r);}catch(e){this.n&&this.n(e);}},20);});if(sv!==null)window.google={script:{run:new R()}};},sv);
 await p.goto(url);await p.waitForTimeout(500);
 await p.evaluate(()=>{__WP.S.view='themes';__WP.render();});
 await p.evaluate(s=>{const S=__WP.S;S.view='step';S.th=0;S.step=0;S.stage=3;S.inp={method:'hand',text:'',ctx:'ans'};S.hw.strokes=s;__WP.render();},INK.w06[1][1]);
 const btn=p.locator('[data-a=read]:visible');if(!await btn.count()){fail.push(name+' no button');await p.screenshot({path:'/home/claude/hwx/x_'+name+'.png'});continue;}
 await btn.first().click();await p.waitForFunction(()=>__WP.S.inp.read!==undefined,null,{timeout:20000});const t=await p.evaluate(()=>__WP.S.inp.text);console.log(name,'->',t);ok(/went to the park yesterday/i.test(t),name+' '+t);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),name+' over');if(name==='public')await p.screenshot({path:'/home/claude/hwx/p_public.png'});}
console.log('checks',n,'FAIL',JSON.stringify(fail),'ERR',JSON.stringify(er));await b.close();})();
