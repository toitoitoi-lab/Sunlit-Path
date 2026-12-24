const fs=require('fs');const o={};let id,t,err=0;const E=m=>{err++;console.log('NG',id,m)};const intents=new Set();
for(const l of fs.readFileSync(__dirname+'/'+(process.argv[2]||'talk_v0.59.txt'),'utf8').split('\n')){if(!l||l[0]==='#')continue;if(l[0]==='@'){id=l.slice(1);o[id]=[];continue;}
 const k=l[0],a=l.slice(2).split('|');
 if(k==='T'){t={ic:a[0],t:a[1],k:null,r:[],m:null,q:[]};o[id].push(t);}
 else if(k==='K'){if(a.length!==2)E(l);t.k=a;}else if(k==='R'){if(a.length!==5)E(l);intents.add(a[0]);t.r.push(a);}
 else if(k==='M'){if(a.length!==4)E(l);t.m=[a[0],a[1].split(';'),a[2],a[3]];}else if(k==='Q'){if(a.length!==4)E(l);t.q.push(a);}else E(l);}
for(id in o){if(o[id].length!==2)E('数');o[id].forEach(t=>{if(t.r.length!==3||t.q.length!==2||!t.m||!t.k)E(t.t);});}
fs.writeFileSync(__dirname+'/talk.js','var TALK_J='+JSON.stringify(o).replace(/\],"(\w+)":\[\{"ic"/g,'],\n"$1":[{"ic"')+';\n');console.log(Object.keys(o).length,'NG',err,[...intents].join(' '));
Object.values(o).flat().forEach(t=>[t.k[0],t.m[2],...t.r.flatMap(r=>[r[1],r[3]]),...t.q.flatMap(q=>[q[0],q[2]])].forEach(x=>x.split(/(?<=[.?!])\s+/).forEach(y=>{if(y.split(' ').length>12)console.log('長い',y)})));
