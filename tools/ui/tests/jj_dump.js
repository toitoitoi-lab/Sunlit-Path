// jaJoin の全部の組を書き出す（試験用のコピーに、中の変数を出す口を足して読む）
const fs=require('fs'),{chromium}=require('playwright');
const src=fs.readFileSync('/home/claude/work_yaku/index.html','utf8');
const k='window.__WP={';if(src.split(k).length!==2)throw 'WP';
const page=src.replace(k,'window.__JJ={A2:THEMES_A2,B1:THEMES_B1,B2:THEMES_B2,MYSETS:MYSETS,MYGEN:MYGEN,myThemes:myThemes,fill:fill,TRIP:TRIP,CG:COUNTRY_GOODS,EXTRAS:EXTRAS,jaJoin:jaJoin};'+k);
fs.writeFileSync('/home/claude/work_yaku/tests/_jj.html',page);
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///home/claude/work_yaku/tests/_jj.html');await p.waitForTimeout(500);
const r=await p.evaluate(()=>{const J=__JJ,S=__WP.S,rows=[],heads=[];
 const doT=(set,Tm,xsOverride)=>{heads.push([set,Tm.id,Tm.head||"",Tm.headJa||"",Tm.tail||"",Tm.tailJa||""]);
  Tm.steps.forEach((st,si)=>{(st.lv||[]).forEach((l,li)=>{let xs=st.x||[null];
   if(si===0&&Tm.trip){xs=[];J.TRIP.forEach(c=>c.spots.forEach(p=>xs.push([p.en,p.ja])));}
   if(Tm.trip&&(si===1||si===3)&&st.x){const key=si===1?"food":"gift";xs=(st._x0||st.x).slice();Object.keys(J.CG).forEach(g=>(J.CG[g][key]||[]).forEach(o=>xs.push(o)));}
   xs.forEach(x=>{const en=J.fill(l[0],x),ja=J.jaJoin(l[1],x);rows.push([set,Tm.id,st.id,li,x?x[0]:"",x?x[1]:"",l[1],en,ja,(x&&ja===l[1]&&l[1].indexOf("～")>=0)?"FALLBACK":""]);});});});};
 J.A2.forEach(t=>doT("a2",t));J.B1.forEach(t=>doT("b1",t));J.B2.forEach(t=>doT("b2",t));
 // 自分のテーマ：セットごとに全部の言葉を入れる＋セットなし（一般の言葉）
 const old=S.my;
 S.my=J.MYSETS.map((s,i)=>({id:"my"+i,name:s.n,en:s.en,words:s.w.map(w=>[w[0],w[1],w[2],1])})).concat([{id:"myg",name:"けん玉",en:"kendama",words:J.MYGEN.map(w=>[w[0],w[1],w[2],1])}]);
 J.myThemes().forEach(t=>doT("my",t));S.my=old;
 // 重なりを除く
 const seen={},u=[];rows.forEach(r=>{const k=r.slice(3,9).join("|");if(seen[k])return;seen[k]=1;u.push(r);});
 return {rows:u,heads,ex:J.EXTRAS};});
const tsv=['set\ttheme\tstep\tlv\txen\txja\tpattern\ten\tja\tnote'].concat(r.rows.map(x=>x.join('\t'))).join('\n');
fs.writeFileSync('/home/claude/work_yaku/tests/jajoin_all.tsv',tsv+'\n');
fs.writeFileSync('/home/claude/work_yaku/tests/_heads.tsv',r.heads.map(x=>x.join('\t')).join('\n')+'\n');
console.log('rows',r.rows.length,'fallback',r.rows.filter(x=>x[9]).length,'ERR',errs);await b.close();})();
