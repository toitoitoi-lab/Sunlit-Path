// v0.52：S.yaku=true で、全部のテーマ・レベル（実践の level 2 もふくむ）を見て、和訳のない英文を集める
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:1180,height:820}})).newPage();
await p.addInitScript(()=>{const S=window.speechSynthesis;S.speak=function(u){setTimeout(()=>u.onend&&u.onend(),5);};});
await p.goto('file:///home/claude/sunlit-path/index.html');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const W=__WP,S=W.S,miss={};let screens=0;
 const scan=(tag)=>{screens++;
  [...document.querySelectorAll('#app .en')].filter(e=>e.offsetParent&&/[a-z]{2}/i.test(e.textContent)&&!e.closest('.bar')).forEach(e=>{const box=e.parentElement;const ja=[...box.querySelectorAll('.ja,.yt')].some(j=>j.offsetParent&&j.textContent.trim()&&!j.contains(e));
   if(!ja){const c=(box.className||box.tagName).split(' ')[0];const k=c+' | '+tag;miss[k]=miss[k]||new Set();if(miss[k].size<6)miss[k].add(e.textContent.trim().slice(0,60));}});};
 S.yaku=true;
 for(const ls of ["a1","a2","b1","b2"])for(const lv of [0,1,2]){S.lvset=ls;S.level=lv;S.view="themes";W.render();const bt=document.querySelector('[data-a=lvset][data-v="'+ls+'"]');if(bt)bt.click();
  scan('themes');
  const nT=document.querySelectorAll('[data-a=theme]').length;
  for(let t=0;t<nT;t++){S.th=t;S.view="route";try{W.render();scan('route');}catch(e){}
   S.view="step";
   for(const pick of [false,true]){
   for(let st=0;st<6;st++){S.step=st;
    const Tm=W.T?W.T():null;
    if(st<4&&Tm&&Tm.steps[st]){const id=Tm.steps[st].id;if(pick)S.sel[id]={lv:0,x:Tm.steps[st].x?0:null};else delete S.sel[id];}
    if(st===4){S.srange=10;S.spick=[0,1,2,3,4,5,6,7,8,9];}
    for(let sg=0;sg<4;sg++){S.stage=sg;S.conv=null;S.saved=null;S.moreT=pick;S.scOpen=true;S.inp={ctx:sg===3?"ans":sg===2?"conv":"make",method:pick&&sg===3?"keep":"",text:"",caps:false};
     if(pick&&sg===3&&Tm&&Tm.steps[st])S.inp.text=W.built?W.built(Tm.steps[st]):"";
     try{W.render();}catch(e){continue;}
     scan('step'+st+'/'+sg+(pick?' pick':''));
     if(st>=4)break;}}}
   S.srange=4;S.spick=[0,1,2,3];}}
 const o={};for(const k in miss)o[k]=[...miss[k]];return {screens,o};});
console.log('screens',r.screens);
// 固有名詞（row：地名など）と、テーマの英語の題名（hb：日本語の題名がとなりにある）は、和訳がなくてよい
const OKC=/^(row|hb) /;let left=0;
for(const k of Object.keys(r.o).sort()){const ok=OKC.test(k);if(!ok)left++;console.log(ok?'  (固有名詞・題名)':'NG',k,'::',r.o[k].join(' / '));}
console.log('LEFT',left);await b.close();})();
