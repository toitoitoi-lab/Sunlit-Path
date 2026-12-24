// src.js → アプリの単元の形（units.js）。ついでに形を点検する
const fs=require("fs"),{U}={U:[...require("./ko2_v0.62a.src.js").U,...require("./ko2_v0.62b.src.js").U]};let err=0,n=0;const E=m=>{err++;console.log("NG",m);};
const words=s=>s.toLowerCase().replace(/[.,?!―]/g," ").split(/\s+/).filter(Boolean);
const Q=(a,tag)=>{n++;if(a.length!==4&&a.length!==5)E(tag+" len "+a.length+a[0]);if((a[0].match(/\( \)/g)||[]).length!==1)E(tag+" ( ) "+a[0]);if(a[2].length!==3||new Set(a[2]).size!==3)E(tag+" 選択肢 "+a[0]);if(!a[3])E(tag+" 説明");return [a[0],a[1],a[2],0,a[3]];};
const lab=["どれを選ぶ"];const part=(p,g)=>{const T=(g?g.id:"conj")+"/"+p.key;if(p.forms.length!==4||p.signals.length!==3||p.points.length!==3||p.base.length!==5||p.order.length!==3||p.pick.length!==4||p.chk.length!==4||p.own.length!==2)E(T+" 数");
 const td=g?g.tdis:["to"];p.order.forEach(o=>{const w=words(o[0]);if(w.includes(o[2].toLowerCase()))E(T+" 余分語が文にある "+o);td.forEach(t=>{if(w.includes(t))E(T+" tdis "+t+" / "+o[0]);});if(td.includes(o[2]))E(T+" 余分＝tdis "+o[2]);if(!p.base.some(b=>b[0]===o[0]))console.log("  order が base にない",o[0]);});
 p.own.forEach(o=>{if(o.length>4&&!o[4])o.length=4;if(g&&!g.check.test(o[3]))E(T+" own の例が通らない "+o[3]);if(!p.marks.some(m=>(" "+o[3].toLowerCase().replace(/[.,!?]/g," ")+" ").includes(" "+m+" ")))E(T+" own の例に目印がない "+o[3]);});
 return {key:p.key,name:p.name,color:p.color,mean:p.mean,svg:"",ex:p.ex,forms:p.forms,signals:p.signals,points:p.points,base:p.base,make:{order:p.order,pick:p.pick.map(a=>Q(a,T+" pick"))},chk:p.chk.map(a=>Q(a,T+" chk")),own:p.own,marks:p.marks};};
let o="",EN={},CAN={};
for(const g of U){(g.talk||[]).forEach(t=>{if(t.r.length!==3||t.q.length!==2||t.m.length!==4)E(g.id+" talk "+t.t);});if(g.sort.length!==9||g.test.length!==10||g.comps.length!==2)E(g.id+" 数");const seen={};[...g.parts.flatMap(p=>p.pick.concat(p.chk)),...g.sort,...g.comps.flatMap(c=>c.qs),...g.test].forEach(a=>{const k=a[0]+a[1];if(seen[k])E(g.id+" 同じ問い "+a[0]);seen[k]=1;});
 [0,1,2].forEach(i=>{if(g.test.filter(t=>t[4]===i).length!==3)E(g.id+" test 配分"+i);});
 const r={id:g.id,title:g.title,sub:g.sub,form:g.form,formNote:g.formNote,prev:[["前に学んだこと",g.prev[0]],["ここで増えること",g.prev[1]]],intro:g.intro,warn:[g.warn[0],"#ff6b6b",g.warn[1],g.warn[2],g.warn[3]],tdis:g.tdis,parts:g.parts.map(p=>part(p,g)),sortQ:"( ) に入るのはどれ？",sort:g.sort.map(a=>Q(a,g.id+" sort")),
  comps:g.comps.map(c=>({title:c.title,lead:c.lead,pairs:c.pairs.map((x,i)=>[x[0],i?"#ffd23f":"#9df28a",x[1],x[2],x[3]]),points:c.points,qs:c.qs.map(a=>Q(a,g.id+" comp"))})),check:"@@",talk:g.talk,test:g.test.map(a=>Q(a,g.id+" test").concat([a[4]===9?"くらべる":g.parts[a[4]].key]))};
 o+="var "+g.v+"="+JSON.stringify(r).replace('"@@"',String(g.check)).replace(/\},\{"key"/g,'},\n {"key"').replace(/"(parts|sort|comps|test|sortQ|own|base|make|chk)":/g,'\n "$1":')+";\n";
 const e=g.en,pp={};g.parts.forEach((p,i)=>pp[p.key]=e[2][i]);EN[g.id]={en:e[0],suben:e[1],sortQen:"Which one goes in ( )?",parts:pp,comps:e[3]};CAN[g.id]=g.can;}
o+="["+U.map(g=>g.v).join(",")+"].forEach(function(g){GRAM.push(g);});\n";
fs.writeFileSync("/tmp/units.js",o);fs.writeFileSync("/tmp/meta.json",JSON.stringify({EN,CAN}));console.log("問い",n,"NG",err,(o.length/1024|0)+"KB");
let long=0;(o.match(/"[A-Z][^"]{20,}[.?!]"/g)||[]).forEach(s=>s.slice(1,-1).split(/(?<=[.?!])\s+/).forEach(x=>{if(!/[ぁ-ん一-龥]/.test(x)&&words(x).length>12){long++;console.log("  長い:",x);}}));
