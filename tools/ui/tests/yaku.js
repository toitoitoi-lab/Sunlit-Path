// v0.52「訳」ボタン（和訳を出す・かくす）の試験
const {chromium}=require('playwright');
const URL='file:///home/claude/sunlit-path/index.html';
(async()=>{const b=await chromium.launch();const errs=[];const res={};const fail=[];
const ok=(name,cond,info)=>{res[name]=res[name]===false?false:!!cond;if(!cond)fail.push(name+(info?' '+JSON.stringify(info).slice(0,400):''));};
const ctx=await b.newContext({viewport:{width:1180,height:820}});
await ctx.addInitScript(()=>{const S=window.speechSynthesis;S.speak=function(u){setTimeout(()=>u.onend&&u.onend(),5);};});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.goto(URL);await p.waitForTimeout(500);
// (a) 出る画面・出ない画面
const a=await p.evaluate(()=>{const W=__WP,S=W.S,o={};
 const has=()=>!!document.querySelector('.bar [data-a=yaku]');
 S.lvset="b1";S.level=1;
 for(const v of ["home","gram","dict","rec","notes","themes","route","step"]){S.view=v;S.th=0;S.step=0;S.stage=0;try{W.render();o[v]=has();}catch(e){o[v]="ERR "+e.message;}}
 S.view="themes";W.render();const bt=document.querySelector('[data-a=lvset][data-v="b1"]');if(bt)bt.click();
 const mn=document.querySelector('[data-a=mynew]');if(mn){mn.click();}o.mymake=S.view==="mymake"?has():"no-mymake("+S.view+")";
 const y=document.querySelector('.bar [data-a=yaku]');o.label=y&&y.textContent;o.aria=y&&y.getAttribute('aria-label');o.pressed=y&&y.getAttribute('aria-pressed');o.on=y&&y.classList.contains('on');
 const kn=document.querySelector('.bar [data-a=kana]');o.afterKana=!!(kn&&y&&kn.nextElementSibling===y);
 return o;});
ok('a_shown_theme',a.themes===true&&a.route===true&&a.step===true&&a.mymake===true,a);
ok('a_hidden_other',a.home===false&&a.gram===false&&a.dict===false&&a.rec===false&&a.notes===false,a);
ok('a_label_aria',a.label==="訳"&&a.aria==="英文の和訳を出す"&&a.pressed==="true"&&a.on===true&&a.afterKana,a);
// (b)(c) テーマの全部の画面：かくす → 和訳が見えない／説明・名前・ボタンは残る、出す → 和訳が見える
const bc=await p.evaluate(()=>{const W=__WP,S=W.S,o={screens:0,shownBad:[],hiddenBad:[],keepBad:[],toggleBad:[]};
 const vis=e=>!!(e.offsetParent||e.getClientRects().length)&&getComputedStyle(e).display!=="none";
 const trVis=()=>[...document.querySelectorAll('#app .ja:not(.jl),#app .yt')].filter(e=>e.offsetParent&&e.textContent.trim());
 const keep=()=>{const q=s=>[...document.querySelectorAll('#app '+s)].filter(e=>e.offsetParent).length;return [q('.lab'),q('.role'),q('.pk .rl'),q('.dim'),q('button'),q('.jl'),q('.ttl'),q('b')].join(',');};
 const enNoJa=()=>[...document.querySelectorAll('#app .en')].filter(e=>e.offsetParent&&/[a-z]{2}/i.test(e.textContent)&&!e.closest('.bar')&&!e.closest('.hb')&&!(/^row/.test(e.parentElement.className)&&/^[A-Z][a-z]+( [A-Z][a-z]+)*$/.test(e.textContent.trim()))).filter(e=>![...e.parentElement.querySelectorAll('.ja,.yt')].some(j=>j.offsetParent&&j.textContent.trim()&&!j.contains(e))).length;
 const each=(fn)=>{for(const ls of ["a1","a2","b1","b2"])for(const lv of [0,1,2]){S.lvset=ls;S.level=lv;S.view="themes";W.render();const bt=document.querySelector('[data-a=lvset][data-v="'+ls+'"]');if(bt)bt.click();
  fn('themes'+ls+lv);const nT=document.querySelectorAll('[data-a=theme]').length;
  for(let t=0;t<nT;t++){S.th=t;S.view="route";W.render();fn('route'+ls+lv+':'+t);S.view="step";
   for(let st=0;st<6;st++){S.step=st;const Tm=W.T();if(st<4&&Tm.steps[st])S.sel[Tm.steps[st].id]={lv:0,x:Tm.steps[st].x?0:null};if(st===4){S.srange=10;S.spick=[0,1,2,3,4,5,6,7,8,9];}
    for(let sg=0;sg<4;sg++){S.stage=sg;S.conv=null;S.saved=null;S.scOpen=true;S.inp={ctx:sg===3?"ans":sg===2?"conv":"make",method:"",text:"",caps:false};
     W.render();fn(ls+lv+':'+t+'/'+st+'/'+sg);if(st>=4)break;}}
   S.srange=4;S.spick=[0,1,2,3];}}};
 // 1回目：出す（初めの状態）で、数を覚える
 const base={};S.yaku=true;
 each(k=>{o.screens++;base[k]={keep:keep(),tr:trVis().length};if(document.documentElement.classList.contains('ya0'))o.shownBad.push(k+' ya0');});
 // かくす（ボタンを押す）
 S.view="themes";W.render();document.querySelector('.bar [data-a=yaku]').click();o.afterClick=S.yaku;o.pressedOff=document.querySelector('.bar [data-a=yaku]').getAttribute('aria-pressed');
 each(k=>{const t=trVis();if(!document.documentElement.classList.contains('ya0'))o.hiddenBad.push(k+' no ya0');if(t.length&&o.hiddenBad.length<8)o.hiddenBad.push(k+' '+t[0].textContent.slice(0,30));
  const kp=keep();if(kp!==base[k].keep&&o.keepBad.length<8)o.keepBad.push(k+' '+base[k].keep+' → '+kp);
  if(base[k].tr===0&&/\/[0-3]$/.test(k)&&o.toggleBad.length<8)o.toggleBad.push(k+' no ja when shown');});
 // もう一度押す → 出る
 S.view="themes";W.render();document.querySelector('.bar [data-a=yaku]').click();o.afterClick2=S.yaku;
 let back=0,missing=[];each(k=>{const n=trVis().length;if(n!==base[k].tr)back++;const m=enNoJa();if(m&&missing.length<5&&!/^themes/.test(k))missing.push(k+' '+m);});o.backDiff=back;o.enNoJa=missing;
 // 説明の文の見本：かくしても、手順3の文や「型」の説明が見える
 S.lvset="a2";S.level=1;S.view="themes";W.render();S.th=0;S.view="step";S.step=0;S.stage=1;S.yaku=false;W.render();
 o.sampleKeep={dim:[...document.querySelectorAll('#app .dim')].filter(e=>e.offsetParent).length,lab:[...document.querySelectorAll('#app .lab')].filter(e=>e.offsetParent).map(e=>e.textContent).slice(0,6),jl:[...document.querySelectorAll('#app .jl')].filter(e=>e.offsetParent).map(e=>e.textContent.slice(0,12)).slice(0,4)};
 S.step=4;S.stage=0;S.srange=10;S.spick=[0,1,2,3,4,5,6,7,8,9];W.render();o.rolesVisible=[...document.querySelectorAll('#app .pk .rl,#app .role')].filter(e=>e.offsetParent).length;o.pkJaHidden=[...document.querySelectorAll('#app .pk .ja')].every(e=>!e.offsetParent);
 S.srange=4;S.spick=[0,1,2,3];S.yaku=true;W.render();
 return o;});
ok('b_hidden_all',bc.hiddenBad.length===0&&bc.afterClick===false&&bc.pressedOff==="false",bc.hiddenBad);
ok('b_shown_again',bc.afterClick2===true&&bc.backDiff===0&&bc.shownBad.length===0,{back:bc.backDiff,shownBad:bc.shownBad});
ok('b_every_en_has_ja',bc.enNoJa.length===0,bc.enNoJa);
ok('c_labels_kept',bc.keepBad.length===0&&bc.rolesVisible>=10&&bc.pkJaHidden&&bc.sampleKeep.dim>0&&bc.sampleKeep.jl.length>0,{keep:bc.keepBad,roles:bc.rolesVisible,sample:bc.sampleKeep});
console.log('screens',bc.screens,'sample',JSON.stringify(bc.sampleKeep));
// (d) 保存と読みこみ直し
await p.evaluate(()=>{const W=__WP,S=W.S;S.lvset="a2";S.level=1;S.view="themes";S.th=0;W.render();S.view="step";S.step=0;S.stage=0;W.render();if(S.yaku)document.querySelector('.bar [data-a=yaku]').click();});
const st1=await p.evaluate(()=>JSON.parse(localStorage.getItem("sunlit_path_05")).yaku);
await p.reload();await p.waitForTimeout(500);
const d=await p.evaluate(()=>{const W=__WP,S=W.S;S.view="themes";W.render();S.th=0;S.view="step";S.step=0;S.stage=0;W.render();
 return {yaku:S.yaku,ya0:document.documentElement.classList.contains('ya0'),pressed:document.querySelector('.bar [data-a=yaku]').getAttribute('aria-pressed'),
  trVis:[...document.querySelectorAll('#app .ja:not(.jl),#app .yt')].filter(e=>e.offsetParent).length};});
ok('d_saved_reload',st1===false&&d.yaku===false&&d.ya0&&d.pressed==="false"&&d.trVis===0,{st1,d});
// 古い保存（yaku がない・jaOn がある）は出す
await p.evaluate(()=>{const o=JSON.parse(localStorage.getItem("sunlit_path_05"));delete o.yaku;o.jaOn=false;localStorage.setItem("sunlit_path_05",JSON.stringify(o));});
await p.reload();await p.waitForTimeout(500);
const d2=await p.evaluate(()=>__WP.S.yaku);ok('d_old_save_default_true',d2===true,{d2});
// (e) 実践のレベルでも、初めは和訳が出る（新しい保存）
await p.evaluate(()=>localStorage.clear());await p.reload();await p.waitForTimeout(500);
const e=await p.evaluate(()=>{const W=__WP,S=W.S,o={};S.lvset="a2";S.level=2;S.view="themes";W.render();S.th=0;S.view="step";S.step=0;
 const r={};for(let sg=0;sg<4;sg++){S.stage=sg;S.conv=null;S.inp={ctx:sg===3?"ans":sg===2?"conv":"make",method:"",text:"",caps:false};W.render();r[sg]=[...document.querySelectorAll('#app .ja:not(.jl)')].filter(x=>x.offsetParent&&x.textContent.trim()).length;}
 o.counts=r;o.yaku=S.yaku;o.noOldBtn=!document.querySelector('[data-a=jaon]');S.step=5;W.render();o.readJa=[...document.querySelectorAll('.rds .ja')].filter(x=>x.offsetParent).length;o.noRja=!document.querySelector('[data-a=rja]');return o;});
ok('e_pro_shows_ja',e.yaku===true&&e.counts[0]>0&&e.counts[1]>0&&e.counts[2]>0&&e.counts[3]>=0&&e.noOldBtn&&e.readJa>0&&e.noRja,e);
// (f) 6つの画面の大きさ：上の帯がはみ出さない・「訳」「カナ」が切れない（文字 小・中・大、日本語・英語）
const sizes=[[390,844],[360,740],[844,390],[820,1180],[1180,820],[1366,768]];const fr=[];
for(const [w,h] of sizes){const c=await b.newContext({viewport:{width:w,height:h}});const q=await c.newPage();q.on('pageerror',x=>errs.push(w+'x'+h+' '+x.message));
 await q.goto(URL);await q.waitForTimeout(400);
 const r=await q.evaluate(()=>{const W=__WP,S=W.S,out=[];
  for(const ui of ["ja","ruby","en"])for(const sc of [0,1,2])for(const v of ["themes","route","step"]){S.ui=ui;S.scale=sc;S.lvset="a2";S.level=1;S.th=0;S.step=0;S.stage=1;S.view=v;W.render();
   const bar=document.querySelector('.bar'),y=bar.querySelector('[data-a=yaku]'),k=bar.querySelector('[data-a=kana]');
   const bad=[];if(document.documentElement.scrollWidth>innerWidth+1)bad.push('page');if(bar.scrollWidth>bar.clientWidth+1)bad.push('bar');
   [y,k].forEach((e,i)=>{if(!e){bad.push((i?'kana':'yaku')+' none');return;}const rc=e.getBoundingClientRect();if(e.scrollWidth>e.clientWidth)bad.push((i?'kana':'yaku')+' clip '+e.scrollWidth+'>'+e.clientWidth);if(rc.right>innerWidth+0.5||rc.left<0)bad.push((i?'kana':'yaku')+' out');});
   const barH=bar.getBoundingClientRect().height;
   out.push({k:ui+sc+v,bad,barH:Math.round(barH)});}
  S.ui="ja";S.scale=0;W.render();return out;});
 const b2=r.filter(x=>x.bad.length);fr.push(w+'x'+h+' bad='+b2.length+' barH(ja,小,step)='+r.find(x=>x.k==='ja0step').barH+(b2.length?' '+JSON.stringify(b2.slice(0,3)):''));
 if(b2.length)ok('f_bar_'+w+'x'+h,false,b2.slice(0,3));else ok('f_bar_'+w+'x'+h,true);
 await c.close();}
console.log(fr.join('\n'));
// (g) 英語表示でもこわれない
const g=await p.evaluate(()=>{const W=__WP,S=W.S,o={err:[]};S.ui="en";
 for(const ls of ["a2","b2"])for(const lv of [0,2]){S.lvset=ls;S.level=lv;S.view="themes";W.render();S.th=0;S.view="step";
  for(let st=0;st<6;st++){S.step=st;for(let sg=0;sg<4;sg++){S.stage=sg;S.conv=null;S.inp={ctx:sg===3?"ans":sg===2?"conv":"make",method:"",text:"",caps:false};try{W.render();}catch(e){o.err.push(e.message);}if(st>=4)break;}}}
 S.step=0;S.stage=1;W.render();const y=document.querySelector('.bar [data-a=yaku]');o.label=y&&y.textContent;y.click();o.hid=document.documentElement.classList.contains('ya0');document.querySelector('.bar [data-a=yaku]').click();o.back=!document.documentElement.classList.contains('ya0');S.ui="ja";W.render();return o;});
ok('g_english_ui',g.err.length===0&&g.label==="訳"&&g.hid&&g.back,g);
// コントラスト（「訳」ボタンの on/off と、和訳の字）：全部の色で 4.5 以上
const ct=await p.evaluate(()=>{const W=__WP,S=W.S,out=[];
 const rgb=s=>{const m=s.match(/[\d.]+/g).map(Number);return m;};const L=c=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4);};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2]);};
 const bgOf=e=>{while(e){const c=getComputedStyle(e).backgroundColor;const m=rgb(c);if(m.length<4||m[3]>0.9)return m;e=e.parentElement;}return [255,255,255];};
 const cr=(e)=>{const f=rgb(getComputedStyle(e).color),bg=bgOf(e);const a=L(f),bb=L(bg);return (Math.max(a,bb)+.05)/(Math.min(a,bb)+.05);};
 for(const th of W.PAL_ORDER){S.theme=th;S.lvset="a2";S.level=1;S.view="themes";W.render();S.th=0;S.view="step";S.step=0;S.stage=1;S.yaku=true;W.render();
  const y=document.querySelector('.bar [data-a=yaku]');const on=cr(y);const jas=[...document.querySelectorAll('#app .ja')].filter(e=>e.offsetParent).map(cr);S.yaku=false;W.render();const off=cr(document.querySelector('.bar [data-a=yaku]'));S.yaku=true;
  out.push({th,on:+on.toFixed(2),off:+off.toFixed(2),jaMin:+Math.min(...jas).toFixed(2)});}
 S.theme="night";W.render();return out;});
console.log('contrast',JSON.stringify(ct));
ok('contrast',ct.every(x=>x.on>=4.5&&x.off>=4.5&&x.jaMin>=4.5),ct.filter(x=>!(x.on>=4.5&&x.off>=4.5&&x.jaMin>=4.5)));
console.log(JSON.stringify(res));console.log('FAIL',fail);console.log('ERR',errs.slice(0,5));await b.close();})();
