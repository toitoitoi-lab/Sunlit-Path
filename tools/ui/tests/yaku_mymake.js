const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];
for(const [w,h] of [[390,844],[1180,820]]){const p=await (await b.newContext({viewport:{width:w,height:h}})).newPage();p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/claude/sunlit-path/index.html');await p.waitForTimeout(400);
const r=await p.evaluate(()=>{const W=__WP,S=W.S;S.mk={id:"",name:"",en:"",set:-1,words:[],q:"",res:null,addN:5,num:"",msg:"",spec:null,del:false};S.view="mymake";S.yaku=true;W.render();const sb=document.querySelector("[data-a=mkset]");if(sb)sb.click();
 const vis=()=>[...document.querySelectorAll('#app .yt, #app .ja:not(.jl)')].filter(e=>e.offsetParent).length;
 const btn=document.querySelector('[data-a=yaku]');const a={btn:!!btn,jaOn:vis(),en:[...document.querySelectorAll('#app .en')].filter(e=>e.offsetParent).length};
 if(btn)btn.click();a.jaOff=vis();a.sample=[...document.querySelectorAll('#app .ja')].slice(0,6).map(e=>e.textContent.slice(0,12)+(e.offsetParent?'':'(hid)')).join(' | ');return a;});
console.log(w,JSON.stringify(r));await p.screenshot({path:'mm_'+w+'.png'});}
console.log('ERR',JSON.stringify(er));await b.close();})();
