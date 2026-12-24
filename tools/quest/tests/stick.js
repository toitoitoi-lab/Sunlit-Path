// v0.6.5 円のレバーの試験：小さく引く＝ふつう、大きく引く＝早歩き、はなすと止まる、ななめ、入れない所を押す
const {chromium}=require('playwright');const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01',SHOT=__dirname+'/shots_walk/';require('fs').mkdirSync(SHOT,{recursive:true});
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:[]},errs=[];
(async()=>{const b=await chromium.launch();for(const [w,h,tag,touch] of [[390,660,'phone',1],[360,600,'small',1],[820,1180,'ipadP',1],[1180,820,'ipadL',1],[844,390,'phoneL',1],[1366,768,'pc',0]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:!!touch}),p=await c.newPage();p.on('pageerror',e=>errs.push(tag+e.message));await p.goto(URL);
 await p.evaluate(([K,av])=>localStorage.setItem(K,JSON.stringify({scr:"title",at:"walk",name:"Sora",av,ep:1,how:"type",set:{rate:.85,ja:true,furi:false,kana:false,fs:1,lv:"a1",walk:true}})),[KEY,AV]);
 await p.reload();await p.click('[data-a=cont]:visible');await p.waitForTimeout(300);
 const cdp=await c.newCDPSession(p),q=await p.evaluate(()=>{const r=document.querySelector('#stk').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.bottom,document.documentElement.scrollWidth-innerWidth,document.querySelector('#wk').clientHeight]});
 const T=(t,x,y)=>touch?cdp.send('Input.dispatchTouchEvent',{type:{d:'touchStart',m:'touchMove',u:'touchEnd'}[t],touchPoints:t==='u'?[]:[{x,y}]}):t==='d'?p.mouse.move(x,y).then(()=>p.mouse.down()):t==='m'?p.mouse.move(x,y):p.mouse.up();
 const pos=()=>p.evaluate(()=>[__SQ.S.w.x,__SQ.S.w.y,!!__SQ.W.mv,__SQ.W.hold||null]);
 // いちばん長く歩ける横の道に立たせる
 const go=()=>p.evaluate(()=>{const S=__SQ.S,W=__SQ.W;let best=[0];for(let y=0;y<60;y++)for(let x=0;x<60;x++){let n=0;while(n<12&&__SQ.wkFree(x+n,y))n++;if(n>best[0])best=[n,x,y];}S.w.x=best[1];S.w.y=best[2];W.mv=null;W.mt=[];return best;});
 const run=async px=>{const s=await go();await T('d',q[0],q[1]);await T('m',q[0]+px/2,q[1]);await T('m',q[0]+px,q[1]+3);await p.waitForTimeout(700);if(px>50)await p.screenshot({path:SHOT+tag+'_stick.png'});await T('u',q[0]+px,q[1]);await p.waitForTimeout(350);const e=await pos();await p.waitForTimeout(350);const f=await pos();if(e[0]!==f[0]||f[3])errs.push(tag+' 止まらない');return e[0]-s[1];};
 const slow=await run(24),fast=await run(60),out=await run(120);if(!(slow>=2&&fast>=slow*1.5&&out>=slow*1.5))errs.push(tag+' 速さ '+[slow,fast,out]);
 await go();const s0=await pos();await T('d',q[0]+4,q[1]+4);await p.waitForTimeout(400);await T('u',q[0],q[1]);const s1=await pos();if(s0[0]!==s1[0]||s0[1]!==s1[1])errs.push(tag+' まん中で動いた');
 // 入れない所を押す
 const near=await p.evaluate(()=>{const S=__SQ.S,W=__SQ.W,c=document.querySelector('#wk'),r=c.getBoundingClientRect(),k=r.width/c.width;__SQ.wkEnts();for(let y=0;y<60;y++)for(let x=0;x<60;x++){const X=r.left+((x+.5)*48-W.cx)*k,Y=r.top+((y+.4)*48-W.cy)*k;if(X>r.left+20&&X<r.right-20&&Y>r.top+20&&Y<r.bottom-20&&!__SQ.wkFree(x,y)&&!__SQ.wkEntAt(x,y)&&!__SQ.wkEntAt(x,y+1)&&!__SQ.wkBld(x,y)&&Math.abs(x-S.w.x)+Math.abs(y-S.w.y)>2)return [X,Y,x,y];}return null;});
 let nn=null;if(near){const a=await pos();touch?await p.touchscreen.tap(near[0],near[1]):await p.mouse.click(near[0],near[1]);await p.waitForTimeout(2600);const z=await pos();nn=[near[2],near[3],'から',a[0],a[1],'→',z[0],z[1]].join(' ');if(a[0]===z[0]&&a[1]===z[1])errs.push(tag+' 入れない所 '+nn);}
 console.log(tag,'円',q[2],'下',Math.round(q[3])+'/'+h,'地図の高さ',q[5],'横',q[4],'0.7秒で：小',slow,'大',fast,'円の外',out,'入れない所',nn);if(q[4]>1||q[3]>h+1)errs.push(tag+' はみ出し');await c.close();}
console.log('ERR',errs);await b.close();})();
