/* ==== カナのつながり（リンキング）：index.html と quest.html で同じ物を使う ====
   ks=[{w:"an",k:"アン",g:true}…]（g＝次の語との間が空白だけ）→ [{k:"ア",l:1},{k:"ナップル",l:0}]
   ・終わりの子音＋次の母音 → 1つに（an apple＝ア ナップル） ・t/d＋you → チュ／ジュ ・「ット／ッド」＋子音 → つまるだけ（not go＝ノッ ゴー）
   ・同じ音がならぶ → 1回だけ ・r で終わる語＋母音 → ラ行（for a＝フォー ラ） */
var LKX=" @NL@ ";
var LKR={"ツ":"ツァツィツツェツォ","ト":"タティトゥテト","ド":"ダディドゥデド","ク":"カキクケコ","グ":"ガギグゲゴ","ス":"サスィスセソ","ズ":"ザズィズゼゾ","ン":"ナニヌネノ","ブ":"バビブベボ","プ":"パピプペポ","ム":"マミムメモ","ル":"ラリルレロ","フ":"ファフィフフェフォ","ヴ":"ヴァヴィヴヴェヴォ","チ":"チャチチュチェチョ","ジ":"ジャジジュジェジョ","シュ":"シャシシュシェショ"};
function lkRow(e){var a=LKR[e].match(/[ァ-ヴ][ァィゥェォャュョ]?/g);return a;}
/* 前後の語で読みが変わる語（1語ずつの時も使う）：used to、過去の read、「近い」の close、名詞の use、「生の」live */
function kCtx(ks){var W=ks.map(function(x){return x.w.toLowerCase();}),past=/^(yesterday|last|ago)$/;
 ks.forEach(function(x,i){var w=W[i],p=W[i-1]||"",pp=W[i-2]||"",n=W[i+1]||"";if(!x.k)return;
  if(w==="used"&&n==="to"&&x.g)x.k="ユースト";
  else if(w==="read"){var hv=/^(have|has|had|haven't|hasn't|i've|you've|we've|they've|been|was|were)$/,md=/^(already|never|just|ever|not|always|i|you|he|she|we|they)$/;
   if(hv.test(p)||(md.test(p)&&hv.test(pp))||(W.some(function(y){return past.test(y);})&&!/^(to|did|didn't|can|could|will|should|must)$/.test(p)&&W.indexOf("did")<0))x.k="レッド";}
  else if(w==="close"&&(/^(so|very|too|really|is|are|was|were|how)$/.test(p)||/^(to|friend|friends|by)$/.test(n)))x.k="クロース";
  else if(w==="use"&&/^(the|of|no|any|its|good)$/.test(p))x.k="ユース";
  else if(w==="live"&&/^(music|concert|concerts|show|shows|performance|stream|streams|game|video|videos)$/.test(n))x.k="ライヴ";});
 return ks;}
/* つないで、ほかの言葉に見えてしまう組は、カナを元のままにして弧だけ付ける */
var LKNG=/ペニズ|アナル|セクサ|セクス|シット|ファック|マンコ|チンコ|ウンコ|シネ(?!マ)/;
function lkKana(ks){
 var o=ks.map(function(x){return {k:x.k,l:0};}),i,V="アイウエオ";
 for(i=0;i<ks.length-1;i++){var A=ks[i],B=ks[i+1];if(!A.g||!A.k||!B.k)continue;
  var a=A.w.toLowerCase(),b=B.w.toLowerCase(),p=o[i].k,q=o[i+1].k,v=V.indexOf(q.charAt(0)),vow=v>=0&&!/^[wy]/.test(b),e,x;
  if(a==="the"){if(vow)o[i].k="ディ";continue;}
  if(b==="to"&&/^(have|has|had)$/.test(a)){o[i].k={have:"ハフ",has:"ハス",had:"ハッ"}[a];o[i].l=1;continue;}
  if(b==="to"&&a==="used"){o[i].k="ユース";o[i].l=1;continue;}
  if(LKX.indexOf(" "+a+" ")>=0)continue;
  if(/^(you|your|yours|you're|you'll|you've|you'd|yourself|yet)$/.test(b)&&/[トド]$/.test(p)){
   x=p.slice(-1)==="ト"?"チ":"ジ";o[i].k=p.slice(0,-1);
   if(b==="yet")o[i+1].k=x+"ェット";else o[i+1].k=x+"ュ"+q.slice(1);
   o[i].l=1;continue;}
  if(vow){
   if(/(r|re|r's)$/.test(a)&&/[ーアァ]$/.test(p)&&!/'s$/.test(a)){o[i+1].k="ラリルレロ".charAt(v)+q.slice(1);o[i].l=1;continue;}
   if(a==="with"){o[i].k="ウィ";o[i+1].k=["ザ","ディ","ズ","ゼ","ゾ"][v]+q.slice(1);o[i].l=1;continue;}
   if(/ング$/.test(p)&&/ng$/.test(a)){o[i].k=p.slice(0,-1);o[i].l=1;continue;}
   e=/シュ$/.test(p)?"シュ":p.slice(-1);
   if(LKR[e]&&p.length>e.length&&!/[aiou]$/.test(a)&&!(e==="シュ"&&v===1)){o[i].k=p.slice(0,-e.length);o[i+1].k=lkRow(e)[v]+q.slice(1);o[i].l=1;}
   continue;}
  /* 子音どうし */
  if(a==="and"){o[i].k=p.replace(/ド$/,"");continue;}
  e=p.slice(-1);x=q.charAt(0);
  if(a==="can't")continue;
  if((/ッ[トド]$/.test(p)&&!/^[wyhrl]/.test(b))||(/ッ[クプ]$/.test(p)&&/^([pbtdgkqj]|c(?![ei]))/.test(b)&&!/^th|^kn/.test(b))||(/ッグ$/.test(p)&&/^(g|k(?!n)|c(?![eih]))/.test(b))){o[i].k=p.slice(0,-1);o[i].l=1;continue;}
  /* 同じ音がならぶ所：母音のあとは「ッ」（m は「ン」）、st・nt は t を落とす、-ed・ld・l などは残して弧だけ */
  if(p.length>1&&((/[トド]/.test(e)&&/^(t(?!h)|d|ch|j)/.test(b))||(e==="ス"&&/[サスセソシ]/.test(x)&&/^(s|c[ei])/.test(b)&&!/th$/.test(a))||(e==="ク"&&/[カキクケコ]/.test(x))||(e==="プ"&&/[パピプペポ]/.test(x))||(e==="ム"&&/^m/.test(b))||(e==="ル"&&/^l/.test(b)))){
   var edv=/ed$/.test(a)&&!/^(need|feed|speed|bed|red|seed|shed|led|fed|bleed|breed|indeed)$/.test(a),y=p.slice(-2,-1),vw=/[ーァ-オカガキギケゲコゴサザセゼソゾタダテデトドナニヌネノハバパヒビピヘベペホボポマミムメモャヤュユョヨラリレロワィェ]/.test(y);
   if(e==="ム"){if(vw)o[i].k=p.slice(0,-1)+"ン";}
   else if(/[トド]/.test(e)){if(/[スン]/.test(y)&&!edv)o[i].k=p.slice(0,-1);else if(vw&&!edv)o[i].k=p.slice(0,-1)+"ッ";}
   else if(e!=="ル"&&vw)o[i].k=p.slice(0,-1)+"ッ";
   o[i].l=1;}
 }
 /* 検査：いやな言葉に見える組は、2語とも1語ずつの読みに戻す（弧は残す） */
 for(i=0;i<ks.length-1;i++)if(o[i].l){var t2=o[i].k+o[i+1].k;if((LKNG.test(t2)&&!LKNG.test(ks[i].k+ks[i+1].k))||(o[i].k==="ゲイ"&&ks[i].k!=="ゲイ")||(/^チン/.test(o[i+1].k)&&!/^チン/.test(ks[i+1].k))){
  o[i].k=(i&&o[i-1].l&&o[i].k.charAt(0)!==ks[i].k.charAt(0))?o[i].k.charAt(0)+ks[i].k.slice(1):ks[i].k;o[i+1].k=ks[i+1].k;}}
 return o;}
/* ==== つながり ここまで ==== */
