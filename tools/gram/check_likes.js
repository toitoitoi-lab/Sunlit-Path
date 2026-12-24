// 好きなもの：全部の趣味×全部の文法×全部の分かれ道。node likes_test.js
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const er=[];let n=0;const over=[],says=new Set(),fonts=new Set(),blank=new Set();
for(const vp of [[360,780],[390,844],[1180,820],[844,390]])for(const ui of ["ja","en"]){const p=await (await b.newContext({viewport:{width:vp[0],height:vp[1]}})).newPage();p.on('pageerror',e=>er.push(e.message));await p.addInitScript(()=>{window.__NORV=1});await p.goto('file://'+require('path').resolve(__dirname,'../../index.html')+'');await p.waitForTimeout(300);
await p.evaluate(ui=>{__WP.S.ui=ui;__WP.render();},ui);await p.click('[data-a=go][data-v=likes]');if(vp[0]!==844)await p.screenshot({path:`/tmp/lk_${vp[0]}_${ui}0.png`});
await p.fill('#lkja','折り紙');await p.fill('#lken','おり');await p.click('[data-a=lkadd]');if(!await p.$('[role=alert]'))er.push('alert なし');await p.fill('#lken','origami');await p.click('[data-a=lkadd]');
for(const c of await p.$$eval('.lkc:not(.on)',e=>e.map(x=>x.dataset.v)))await p.click(`.lkc[data-v=${c}]`);
if(vp[0]!==844)await p.screenshot({path:`/tmp/lk_${vp[0]}_${ui}1.png`,fullPage:vp[0]===390});
await p.click('[data-a=lkgo][data-v=draw]');if(vp[0]!==844)await p.screenshot({path:`/tmp/lk_${vp[0]}_${ui}2.png`});
const r=await p.evaluate(()=>{const S=__WP.S,o=[],sy=[],f=[],bl=[];let n=0;const ck=t=>{n++;__WP.render();if(document.documentElement.scrollWidth>innerWidth+2)o.push(t);document.querySelectorAll('[data-a=say]').forEach(e=>{sy.push(e.dataset.t);});document.querySelectorAll('.gtks .en,.gtkt .b').forEach(e=>{const x=getComputedStyle(e).fontFamily;if(!/^"?Andika/.test(x))f.push(x);if(e.scrollWidth>e.clientWidth+2)o.push('box '+t+e.textContent);if(/undefined|\{|\}|  /.test(e.textContent))bl.push(e.textContent);});};
S.view='likes';ck('likes');
__WP.GRAM.forEach((g,i)=>{S.gf.g=i;S.gf.step=g.parts.length+1;S.view='gram';for(let c=0;c<15+g.talk.length;c++)for(const [s,r,q] of [[0,-1,-1],[1,0,-1],[1,1,-1],[1,2,-1],[2,0,-1],[3,1,0],[3,2,1]]){S.gf.tk={c,s,r,q};ck(g.id+c);}});return {n,o,sy:[...new Set(sy)],f:[...new Set(f)],bl};});
n+=r.n;over.push(...r.o.map(x=>vp+ui+x));r.sy.forEach(x=>says.add(x));r.f.forEach(x=>fonts.add(x));r.bl.forEach(x=>blank.add(x));
// 押して通す
await p.evaluate(()=>{__WP.S.view='likes';__WP.render();});for(const k of ['fish','my']){await p.evaluate(()=>{__WP.S.view='likes';__WP.render();});await p.click(`.row [data-a=lkgo][data-v=${k}]`);for(let i=0;i<42;i++){await p.click('[data-a=gtkr][data-v="'+i%3+'"]');await p.click('[data-a=gtkm]');await p.click('[data-a=gtkq][data-v="'+i%2+'"]');if(i<41)await p.click(`.gtks [data-a=lkgo][data-v=${k}]`);}}
const d=await p.evaluate(()=>[Object.keys(__WP.S.lkd.fish).length,Object.keys(__WP.S.lkd.my).length,JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k=>localStorage[k].includes('lkd')))).lkx.en]);if(d.join()!=='42,42,origami')er.push('記録 '+d);
await p.click('[data-a=lkopen]');await p.click('[data-a=lkback]');if(!await p.$('.gtkt'))er.push('もどれない');await p.close();}
console.log('画面',n,'はみ出し',over.length,over.slice(0,8),'エラー',[...new Set(er)],'声の文',says.size,'変な文',[...says].filter(x=>/[^\x20-\x7E]/.test(x)&&!/～/.test(x)).slice(0,9),'書体',[...fonts],'空き',[...blank].slice(0,9));await b.close();})();
