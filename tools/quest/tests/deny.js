// 先生用モードに入れない人の試験（v0.3.1）：公開版（サーバーなし）、学校版で生徒（サーバーが false）、先生（true）
const {chromium}=require('playwright');const URL='file:///home/claude/sunlit-path/quest.html',KEY='sunlit_quest_01';
const AV={hair:2,hc:0,skin:0,shirt:7,bot:"skirt",bc:5,move:"walk",bag:"cross",bagc:3,acc:["aid"]};
const SAVE={scr:'map',at:'map',name:'そら',av:AV,call:3,sc:'s4',li:0,phase:'post',ep:1,done:{s1:true,s2:true,s3:true,s4:true},clue:{bread:true},words:[{en:'a',ja:'x'}],log:[{t:1,ep:1,lv:'a1',sc:'s1',en:'x',said:'x',how:'tile'}],
 tch:{on:true,noAv:false,keep:{ep:1,at:'map',sc:'s4',li:0,phase:'post',done:{s1:true,s2:true,s3:true,s4:true},clue:{bread:true},park:{},call:3}},set:{rate:0.85,ja:true,furi:false,kana:false,kbl:'qwerty',kbv:2,fs:1,bold:false,lv:'a1'},how:'tile',ended:false};
const errs=[];(async()=>{const b=await chromium.launch();
for(const [tag,ans] of [['public',null],['student',false],['teacher',true],['srvfail','fail']]){
 for(const [w,hh] of [[390,700],[1180,820]]){
 const p=await (await b.newContext({viewport:{width:w,height:hh}})).newPage();p.on('pageerror',e=>errs.push(tag+': '+e.message));
 if(ans!==null)await p.addInitScript(a=>{function R(){this.ok=null;this.ng=null;}R.prototype.withSuccessHandler=function(f){var r=new R();r.ok=f;r.ng=this.ng;return r;};R.prototype.withFailureHandler=function(f){this.ng=f;return this;};R.prototype.isQuestTeacher=function(){var t=this;setTimeout(function(){if(a==='fail')t.ng&&t.ng(new Error('x'));else t.ok&&t.ok(a);},20);};window.google={script:{run:new R()}};},ans);
 await p.goto(URL);await p.evaluate(([k,o])=>localStorage.setItem(k,JSON.stringify(o)),[KEY,SAVE]);await p.reload();await p.waitForTimeout(250);
 const r=await p.evaluate(()=>({tch:__SQ.tchOn(),bar:!!document.querySelector('.tchbar'),ok:TCH_OK,toast:!!document.querySelector('.toast'),saved:JSON.parse(localStorage.getItem('sunlit_quest_01')).tch,sc:__SQ.S.sc,at:__SQ.S.at}));
 await p.click('[data-a=go][data-v=set]').catch(()=>{});await p.waitForTimeout(80);
 const card=await p.evaluate(()=>({card:!!document.querySelector('.tchc'),ask:!!document.querySelector('[data-a=tchask]')}));
 // ボタンが無くても、動きを直接呼んで入れないこと
 await p.evaluate(()=>{__SQ.ACT.tchask();__SQ.ACT.tchyes();});const forced=await p.evaluate(()=>__SQ.tchOn());
 const want=ans===true;
 const bad=(want?(!r.tch||!card.card||!forced):(r.tch||r.bar||card.card||card.ask||forced||r.saved!==null||r.toast));
 console.log(tag,w,JSON.stringify(r),JSON.stringify(card),'forced',forced,bad?'NG':'ok');if(bad)errs.push(tag+w);
 await p.context().close();}}
console.log('ERR',JSON.stringify(errs));await b.close();})();
