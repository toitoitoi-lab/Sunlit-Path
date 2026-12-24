/* version.json の数字と、中の VERSION が合うか。学習指導要領の対応表が全部そろっているか・どのボタンも開くか・版がタイトルの横に出るか */
const {chromium}=require('playwright'),fs=require('fs'),http=require('http'),path=require('path');const R=path.join(__dirname,'../..');
const v=f=>/var VERSION="v([0-9.]+)"/.exec(fs.readFileSync(R+'/'+f,'utf8'))[1],j=JSON.parse(fs.readFileSync(R+'/version.json','utf8'));
console.log('版',v('index.html')===j.version,v('quest.html')===j.quest,v('sounds.html')===j.sounds);
(async()=>{const srv=http.createServer((q,r)=>{const f=R+q.url.split('?')[0];if(!fs.existsSync(f)||f.endsWith('/')){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':f.endsWith('json')?'application/json':'text/html'});r.end(fs.readFileSync(f));}).listen(8123);
const b=await chromium.launch(),errs=[];for(const [w,h] of [[360,740],[820,1180],[1180,820]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));await p.addInitScript(()=>{window.__NORV=1;});
await p.goto('http://localhost:8123/index.html');await p.waitForTimeout(2300);
const o=await p.evaluate(()=>{const W=__WP,S=W.S,o={};S.view='home';W.render();o.home=document.querySelector('.bar .ttl').innerText.replace(/\n/g,' ');o.apv=[...document.querySelectorAll('[data-apv]')].map(x=>x.dataset.apv+x.textContent.trim());
 const vis=()=>{const e=document.querySelector('.bar .vtag'),r=e&&e.getBoundingClientRect(),t=document.querySelector('.bar .ttl').getBoundingClientRect();return !!e&&r.right<=t.right+1;};o.v=[vis()];
 for(const v of ['themes','gram']){S.view=v;if(v==='gram')S.gfList=true;W.render();o.v.push(vis());}
 document.querySelector('[data-a=cos]').click();const ov=()=>document.documentElement.scrollWidth-innerWidth;o.sum=document.querySelector('.lab.you').innerText;o.v.push(vis());o.over=0;o.small=0;o.raw=0;
 const chk=()=>{if(ov()>1)o.over++;for(const e of document.querySelectorAll('.main button,.coslk'))if(e.offsetParent&&e.getBoundingClientRect().height<34)o.small++;if(/undefined|\{|\|/.test(document.querySelector('.main').innerText))o.raw++;};
 let ok=0,n=0;for(const ui of ['ja','ruby','en']){S.ui=ui;S.btTab='g';for(const g of ['小5','小6','中1','中2','中3','高校']){S.btG=g;S.view='cos';W.render();chk();if(ui!=='ja')continue;const m=document.querySelectorAll('.main [data-a=cosgo],.main [data-a=thjump]').length;for(let i=0;i<m;i++){S.view='cos';S.btG=g;W.render();const e=document.querySelectorAll('.main [data-a=cosgo],.main [data-a=thjump]')[i],id=e.dataset.v,a=e.dataset.a;e.click();n++;if(a==='cosgo'?(S.view==='gram'&&W.GRAM[S.gf.g].id===id):S.view==='route')ok++;}}
  for(const t of ['m','c']){S.btTab=t;S.view='cos';W.render();chk();}}
 o.btn=ok+'/'+n;S.ui='ja';S.btTab='g';S.btG='中2';S.view='cos';W.render();return o;});
console.log(w,JSON.stringify(o));await p.screenshot({path:'/tmp/cos'+w+'.png',fullPage:false});await p.evaluate(()=>{const e=document.querySelectorAll('.bth')[1];e.scrollIntoView();});await p.screenshot({path:'/tmp/cosr'+w+'.png'});await p.evaluate(()=>{__WP.S.btTab='m';__WP.render();document.querySelector('.btwrap').scrollIntoView();});await p.screenshot({path:'/tmp/cosm'+w+'.png'});
await p.evaluate(()=>{__WP.S.view='home';__WP.render();});await p.screenshot({path:'/tmp/hv'+w+'.png'});}
console.log('ERR',errs);await b.close();srv.close();})();
