const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:844}});const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('file:///home/claude/sunlit-path/sounds.html');await p.waitForTimeout(300);
const r=await p.evaluate(()=>{const X=__SS,bad=[];
 for(const id of X.ORDER){const L=X.learned(id);
  for(const [nm,D] of [["READ",X.READ],["WRITE",X.WRITE]])for(const it of D[id]){
   if(it[1].map(X.lab).join("")!==it[0])bad.push(nm+" "+id+" "+it[0]+": 分け方が単語と合わない");
   it[1].forEach(c=>{if(L.indexOf(X.sndOf(c))<0)bad.push(nm+" "+id+" "+it[0]+": まだ習っていない音 "+c);});
   if(!it[1].some(c=>c===id||(id==="c k"&&X.sndOf(c)===id)))bad.push(nm+" "+id+" "+it[0]+": 今の音が入っていない");
   if(!it[2])bad.push(nm+" "+id+" "+it[0]+": 意味がない");
   // v0.4 ck は単語の終わりだけ。c は a の前、k は i・e の前
   it[1].forEach((c,k)=>{const nx=it[1][k+1];if(c==="ck"&&nx)bad.push(nm+" "+id+" "+it[0]+": ck が終わりにない");if(c==="c"&&(nx==="i"||nx==="e"))bad.push(nm+" "+id+" "+it[0]+": c のあとが i・e");if(c==="k"&&nx&&nx!=="ee"&&nx!=="i"&&nx!=="e")bad.push(nm+" "+id+" "+it[0]+": k のあとが i・e でない");});}
  // 書く単語は、読む単語の中にある
  X.WRITE[id].forEach(it=>{if(!X.READ[id].some(r=>r[0]===it[0]))bad.push("WRITE "+id+" "+it[0]+": 読む単語にない");});
  const ls=X.LISTEN[id];ls.forEach(x=>{const k=id==='c k'?'k':id,at=x[3].map((c,i)=>c===k?i:-1).filter(i=>i>=0),n=x[3].length;const want=x[2]===0?[]:x[2]===1?[0]:x[2]===3?[n-1]:null;if(want?JSON.stringify(at)!==JSON.stringify(want):!(at.length===1&&at[0]>0&&at[0]<n-1))bad.push('LISTEN '+id+' '+x[0]+' 場所と分け方が合わない');x[3].forEach(c=>{if(!X.PH[c])bad.push('LISTEN '+id+' '+x[0]+' 音がない '+c);});});if(ls.length!==5)bad.push("LISTEN "+id+" 5問でない");if(ls.filter(x=>x[2]>0).length!==3)bad.push("LISTEN "+id+" ある3・ない2でない");
  if(!ls.some(x=>x[2]===0)||(!ls.some(x=>x[2]===1)&&["ng","oo","ooL","oa","or","ie","ai","x","er","ue"].indexOf(id)<0))bad.push("LISTEN "+id+" ある・ないがそろっていない");
  X.letters(id).forEach(c=>{if(!X.strokePts(c).length)bad.push("STROKES "+c+" なし");});
 }
 // なぞりの点検：手本どおり → 合格／でたらめ → 不合格／半分だけ → 不合格
 const tr={};
 for(const id of [].concat(...X.ORDER.map(X.letters))){const sp=X.strokePts(id),geo={k:3,ox:20};
  const good=sp.map(pp=>pp.map(q=>[q[0]*3+20+(Math.random()-.5)*6,q[1]*3+(Math.random()-.5)*6]));
  const half=[sp[0].slice(0,Math.floor(sp[0].length/2)).map(q=>[q[0]*3+20,q[1]*3])];
  const scr=[[...Array(60)].map((_,i)=>[20+i*4,20+((i*37)%400)])];
  const g=X.traceScore(id,good,geo),h=X.traceScore(id,half,geo),s=X.traceScore(id,scr,geo);
  tr[id]=[g.cover>=0.8&&g.near>=0.75, !(h.cover>=0.8&&h.near>=0.75), !(s.cover>=0.8&&s.near>=0.75)];}
 return {bad,tr,counts:X.ORDER.map(id=>id+": 読"+X.READ[id].length+" 書"+X.WRITE[id].length+" 聞"+X.LISTEN[id].length)};});
console.log(JSON.stringify(r));
// 音：機械の音が、エラーなく鳴らせるか
const a=await p.evaluate(async()=>{const out={};for(const id of __SS.ORDER){try{out[id]=playPh(id,true)>0;}catch(e){out[id]="ERR "+e.message;}}try{playSeq(["s","a","t"],true);out.seq=true;}catch(e){out.seq="ERR "+e.message;}return out;});
console.log('audio',JSON.stringify(a),'ERR',JSON.stringify(er));await b.close();})();
