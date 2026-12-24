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
 document.querySelector('[data-a=cos]').click();o.cos=[S.view,document.querySelector('.lab.you').innerText,document.querySelectorAll('.cosr').length,[...document.querySelectorAll('.cosm')].filter(x=>x.textContent==='—').length,document.documentElement.scrollWidth-innerWidth,vis(),scrollY];
 o.links=[...document.querySelectorAll('.coslk')].map(a=>a.href+a.target);
 const n=document.querySelectorAll('[data-a=cosgo]').length;let ok=0,small=0;for(const e of document.querySelectorAll('[data-a=cosgo],[data-a=cosj],.coslk'))if(e.getBoundingClientRect().height<36)small++;for(let i=0;i<n;i++){S.view='cos';W.render();const e=document.querySelectorAll('[data-a=cosgo]')[i],id=e.dataset.v;e.click();if(S.view==='gram'&&!S.gfList&&W.GRAM[S.gf.g].id===id)ok++;}o.btn=ok+'/'+n;o.small=small;S.view='cos';W.render();return o;});
if(w!==360)delete o.links;console.log(w,JSON.stringify(o));await p.screenshot({path:'/tmp/cos'+w+'.png',fullPage:false});if(w===360){await p.evaluate(()=>{document.querySelector('[data-a=cosj][data-v="1"]').click();});await p.waitForTimeout(200);await p.screenshot({path:'/tmp/cosb.png'});}
await p.evaluate(()=>{__WP.S.view='home';__WP.render();});await p.screenshot({path:'/tmp/hv'+w+'.png'});}
console.log('ERR',errs);await b.close();srv.close();})();
