// v0.53 同じアカウントで、機器をまたいで続きから。本物の saveserver.gs を、まねのスプレッドシートで動かす。
// 動かし方：NODE_PATH=$(npm root -g) node sync.js
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),os=require('os'),path=require('path');
const R=path.resolve(__dirname,'../../..'),TMP=fs.mkdtempSync(os.tmpdir()+'/sy');
fs.writeFileSync(TMP+'/index.html',fs.readFileSync(R+'/index.html','utf8').replace('<?= mode ?>','private'));
const HTML={getQuestHtml:fs.readFileSync(R+'/quest.html','utf8'),getSoundsHtml:fs.readFileSync(R+'/sounds.html','utf8')};
/* まねのスプレッドシート */
const SH={};let EMAIL='';const OWNER='owner@example.jp';
function sheet(name){const d=[];return {d,getLastRow:()=>d.length,getMaxRows:()=>1000,insertRowsAfter(){},setFrozenRows(){},appendRow(r){d.push(r);},
 getRange(r,c,n=1,m=1){return {getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>{const v=(d[r-1+i]||[])[c-1+j];return v===undefined?'':v;})),setValues(v){v.forEach((row,i)=>{while(d.length<r+i)d.push([]);row.forEach((x,j)=>{if(String(x).length>50000)throw new Error('cell too long');d[r-1+i][c-1+j]=x;});});return this;},setFontWeight(){return this;},setBackground(){return this;}};}};}
const ss={getId:()=>'SSID',getSheetByName:n=>SH[n]||null,insertSheet:n=>SH[n]=sheet(n),getOwner:()=>({getEmail:()=>OWNER})};
const G={SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){}},Session:{getActiveUser:()=>({getEmail:()=>EMAIL})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
 Utilities:{DigestAlgorithm:{SHA_256:1},Charset:{UTF_8:1},computeDigest:(a,t)=>[...crypto.createHash('sha256').update(t).digest()].map(b=>b>127?b-256:b)},Date,JSON,String,Number,Object,Math};
vm.createContext(G);vm.runInContext(fs.readFileSync(R+'/tools/saveserver.gs','utf8'),G);
SH.players=sheet('players');SH.players.d.push(['email'],['a@example.jp','1年','そら'],['b@example.jp','1年','うみ']);
const errs=[],fail=[];let n=0;const ok=(c,m,i)=>{n++;if(!c)fail.push(m+(i!==undefined?' '+JSON.stringify(i).slice(0,500):''));};
const srv=(who,app)=>{const r=SH.savedata&&SH.savedata.d.find(x=>x[0]===who&&x[1]===app);return r?JSON.parse(r.slice(4).map(x=>String(x).slice(1)).join('')).d:null;};
(async()=>{const b=await chromium.launch();
 async function dev(email,vp,opt={}){const c=await b.newContext({viewport:vp||{width:1180,height:820}});const D={email,down:false,calls:[]};
  await c.exposeFunction('__srv',async(fn,arg)=>{D.calls.push(fn);if(D.down)throw new Error('offline');
   if(HTML[fn])return HTML[fn];EMAIL=D.email;if(fn==='boot')return {nick:D.nick===undefined?'そら':D.nick,cls:'1年',teacher:!!D.teacher,answers:{}};if(fn==='getSaves'||fn==='putSave'){const r=G[fn](JSON.parse(JSON.stringify(arg||null)));return r==null?r:JSON.parse(JSON.stringify(r));}return null;});
  await c.addInitScript(none=>{if(window!==top)return;function R(){}R.prototype={withSuccessHandler(f){const r=Object.assign(new R(),this);r.o=f;return r;},withFailureHandler(f){const r=Object.assign(new R(),this);r.n=f;return r;}};
   ['boot','getDict','getSaves','putSave','getQuestHtml','getSoundsHtml','logEvent','getGramBest','getNotes','saveAnswer','getMyRecord','getSoundsConfig','logSounds','isQuestTeacher','saveNote'].filter(x=>!none||!/Save/.test(x)||x==='saveAnswer').forEach(fn=>{R.prototype[fn]=function(a){__srv(fn,a).then(x=>this.o&&this.o(x),e=>this.n&&this.n(e));};});window.google={script:{run:new R()}};},!!opt.none);
  D.c=c;D.open=async()=>{if(D.p)await D.p.close();const p=D.p=await c.newPage();p.on('pageerror',e=>errs.push(email+' '+e.message));await p.goto('file://'+TMP+'/index.html');await p.waitForTimeout(900);return p;};
  D.S=k=>D.p.evaluate(k=>JSON.parse(JSON.stringify(k?__WP.S[k]:null)),k);D.set=f=>D.p.evaluate(f);D.flush=async()=>{await D.p.evaluate(()=>__WP.syTick(true));await D.p.waitForTimeout(500);};
  D.quest=async()=>{await D.p.click('[data-a=quest]');await D.p.waitForTimeout(1200);return D.p.frames().find(f=>f.url().startsWith('about:srcdoc'));};D.shut=async()=>{await D.p.click('#questOv button');await D.p.waitForTimeout(700);};
  await D.open();return D;}
 const play=(f,id,how)=>f.evaluate(([id])=>{const S=__SQ.S;S.sc=id;S.phase='done';},[id]);
 // 1) iPad で進めて、スマホで続きから
 const ip=await dev('a@example.jp'),ph0={width:390,height:844};
 await ip.set(()=>{const S=__WP.S;S.gflog={be:{best:40,of:49,n:1}};S.yaku=false;S.scale=2;S.my=[{id:'m1',name:'つり'}];S.prac={x1:3};__WP.store();});await ip.flush();
 ok(srv('a@example.jp','path')&&srv('a@example.jp','path').gflog.be.best===40,'path saved');ok(!('answers' in srv('a@example.jp','path')),'answers not saved');
 let f=await ip.quest();await f.click('[data-a=newgame]:visible');await f.click('[data-a=makerok]');for(let i=0;i<3;i++)await f.click('[data-a=callsay]');await f.click('[data-a=callend]');
 await f.evaluate(()=>{const S=__SQ.S;S.av.move='chair';S.done.s1=true;S.words.push({en:'Yes, I am.',ja:'はい'});S.log.push({t:100,ep:1,sc:'s1',en:'Yes, I am.'});S.w={ep:1,x:11,y:13,d:'l'};__SQ.ACT.twalk();__SQ.ACT.twalk();});
 await ip.p.waitForTimeout(9000);ok(srv('a@example.jp','quest')&&srv('a@example.jp','quest')._pos.done.s1,'saved while quest is open (timer)');
 await ip.shut();ok(srv('a@example.jp','quest')._pos.w.x===11,'quest pos');
 const ph=await dev('a@example.jp',ph0);ok((await ph.S('gflog')).be.best===40,'phone gflog');ok(await ph.S('yaku')===false,'phone yaku');ok((await ph.S('my')).length===1,'phone my');
 ok(/0 \/|1 \/ 14/.test(await ph.p.innerText('.hm3')),'home bar',await ph.p.innerText('.hm3'));
 await ph.p.screenshot({path:TMP+'/home.png',fullPage:true});
 f=await ph.quest();ok(await f.locator('[data-a=cont]:visible').count()===1,'phone has 続きから');await f.click('[data-a=cont]:visible');await f.waitForTimeout(300);
 let q=await f.evaluate(()=>({scr:__SQ.S.scr,w:__SQ.S.w,av:__SQ.S.av.move,done:__SQ.S.done,words:__SQ.S.words.length}));ok(q.av==='chair'&&q.done.s1&&q.words===1&&(q.scr==='walk'||q.scr==='recall'),'phone continues',q);
 // 2) スマホで進める → 開いたままの iPad が、冒険を開くと受け取る
 await f.evaluate(()=>{const S=__SQ.S;S.scr='walk';S.done.s2=true;S.words.push({en:"I'm from Japan.",ja:''});S.log.push({t:200,ep:1,sc:'s2',en:"I'm from Japan."});S.w={ep:1,x:12,y:13,d:'l'};__SQ.ACT.tja({});__SQ.ACT.tja({});});await ph.shut();
 f=await ip.quest();q=await f.evaluate(()=>({d:__SQ.S.done,l:__SQ.S.log.length,x:__SQ.S.w.x}));ok(q.d.s2&&q.l===2&&q.x===12,'ipad receives before opening',q);await ip.shut();
 // 3) 両方で、つながらないまま進めた → どちらも残る
 ip.down=ph.down=true;await ip.set(()=>{const S=__WP.S;S.gflog.can={best:49,of:49,n:1};S.my.push({id:'m2',name:'料理'});__WP.store();});await ip.flush();
 ok(/まだ/.test(await ip.p.innerText('.syl')),'error line',await ip.p.innerText('.syl'));
 await ph.set(()=>{const S=__WP.S;S.gflog.be.best=45;S.gflog.wh={best:10,of:49,n:1};S.my=S.my.filter(m=>m.id!=='m1');S.theme='day';__WP.store();});await ph.flush();
 ip.down=ph.down=false;await ip.set(()=>{__WP.SY.wait=0;});await ip.flush();await ph.set(()=>{__WP.SY.wait=0;});await ph.flush();await ph.flush();await ip.set(()=>__WP.syPull());await ip.p.waitForTimeout(500);
 for(const [t,D] of [['ip',ip],['ph',ph]]){const g=await D.S('gflog'),m=(await D.S('my')).map(x=>x.id).join();ok(g.be.best===45&&g.can.best===49&&g.wh.best===10,t+' union gram',g);ok(m==='m2',t+' my (added m2, deleted m1)',m);ok(await D.S('theme')==='day',t+' theme');}
 ok(await ip.S('scale')===2&&(await ph.S('scale'))===2,'scale first copied');await ph.set(()=>{__WP.S.scale=0;__WP.S.kana=true;__WP.store();});await ph.flush();await ip.set(()=>__WP.syPull());await ip.p.waitForTimeout(400);ok(await ip.S('scale')===2&&await ip.S('kana')===true,'text size stays per device');
 // 4) 両方で冒険を開いたまま進める → こわれない・言葉は両方残る・場所は新しいほう
 let fi=await ip.quest(),fp=await ph.quest();
 await fi.evaluate(()=>{const S=__SQ.S;S.scr='walk';S.done={s1:true,s2:true,s3:true};S.words.push({en:'Is Milo big?',ja:''});S.log.push({t:300,ep:1,sc:'s3',en:'Is Milo big?'});__SQ.ACT.tja({});__SQ.ACT.tja({});});await ip.flush();await ip.p.waitForTimeout(50);
 await fp.evaluate(()=>{const S=__SQ.S;S.scr='walk';S.tre={'1t1':1};S.words.push({en:'Hello.',ja:''});S.done={s1:true,s2:true,s3:true,s4:true};S.clue={bread:true};__SQ.ACT.tja({});__SQ.ACT.tja({});});await ph.flush();await ph.flush();
 await fp.evaluate(()=>{const S=__SQ.S;S.tre['1t2']=1;__SQ.ACT.tja({});__SQ.ACT.tja({});});await ph.flush();
 let z=srv('a@example.jp','quest');ok(z.words.length===4&&z.tre['1t2']&&z.tre['1t1']&&z._pos.done.s4&&z.log.length===3,'both open merged',{w:z.words.map(x=>x.en),t:z.tre,d:z._pos.done,l:z.log.length});
 await ip.shut();await ph.shut();await ip.set(()=>__WP.syPull());await ip.p.waitForTimeout(500);
 for(const D of [ip,ph]){const l=await D.p.evaluate(()=>JSON.parse(localStorage.getItem('sunlit_quest_01')));ok(l.words.length===4&&l.done.s4,'local after close',l.words.length);}
 // 5) 冒険を最初から → ほかの機器でも最初から（消した言葉がもどらない）
 fi=await ip.quest();await fi.evaluate(()=>{__SQ.ACT.newgame({});__SQ.ACT.newgame({});});ok(await fi.evaluate(()=>__SQ.S.words.length)===0,'reset local');await ip.shut();
 fp=await ph.quest();q=await fp.evaluate(()=>({w:__SQ.S.words.length,d:__SQ.S.done}));ok(q.w===0&&!q.d.s1,'reset reaches phone',q);await ph.shut();
 // 6) 音と文字
 await ip.p.click('[data-a=sounds]');await ip.p.waitForTimeout(1000);let fs2=ip.p.frames().find(x=>x.url().startsWith('about:srcdoc'));await fs2.evaluate(()=>{__SS.S.prog={s:{d:{1:true,4:true}}};__SS.S.fs=1.3;__SS.ACT.disp?__SS.ACT.disp({v:'furi'}):0;localStorage.setItem('sunlit_sounds_01',JSON.stringify(__SS.S));});await ip.shut();
 await ph.p.click('[data-a=sounds]');await ph.p.waitForTimeout(1000);fs2=ph.p.frames().find(x=>x.url().startsWith('about:srcdoc'));ok(await fs2.evaluate(()=>!!(__SS.S.prog.s&&__SS.S.prog.s.d[4])),'sounds prog');await ph.shut();
 // 7) 同じ iPad を別の生徒が使う → 混ざらない。もどると続きから（送れていなかった分も）
 ip.down=true;await ip.set(()=>{__WP.S.gflog.imp={best:30,of:49,n:1};__WP.store();});await ip.flush();ip.down=false;ip.email='b@example.jp';ip.nick='うみ';await ip.open();
 ok(Object.keys(await ip.S('gflog')).length===0&&(await ip.S('my')).length===0,'other student starts empty',await ip.S('gflog'));ok(!(await ip.p.evaluate(()=>localStorage.getItem('sunlit_quest_01'))),'no quest of A');
 await ip.set(()=>{__WP.S.gflog={be:{best:5,of:49,n:1}};__WP.store();});await ip.flush();ok(srv('b@example.jp','path').gflog.be.best===5&&srv('a@example.jp','path').gflog.be.best===45,'rows separate');
 ip.email='a@example.jp';ip.nick='そら';await ip.open();await ip.flush();let g=await ip.S('gflog');ok(g.be.best===45&&g.imp&&g.imp.best===30,'A returns with unsent part',g);ok(srv('a@example.jp','path').gflog.imp,'A unsent now saved');
 // 8) 途中の画面では書きかえない
 await ip.set(()=>{__WP.S.view='route';__WP.render();});await ph.set(()=>{__WP.S.gflog.poss={best:49,of:49,n:1};__WP.store();});await ph.flush();await ip.set(()=>__WP.syPull());await ip.p.waitForTimeout(400);ok(!(await ip.S('gflog')).poss,'not while in a theme');await ip.p.click('[data-a=home]');await ip.set(()=>__WP.syTick());ok(!!(await ip.S('gflog')).poss,'after going home');
 // 9) 先生用モードの間は動かさない
 const rv=SH.savedata.d.find(x=>x[0]==='a@example.jp'&&x[1]==='quest')[2];await ip.p.evaluate(()=>{const k='sunlit_quest_01',o=JSON.parse(localStorage.getItem(k));o.tch={on:true,keep:{}};o.done={s1:1,s2:1};localStorage.setItem(k,JSON.stringify(o));});await ip.flush();ok(SH.savedata.d.find(x=>x[0]==='a@example.jp'&&x[1]==='quest')[2]===rv,'teacher mode not saved');
 // 10) 大きい記録・式に見える字・登録なし・saveserver なし
 EMAIL='b@example.jp';const big='='+'あ'.repeat(120000),who=G.getSaves({}).who;let r=G.putSave({app:'sounds',who,rev:0,data:JSON.stringify({v:1,d:{x:big},dev:{}})});ok(r.ok&&JSON.parse(G.getSaves({}).apps.sounds.data).d.x===big,'big data');ok(G.putSave({app:'sounds',who,rev:0,data:'{}'}).reason==='rev','stale rev refused');ok(G.putSave({app:'sounds',who,rev:1,data:JSON.stringify({x:'a'.repeat(460000)})}).reason==='big','too big refused');ok(G.putSave({app:'zzz',who,rev:0,data:'{}'}).reason==='bad','unknown app');
 ok(!/example/.test(JSON.stringify(G.getSaves({}))),'no mail in answer');EMAIL='x@example.jp';ok(G.getSaves({}).reg===false&&G.putSave({app:'path',who,rev:0,data:'{}'}).reason==='reg','not registered');EMAIL='';ok(G.getSaves({}).reg===false,'no mail');EMAIL='a@example.jp';ok(G.putSave({app:'sounds',who,rev:1,data:'{}'}).reason==='who','other person refused');EMAIL=OWNER;ok(G.getSaves({}).reg===true,'owner ok');
 const no=await dev('a@example.jp',ph0,{none:true});ok(await no.p.evaluate(()=>__WP.SY.st)==='none'&&await no.p.locator('.syl:visible').count()===0,'no server file: works as before',await no.p.evaluate(()=>__WP.SY.st));f=await no.quest();ok(!!f,'quest opens without server');
 // 先生が行を消した
 SH.savedata.d=SH.savedata.d.filter(x=>x[0]!=='a@example.jp');
 for(const [w,h] of [[360,740],[820,1180],[1180,820]]){await ph.p.setViewportSize({width:w,height:h});await ph.p.click('[data-a=setopen]:visible');ok(await ph.p.locator('[data-a=synow]').count()===1&&!(await ph.p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1)),'settings '+w);await ph.p.screenshot({path:TMP+'/set'+w+'.png'});await ph.p.locator('[data-a=setopen]:visible').last().click();}
 // 11) 冒険の途中で文法へ → 「冒険にもどる」で、書きかけのまま同じ場面へ
 for(const [w,h] of [[390,844],[360,740],[844,390],[820,1180],[1180,820]]){await ph.p.setViewportSize({width:w,height:h});await ph.set(()=>{__WP.questClose();});await ph.p.waitForTimeout(200);if(await ph.p.evaluate(()=>__WP.S.view)!=='home')await ph.p.click('[data-a=home]');
  f=await ph.quest();await f.evaluate(()=>{const S=__SQ.S;if(!S.av)S.av={hair:2,hc:0,skin:0,shirt:7,bot:'skirt',bc:5,move:'walk',bag:'none',bagc:0,acc:[]};S.ep=1;S.scr='scene';S.sc='s2';S.phase='key';S.set.lv='a1';__SQ.render();__SQ.ACT.how({v:'type'});});await f.fill('#ti','I am fro');
  await f.click('[data-a=gram]:visible');await ph.p.waitForTimeout(300);let v=await ph.p.evaluate(()=>({v:__WP.S.view,list:__WP.S.gfList,hid:__WP.questHid(),over:document.documentElement.scrollWidth>innerWidth+1,b:document.querySelector('.qret .b').getBoundingClientRect().height}));ok(v.v==='gram'&&!v.list&&v.hid&&!v.over&&v.b>=44,'to grammar '+w,v);
  if(w===390||w===1180)await ph.p.screenshot({path:TMP+'/ret'+w+'.png'});
  await ph.p.waitForTimeout(100);const one=ph.p.locator('.main [data-a]:visible,.pane [data-a]:visible').first();if(await one.count())await one.click();ok(await ph.p.locator('[data-a=questback]').count()===1,'still there after a click '+w);
  if(w===360){await ph.p.click('[data-a=home]');await ph.p.click('[data-a=quest]');}else await ph.p.click('[data-a=questback]');await ph.p.waitForTimeout(200);
  v=await f.evaluate(()=>({sc:__SQ.S.sc,ph:__SQ.S.phase,t:document.querySelector('#ti').value,vis:innerWidth>0}));ok(v.sc==='s2'&&v.ph==='key'&&v.t==='I am fro'&&await ph.p.locator('#questOv:visible').count()===1,'back to the same scene '+w,v);}
 await ph.p.locator('#questOv button').click();ok(await ph.p.locator('.qret').count()===0,'closed for good');
 console.log('checks',n,'FAIL',JSON.stringify(fail,null,1),'\nERR',JSON.stringify(errs),TMP);await b.close();})();
