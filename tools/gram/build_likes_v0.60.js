// likes.txt・likes_talk.txt → アプリに入れるデータ（likes.js）と、点検用の全文（all.txt）
const fs=require('fs'),D=__dirname+'/';let err=0;const E=m=>{err++;console.log('NG',m)};
const NEED='n do does did done ing ing1 te st ba its v vd vp good star place a b hard ai'.split(' ');
const LK=[];let c;for(const l of fs.readFileSync(D+'likes_v0.60.txt','utf8').split('\n')){if(!l||l[0]==='#')continue;if(l[0]==='@'){const m=l.match(/^@(\w+) (\S+) (.*)\|(.*)$/);c={id:m[1],ic:m[2],ja:m[3],en:m[4],e:{},j:{}};LK.push(c);continue;}
 const i=l.indexOf(' '),k=l.slice(0,i),v=l.slice(i+1).split('|');if(!NEED.includes(k)||v.length!==2)E(l);if(v[0])c.e[k]=v[0];if(v[1])c.j[k]=v[1];}
const TK={};let u;for(const l of fs.readFileSync(D+'likes_talk_v0.60.txt','utf8').split('\n')){if(!l||l[0]==='#')continue;if(l[0]==='@'){u=l.slice(1);TK[u]={k:null,r:[],m:null,q:[]};continue;}const a=l.slice(2).split('|'),t=TK[u],n={K:2,R:5,M:4,Q:4}[l[0]];if(a.length!==n)E(u+l);if(l[0]==='K')t.k=a;else if(l[0]==='R')t.r.push(a);else if(l[0]==='M')t.m=[a[0],a[1].split(';'),a[2],a[3]];else t.q.push(a);}
for(const k in TK)if(TK[k].r.length!==3||TK[k].q.length!==2||!TK[k].m)E(k+' 数');
const fe=(s,x)=>s.replace(/\{(\w+)\}/g,(m,k)=>{const lo=k.toLowerCase(),v=x.e[lo];if(!v){E(x.id+' en '+k+' '+s);return m;}return k!==lo?v[0].toUpperCase()+v.slice(1):v;}),fj=(s,x)=>s.replace(/\{(\w+)\}/g,(m,k)=>x.j[k]||(E(x.id+' ja '+k+' '+s),m));
let out='',ins=new Set();for(const x of LK){out+='\n##### '+x.id+' '+x.ja+'\n';for(const u in TK){const t=TK[u];out+='@'+u+'\nK '+fe(t.k[0],x)+' | '+fj(t.k[1],x)+'\n';t.r.forEach(r=>{ins.add(r[0]);out+='R '+[r[0],fe(r[1],x),fj(r[2],x),fe(r[3],x),fj(r[4],x)].join(' | ')+'\n';});out+='M '+fe(t.m[2],x)+' | '+fj(t.m[3],x)+'\n';t.q.forEach(q=>out+='Q '+[fe(q[0],x),fj(q[1],x),fe(q[2],x),fj(q[3],x)].join(' | ')+'\n');}}
fs.writeFileSync('/tmp/likes_all.txt',out);fs.writeFileSync('/tmp/likes.js','var LIKES='+JSON.stringify(LK).replace(/\},\{"id"/g,'},\n{"id"')+';\nvar LK_T='+JSON.stringify(TK).replace(/\},"(\w+)":\{"k"/g,'},\n"$1":{"k"')+';\n');
console.log(LK.length,'種',Object.keys(TK).length,'文法 NG',err,Math.round(fs.statSync('/tmp/likes.js').size/1024)+'KB');console.log([...ins].join(' '));
