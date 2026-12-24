/* 別葉を作る：場面（言い方3つ×言葉）と冒険（自分が言う文）の英文を実際に読み、どこに入っているかを数えて index.html の BETSU に書きこむ。
   使い方：node tools/betsu/build_betsu.js（--check なら、書きこまずに合っているかだけ見る） */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..'),B=require('./betsu_v0.65.src.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.goto('file://'+R+'/quest.html');await p.waitForTimeout(400);
const Q=await p.evaluate(()=>{const o=[];for(const e in EPD)for(const l of ['d','a2']){const s=EPD[e][l].scenes||EPD[e][l];for(const k in s)if(s[k]&&s[k].key)o.push([+e,s[k].key.en]);}return o;});
await p.goto('file://'+R+'/index.html');await p.waitForTimeout(400);
const T=await p.evaluate(()=>{const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);return __WP.allThemes().map(t=>[t.id,t.steps.flatMap(s=>[s.ka[0]].concat((s.lv||[]).flatMap(l=>(s.x||[['','']]).map(x=>{const y=x[2]||x[0];return l[0].replace('{x}',x[0]).replace('{X}',cap(x[0])).replace('{y}',y).replace('{Y}',cap(y));}))))]);});
const sen=t=>String(t).split(/(?<=[.?!])\s+/),hit=(r,t)=>sen(t).some(s=>r.test(s));let n=0;
const out=B.map(g=>({g:g.g,t:g.t,en:g.en,r:g.r.map(r=>{n++;const th=r[4]?T.filter(t=>t[1].some(s=>hit(r[4],s))).map(t=>t[0]):[],q=r[4]?[...new Set(Q.filter(x=>hit(r[4],x[1])).map(x=>x[0]))]:[];if(process.argv[2]==='-v')console.log(g.g,r[0],'|',th.join(),'|',q.join(),'|',(r[4]?T.flatMap(t=>t[1]).find(s=>hit(r[4],s)):'')||'','|',(r[4]?(Q.find(x=>hit(r[4],x[1]))||[])[1]:'')||'');return [r[0],r[1],r[2],r[3],th,q,r[5]||'',r[6]||0];})}));
const line='var BETSU='+JSON.stringify(out)+';',f=R+'/index.html';let s=fs.readFileSync(f,'utf8');
if(process.argv[2]==='--check')console.log('別葉',n+'行',s.includes(line)?'合っている':'古い（build_betsu.js をもう一度）');
else if(process.argv[2]!=='-v'){s=/^var BETSU=.*$/m.test(s)?s.replace(/^var BETSU=.*$/m,()=>line):s;fs.writeFileSync(f,s);fs.writeFileSync('/tmp/betsu_line.txt',line);console.log(n,'行');}
await b.close();})();
