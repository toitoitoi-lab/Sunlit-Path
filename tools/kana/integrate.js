/* カナの表とつながりのしくみを index.html・quest.html に入れる（何回動かしても同じ結果）。 node tools/kana/integrate.js t.json */
const fs=require('fs'),path=require('path');const R=path.join(__dirname,'../..');
const d=JSON.parse(fs.readFileSync(process.argv[2]));const lk=fs.readFileSync(path.join(__dirname,'link.js'),'utf8').trim();
const T=d.T,mk=(keys)=>lk.replace('@NL@',d.nl.filter(w=>keys.has(w)).join(' '));
const M=/\/\* ==== カナのつながり（リンキング）[\s\S]*?\/\* ==== つながり ここまで ==== \*\//;
/* 本体 */
let f=path.join(R,'index.html'),s=fs.readFileSync(f,'utf8');
const old=s.match(/var KANA="([^"]*)"/)[1].split('|').map(p=>p.split(':')[0]);
const keys=[...new Set([...old,...d.app])].filter(w=>T[w]);
s=s.replace(/var KANA="[^"]*"/,()=>'var KANA="'+keys.map(w=>w+':'+T[w]).join('|')+'"');
const ka=s.indexOf('var KMAP=null;'),kb=s.indexOf('/* ---------- 6 読む（v0.20）');if(ka<0||kb<0)throw 1;
s=s.slice(0,ka)+`var KMAP=null;
function kmap(){if(KMAP)return KMAP;KMAP={};String(KANA).split("|").forEach(function(p){var i=p.indexOf(":");if(i>0)KMAP[p.slice(0,i)]=p.slice(i+1);});return KMAP;}
/* v0.68：カナは3段階（0＝なし、1＝1語ずつ、2＝つなげて）。前の記録の true は 1 と同じ */
function kst(){return S.kana===2?2:S.kana?1:0;}
function kanaBtn(c){var k=kst();return '<button class="b'+c+(k?" on":"")+(k===2?" kn2":"")+'" data-a="kana" aria-pressed="'+(k?"true":"false")+'" aria-label="英語の読み（カナ）：'+["出さない","1語ずつ","つなげて"][k]+'。押すと切りかわる">'+L(k===2?"kanal":"kana")+'</button>';}
`+mk(new Set(keys))+`
function kanaize(root){
 var K=kst();if(!K||!root)return;var m=kmap();
 [].forEach.call(root.querySelectorAll(".en"),function(el){
  if(el.closest(".kb,.typed,textarea,.az")||(el.parentElement&&el.parentElement.closest(".en")))return;
  var walk=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),ns=[],n,ks=[],gap="",o=null;
  while((n=walk.nextNode()))if(!n.parentElement.closest("rt,ruby"))ns.push(n);
  /* 語をならべる。色つきの部分をまたいでも、間が空白だけなら「続いている」とみる */
  var ps=ns.map(function(t){var s=t.nodeValue,re=/[A-Za-z\\u00C0-\\u017F][A-Za-z\\u00C0-\\u017F'’]*/g,x,i=0,p=[];
   while((x=re.exec(s))){var w=x[0],lw=w.toLowerCase().replace(/’/g,"'").replace(/'+$/,"");gap+=s.slice(i,x.index);if(ks.length)ks[ks.length-1].g=/^\\s+$/.test(gap);gap="";
    p.push([i,x.index,x.index+w.length,ks.length]);i=x.index+w.length;ks.push({w:lw,k:/\\d/.test(s.charAt(x.index-1))?"":m[lw]||m[lw.replace(/'s$/,"")]||"",g:false});}
   gap+=s.slice(i);return p;});
  if(!ks.length)return;kCtx(ks);if(K===2)o=lkKana(ks);
  ns.forEach(function(t,j){var s=t.nodeValue,p=ps[j];if(!p.length)return;var html="",at=0;
   p.forEach(function(q){var sp=h(s.slice(at,q[1])),w=h(s.slice(q[1],q[2])),k=o?o[q[3]].k:ks[q[3]].k;
    if(o&&q[3]>0&&o[q[3]-1].l&&/^\\s+$/.test(sp))sp='<span class="lnk"> </span>';
    html+=sp+(k?'<ruby>'+w+'<rt>'+k+'</rt></ruby>':w);at=q[2];});
   html+=h(s.slice(at));var sp=document.createElement("span");sp.innerHTML=html;t.parentNode.replaceChild(sp,t);});});
}


`+s.slice(kb);
const rep=(a,b)=>{if(s.includes(b))return;if(s.split(a).length!==2)throw new Error('見つからない: '+a.slice(0,80));s=s.replace(a,()=>b);};
if(!s.includes('kanaBtn("")')){
 rep(`'<button class="b'+(S.kana?" on":"")+'" data-a="kana" aria-pressed="'+(S.kana?"true":"false")+'" aria-label="英語の上にカナの読みを出す">'+L("kana")+'</button>'`,'kanaBtn("")');
 rep(`'<button class="b sm'+(S.kana?" on":"")+'" data-a="kana" aria-pressed="'+(S.kana?"true":"false")+'" aria-label="英語の上にカナの読みを出す">'+L("kana")+'</button>'`,'kanaBtn(" sm")');
 rep(`kana:function(){S.kana=!S.kana;store();}`,`kana:function(){S.kana=(kst()+1)%3;store();var k=kst();setTimeout(function(){toast(["カナ：出さない","カナ：1語ずつの読み","カナ：つなげた読み（⌣ の所は、音がつながります）"][k]);},0);}`);
 rep(`カナ：英語の上に、カタカナの読みを出します。`,`カナ：押すたびに、「1語ずつ」→「つなげて（会話の時の音）」→「出さない」と変わります。カタカナは目安です。本当の音は 🔊 で聞きます。`);
 const kl=s.match(/([,{ ])kana:\["[^\]]*\]/);if(!kl)throw 'kana label';s=s.replace(kl[0],()=>kl[0]+',kanal:["Linked","つなぐ"]');
 rep('.en ruby rt{white-space:nowrap}','.en ruby rt{white-space:nowrap}.lnk{position:relative}.lnk::after{content:"";position:absolute;left:-.24em;right:-.24em;top:.98em;height:.22em;border:solid var(--go);border-width:0 0 2px;border-radius:0 0 50% 50%;pointer-events:none}');
}
fs.writeFileSync(f,s);
/* 冒険 */
f=path.join(R,'quest.html');s=fs.readFileSync(f,'utf8');
const i=s.indexOf('var QK={'),j=s.indexOf('/* 英語を出す。設定',i),q=JSON.parse(fs.readFileSync('/tmp/qk.json'));
const qk=Object.keys(q);const tab='var QK={'+qk.map(w=>JSON.stringify(w)+':'+JSON.stringify(T[w]||q[w])).join(',')+'};\n';
s=s.slice(0,i)+tab+mk(new Set(qk))+'\n'+s.slice(j);
s=s.replace(/\(function\(o\)\{for\(var k in o\)if\(!QK\[k\]\)QK\[k\]=o\[k\];\}\)\([\s\S]*?\}\);\n?/g,'');
if(!s.includes('function kst()')){
 const a=s.indexOf('function EN(t){'),b=s.indexOf('.join("");}',a)+11;
 s=s.slice(0,a)+`function EN(t){t=String(t);var K=kst();if(!K)return h(t);
 var tk=t.split(/(\\s+)/),ks=[],id=[],o=null;
 tk.forEach(function(w,i){if(!w||/^\\s+$/.test(w))return;var k=w.toLowerCase().replace(/[’]/g,"'").replace(/^[^a-zé]+|[^a-zé']+$/g,"").replace(/'+$/,"");id[i]=ks.length;
  if(ks.length&&/^[^A-Za-zé]/.test(w))ks[ks.length-1].g=false;ks.push({w:k,k:/^\\d/.test(w)?"":QK[k]||"",g:i<tk.length-1&&/[A-Za-zé]$/.test(w)});});
 kCtx(ks);if(K===2)o=lkKana(ks);
 return tk.map(function(w,i){if(id[i]==null)return o&&w&&id[i-1]!=null&&o[id[i-1]].l&&id[i+1]!=null?'<span class="lnk"> </span>':w;var r=o?o[id[i]].k:ks[id[i]].k;return r?"<ruby>"+h(w)+"<rt>"+r+"</rt></ruby>":h(w);}).join("");}`+s.slice(b);
 rep('function kanaOn(){return rvScr()?S.set.rk!==false:!!S.set.kana;}',`/* v0.9：カナは3段階（0＝なし、1＝1語ずつ、2＝つなげて）。前の記録の true は 1 と同じ */
function kst(){var v=rvScr()?(S.set.rk==null?1:S.set.rk):S.set.kana;return v===2?2:v?1:0;}
function kanaOn(){return kst()>0;}
function kanaAl(){return "英語の読み（カナ）："+["出さない","1語ずつ","つなげて"][kst()]+"。押すと切りかわる";}`);
 rep(`aria-label="英語にカタカナの読みを付ける">カナ</button>'`,`aria-label="'+kanaAl()+'">'+(kst()===2?"つなぐ":"カナ")+'</button>'`);
 rep(`aria-pressed="'+!!S.set.kana+'">'+J("{英語|えいご}にカタカナ")+'：'+(S.set.kana?"ON":"OFF")`,`aria-pressed="'+!!S.set.kana+'">'+J("{英語|えいご}にカタカナ："+["なし","1{語|ご}ずつ","つなげて"][S.set.kana===2?2:S.set.kana?1:0])`);
 rep(`{本当|ほんとう}の{音|おと}は 🔊 で{聞|き}きましょう。`,`「つなげて」は、{会話|かいわ}の{時|とき}のように、となりの{語|ご}と{音|おと}をつないだ{読|よ}み{方|かた}です。{本当|ほんとう}の{音|おと}は 🔊 で{聞|き}きましょう。`);
 rep(`tkana:function(){if(rvScr()){S.set.rk=!kanaOn();store();render();return;}S.set.kana=!S.set.kana;store();render();}`,`tkana:function(){var k=(kst()+1)%3;if(rvScr())S.set.rk=k;else S.set.kana=k;store();render();toast(["カナ：出さない","カナ：1語ずつの読み","カナ：つなげた読み（⌣ の所は、音がつながります）"][k]);}`);
 rep('.rb .en ruby{','.lnk{position:relative}.lnk::after{content:"";position:absolute;left:-.24em;right:-.24em;top:.98em;height:.22em;border:solid currentColor;border-width:0 0 2px;border-radius:0 0 50% 50%;pointer-events:none}.rb .en ruby{');
}
fs.writeFileSync(f,s);console.log('本体',keys.length,'冒険',qk.length);
