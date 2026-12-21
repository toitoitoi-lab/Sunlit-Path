const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const errs=[];const html=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');
for(const ans of [false,true]){const p=await (await b.newContext({viewport:{width:390,height:844}})).newPage();p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file:///home/claude/sunlit-path/index.html');await p.waitForTimeout(300);
 await p.evaluate(a=>{function R(){this.ok=null;}R.prototype.withSuccessHandler=function(f){var r=new R();r.ok=f;return r;};R.prototype.withFailureHandler=function(){return this;};R.prototype.isQuestTeacher=function(){var f=this.ok;setTimeout(function(){f(a);},30);};window.google={script:{run:new R()}};},ans);
 await p.evaluate(h=>__WP.questOpen(h,"Sunlit Quest"),html);await p.waitForTimeout(700);
 const fr=p.frames().find(f=>f.url().indexOf('about:srcdoc')===0);
 const r=await fr.evaluate(()=>{const o={ok:TCH_OK,cardOnTitle:!!document.querySelector('.tchc')};return o;});
 console.log('embedded teacher='+ans,JSON.stringify(r),(!!r.ok===ans&&r.cardOnTitle===ans)?'ok':'NG');}
console.log('ERR',JSON.stringify(errs));await b.close();})();
