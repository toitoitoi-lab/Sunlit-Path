// UJIpenchars の本物の1字ずつを、すき間・上下のずれを付けて文にならべ、読めるかを見る
const fs=require('fs');const HW=require('vm').runInThisContext(fs.readFileSync('/home/claude/hwx/hw_built.js','utf8')+';HW');const D=JSON.parse(fs.readFileSync('/home/claude/hwx/uji.json'));
const by={};D.forEach(([w,l,s])=>{((by[w]=by[w]||{})[l]=by[w][l]||[]).push(s);});
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
const QS=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');const EX={};[...QS.matchAll(/en:"([^"]+)"[^\n]*?tiles:(\[[^\]]*\]),ex:(\[[^\]]*\])/g)].forEach(m=>EX[m[1]]=JSON.parse(m[2]).concat(JSON.parse(m[3])));
const SENT=[...new Set([...fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8').matchAll(/en:"([^"]+)"[^\n]*?tiles:/g)].map(m=>m[1]))];
const X=JSON.parse(fs.existsSync('/home/claude/hwx/words.json')?fs.readFileSync('/home/claude/hwx/words.json'):'[]');
const NAMES=/^(I|I'.+|Kai.*|Milo|Japan|Sunday)$/;const WORDS=[...new Set(SENT.join(' ').replace(/[.,?!]/g,'').split(' ').map(w=>NAMES.test(w)?w:w.toLowerCase()).concat(X.filter(w=>!/^i('|$)/.test(w))))];const T=HW.trie(WORDS);
const TBC={};let AL;const TB=s=>process.env.PATHLEX?(AL=AL||HW.trie(JSON.parse(fs.readFileSync('/home/claude/hwx/kana.json')),[],WORDS)):(TBC[s]=TBC[s]||HW.trie(WORDS,EX[s]||[]));
function compose(txt,w,o){const out=[],base=by[w],sc=.12;let x=0,y=0;
 const a=[];'acemnorsuvxz'.split('').forEach(c=>(base[c]||[]).forEach(s=>{const ys=s.flat().map(p=>p[1]);a.push(Math.max(...ys)-Math.min(...ys));}));a.sort((p,q)=>p-q);const H=a[a.length>>1]*sc;
 txt.split(' ').forEach((wd,wi)=>{if(o.wrap&&wi&&wi%3===0){x=0;y+=H*4;}
  for(const ch of wd){if(ch==='.'){out.push({p:[[x+H*.2,y]]});x+=H*.5;continue;}if(ch===','){out.push({p:[[x+H*.2,y-H*.1],[x+H*.2,y+H*.2],[x+H*.05,y+H*.35]]});x+=H*.5;continue;}
   if(ch==="'"){out.push({p:[[x+H*.1,y-H*1.9],[x+H*.02,y-H*1.45]]});x+=H*.25;continue;}
   if(ch==='?'){out.push({p:[[0,-1.6],[.2,-1.95],[.6,-2],[.85,-1.7],[.7,-1.3],[.4,-1],[.4,-.55]].map(q=>[x+q[0]*H,y+q[1]*H])});out.push({p:[[x+.4*H,y-.02*H]]});x+=H;continue;}
   const l=base[ch],s=l[Math.floor(rnd()*l.length)],b=s.flat(),x0=Math.min(...b.map(p=>p[0])),x1=Math.max(...b.map(p=>p[0])),y1=Math.max(...b.map(p=>p[1])),y0=Math.min(...b.map(p=>p[1]));
   const desc=/[gpqy]/.test(ch)?(y1-y0)*sc*.42:ch==='j'?(y1-y0)*sc*.3:0,dy=(rnd()-.5)*H*o.j;
   s.forEach(q=>out.push({p:q.map(p=>[Math.round((x+(p[0]-x0)*sc)*10)/10,Math.round((y+desc+dy+(p[1]-y1)*sc)*10)/10])}));x+=(x1-x0)*sc+H*(o.gap+rnd()*o.gapj);}
  x+=H*(o.word+rnd()*.5);});return out;}
const nrm=t=>t.toLowerCase().replace(/[.,?!]/g,'').replace(/\s+/g,' ').trim();
const WS=(process.argv[2]||'w01,w02,w03,w04,w05').split(','),opt=JSON.parse(process.argv[3]||'{}');Object.assign(HW.OPT,opt);let tot=0,ok=0,wt=0,wo=0,pu=0;const bad=[],perW={},t0=Date.now();
// 1字だけの正しさ
let L=0,Lo=0;for(const w of WS)for(const c of 'abcdefghijklmnopqrstuvwxyz')for(const s of by[w][c]||[]){const r=HW.letter(s);L++;if(Object.keys(r).sort((a,b)=>r[b]-r[a])[0]===c)Lo++;}
for(const w of WS)for(const [name,o] of [['ふつう',{gap:.25,gapj:.2,word:.9,j:.15}],['つまる',{gap:.08,gapj:.15,word:.7,j:.3,wrap:true}]])for(const s of SENT){const r=HW.read(compose(s,w,o),TB(s),null,opt).text,a=nrm(s),b=nrm(r);tot++;perW[w]=perW[w]||[0,0];perW[w][1]++;if(a===b){ok++;perW[w][0]++;if(r.toLowerCase()===s.toLowerCase())pu++;}else bad.push(w+' '+name+' | '+s+' -> '+r);const A=a.split(' '),B=b.split(' ');wt+=A.length;A.forEach((q,i)=>{if(B[i]===q)wo++;});}
console.log('1字',(Lo/L*100).toFixed(1)+'%','文',ok+'/'+tot,'記号も',pu,'語',(wo/wt*100).toFixed(1)+'%','ms/文',((Date.now()-t0)/tot).toFixed(0),JSON.stringify(perW));console.log(bad.slice(0,+(process.argv[4]||0)).join('\n'));

// まちがえて書いた文が、正しい文として読まれてしまわないか
if(process.argv[5]){const SW={is:'are',are:'is',am:'is',was:'is',I:'He',like:'likes',slept:'sleep',went:'go',bought:'buy',buy:'bought',came:'come',see:'saw',take:'took',have:'has',helping:'help',shopping:'shop',looking:'look',doing:'do',house:'hose',friends:'friend',town:'twon',lake:'leke',from:'form',know:'now',dog:'dogs',big:'dig',brown:'brwon',today:'tody'};let n=0,fa=0,ex=0;const l=[];
 for(const w of WS)for(const s of SENT){const ws=s.split(' ');ws.forEach((x,i)=>{const c=x.replace(/[.,?!]/g,''),p=x.slice(c.length);const alts=[SW[c]&&SW[c]+p,ws.length>2&&i&&i<ws.length-1?'':null].filter(a=>a!=null&&a!==undefined&&a!==false);for(const a of alts){const t=ws.map((y,j)=>j===i?a:y).filter(Boolean).join(' ');n++;const r=nrm(HW.read(compose(t,w,{gap:.2,gapj:.2,word:.9,j:.15}),TB(s)).text);if(r===nrm(s)){fa++;l.push(w+' '+t+' -> '+r);}else if(r===nrm(t))ex++;}});}
 console.log('まちがい文',n,'正しい文として読んだ',fa,'書いた通り',ex);console.log(l.slice(0,40).join('\n'));}
