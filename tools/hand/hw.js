/* ================= 手書きの読み取り（使っている機器の中だけで読む。外へ送らない） =================
   1字ごとの見分け：millirec 0.2.0 の小さい計算と学習ずみの数（MIT License, Copyright (c) 2026 Robert Wilcox）。
   1字ごとの結果を、言葉の一覧と組み合わせて、いちばん合う文をさがす。お手本の文だけに寄せない（まちがえて書いた文は、まちがえたまま読む）。 */
var HW=(function(){
/*CORE*/
/*MODEL*/
var M=null,HD=null,CLS="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
function bin(t){var s=atob(t),u=new Uint8Array(s.length);for(var i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u;}
function ready(){if(!M){M=parseModel(bin(HWM[0]));HD=parseHead(bin(HWM[1]));}}
/* 1字の見分け：a〜z それぞれの割合。大文字と小文字は合わせる */
function cool(a){for(var i=0;i<a.length;i++)a[i]/=OPT.tmp;return a;}/* 自信を出しすぎないようにする */
function letter(sts){var q=sts.map(function(s){return s.map(function(p){return {x:p[0],y:p[1]};});});
 var z=softmax(cool(logits(HD,unit(embed(M,normalizePlane(strokePlane(q),M.size,Math.round(M.size*.75))))))),o={},i,c;
 for(i=0;i<62;i++){c=CLS[i].toLowerCase();c={"0":"o","1":"l","5":"s","9":"g","2":"z"}[c]||c;if(c<"a")continue;o[c]=(o[c]||0)+z[i];}
 return o;}
function bb(s){var r={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};s.forEach(function(p){if(p[0]<r.x0)r.x0=p[0];if(p[0]>r.x1)r.x1=p[0];if(p[1]<r.y0)r.y0=p[1];if(p[1]>r.y1)r.y1=p[1];});return fin(r);}
function fin(r){r.w=r.x1-r.x0;r.h=r.y1-r.y0;r.cx=(r.x0+r.x1)/2;r.cy=(r.y0+r.y1)/2;return r;}
function uni(l){var r={x0:1e9,y0:1e9,x1:-1e9,y1:-1e9};l.forEach(function(b){r.x0=Math.min(r.x0,b.x0);r.y0=Math.min(r.y0,b.y0);r.x1=Math.max(r.x1,b.x1);r.y1=Math.max(r.y1,b.y1);});return fin(r);}
function med(a){a=a.slice().sort(function(x,y){return x-y;});return a.length?a[Math.floor(a.length/2)]:0;}
/* 行に分ける */
function lines(S,hm){var big=S.filter(function(s){return s.b.h>hm*.4;}).sort(function(a,b){return a.b.cy-b.b.cy;}),L=[];
 big.forEach(function(s){var t=null,bd=1e9;L.forEach(function(l){var d=Math.abs(med(l.map(function(q){return q.b.cy;}))-s.b.cy);if(d<hm*.95&&d<bd){bd=d;t=l;}});if(t)t.push(s);else L.push([s]);});
 if(!L.length)return [S];
 var B=L.map(function(l){return {y0:med(l.map(function(q){return q.b.y0;})),y1:med(l.map(function(q){return q.b.y1;}))};});
 S.forEach(function(s){if(big.indexOf(s)>=0)return;var t=0,d=1e9;B.forEach(function(b,i){var e=s.b.cy<b.y0?b.y0-s.b.cy:s.b.cy>b.y1?(s.b.cy-b.y1)*.8:0;if(e<d){d=e;t=i;}});L[t].push(s);});
 return L.map(function(l,i){return {l:l,y:B[i].y0+B[i].y1};}).sort(function(a,b){return a.y-b.y;}).map(function(x){return x.l;});}
/* 1行を、左からの「かたまり」に分ける。i・j の点は下の線に付け、小さい印（. , ' ? !）を見分ける */
function prep(ss,hm){var bigs=ss.filter(function(s){return s.b.h>hm*.45;}),P=[],small=[],y1=med(bigs.map(function(s){return s.b.y1;})),y0=med(bigs.map(function(s){return s.b.y0;}));
 /* 少し大きめに書いたコンマ・アポストロフィ：細くて、行の下のほう・上のほうだけにある線 */
 function mk(b){return bigs.length>2&&b.h<hm*.62&&b.w<hm*.34&&(b.y0>y1-hm*.36||b.y1<y0+hm*.12&&b.y1<y1-hm*.75);}
 ss.forEach(function(s){if(Math.max(s.b.w,s.b.h)<hm*.36||mk(s.b))small.push(s);else P.push({s:[s.p],b:s.b,m:""});});
 var right=P.slice().sort(function(a,b){return b.b.x1-a.b.x1;})[0];
 small.forEach(function(s){var hit=null,d=1e9;P.forEach(function(q){if(q.m||q.dot)return;var gap=q.b.y0-s.b.y1,dx=Math.max(0,q.b.x0-s.b.cx,s.b.cx-q.b.x1),k=dx+Math.abs(s.b.cx-q.b.cx)*.3;
   if(gap>-hm*.12&&gap<hm*.9&&dx<=hm*.04&&q.b.w<hm*.4&&k<d){d=k;hit=q;}});
  if(hit){hit.dot=true;hit.s.push(s.p);hit.b=uni([hit.b,s.b]);return;}
  if(right&&!right.m&&s.b.y0>right.b.y1-hm*.05&&s.b.y0-right.b.y1<hm*.7&&right.b.y1<y1-hm*.12&&s.b.cx>right.b.x0-hm*.2&&s.b.cx<right.b.x1+hm*.05){right.m=right.b.w>hm*.22?"?":"!";right.b=uni([right.b,s.b]);return;}
  P.push({s:[s.p],b:s.b,m:s.b.cy<(y0+y1)/2?"'":(s.b.h>hm*.2&&s.b.h>s.b.w*1.2?",":"."),sm:1});});
 return P.sort(function(a,b){return a.b.cx-b.b.cx;});}
function LG(x){return Math.log(Math.max(x,1e-4));}
/* 言葉の一覧を木にする。bonus：その場面で使う言葉を少しだけ選びやすくする */
function trie(words,bonus,common){var T={k:{},w:null,b:0};function add(w,b){var k=String(w).toLowerCase().replace(/[^a-z']/g,""),t=T,i;if(!k)return;for(i=0;i<k.length;i++)t=t.k[k[i]]||(t.k[k[i]]={k:{},w:null,b:0});if(t.w===null||b>t.b){t.w=w;t.b=b;}}
 (words||[]).forEach(function(w){add(w,0);});(common||[]).forEach(function(w){add(w,.5);});(bonus||[]).forEach(function(w){add(w,1);});return T;}
/* 字の形の仲間：下に出る字・背の高い字・低い字 */
var DESC=/[gjpqy]/,TALL=/[bdfhklt]/,LOW=/[acemnorsuvwxz]/;
function shape(P){var hs=P.filter(function(p){return !p.m;}).map(function(p){return p.b.h;}).sort(function(a,b){return a-b;});if(hs.length<4)return null;var lo=hs[Math.floor(hs.length*.25)],hi=hs[Math.floor(hs.length*.85)],i;
 for(i=0;i<8;i++){var c=(lo+hi)/2,A=hs.filter(function(h){return h<=c;}),B=hs.filter(function(h){return h>c;});if(!A.length||!B.length)break;lo=med(A);hi=med(B);}
 return {xh:lo,two:hi/lo>1.35,base:med(P.filter(function(p){return !p.m&&p.b.h>lo*.6;}).map(function(p){return p.b.y1;}))};}
function geo(g,b,c,first,O){if(!g||!b)return 0;var s=0,d=(b.y1-g.base)/g.xh;
 if(DESC.test(c)){if(d<.18)s-=O.gd*(first?.6:1);}else if(d>.38)s-=O.gd;
 if(g.two){var r=b.h/g.xh;if(TALL.test(c)&&c!=="t"&&r<1.18)s-=O.gt;if(!first&&LOW.test(c)&&r>1.5)s-=O.gt;}
 return s;}
var OPT={tmp:1.9,gd:1.8,gt:1.5,wb:.9,wg:6,oov:7,sz:1.1,ov:.4,tch:1.8,sp:9,bon:1.2,beam:60};
function decode(P,hm,T,O){var n=P.length,SH=shape(P),G=[],i,j,e,gaps=[],g,lo,hi,cut,wd;
 function gp(i){return i<=0||i>=n?0:P[i].b.x0-Math.max.apply(null,P.slice(Math.max(0,i-3),i).map(function(q){return q.b.x1;}));}
 for(i=1;i<n;i++)if(!P[i].sm&&!P[i-1].sm)gaps.push(gp(i));
 /* 字のあいだ・言葉のあいだの境目（すき間を2つの山に分ける） */
 g=gaps.filter(function(x){return x>0;}).sort(function(a,b){return a-b;});lo=g.length?g[Math.floor(g.length*.3)]:hm*.1;hi=g.length?g[Math.floor(g.length*.9)]:hm*.6;
 for(e=0;e<8&&g.length>1;e++){var c=(lo+hi)/2,A=g.filter(function(x){return x<=c;}),B=g.filter(function(x){return x>c;});if(!A.length||!B.length)break;lo=A.reduce(function(p,q){return p+q;})/A.length;hi=B.reduce(function(p,q){return p+q;})/B.length;}
 if(hi-lo<hm*.25)hi=Math.max(lo+hm*.35,hm*.6);cut=(lo+hi)/2;wd=Math.max(hm*.08,(hi-lo)*.25);
 /* 点が線の真上からずれた i・j：線＋点のときは i と j だけを考える */
 function dotg(i){var a=P[i],c=P[i+1],st=a.m?c:a,dt=a.m?a:c,dx=Math.max(0,st.b.x0-dt.b.cx,dt.b.cx-st.b.x1);if(st.b.w>hm*.75||dx>hm*.35||st.b.y0<dt.b.y0)return;var l=letter(st.s.concat(dt.s));
  G[i].push({j:i+2,l:{i:Math.max(l.i||0,.3),j:l.j||0},c:2*O.sz-dx/hm*4,b:uni([st.b,dt.b])});}
 for(i=0;i<n;i++){G[i]=[];if(P[i].m){G[i].push({j:i+1,m:P[i].m,c:0});if(i+1<n&&P[i].m==="'"&&!P[i+1].m)dotg(i);if(P[i].sm&&P[i].m!=="'")G[i].push({j:i+1,m:"'",c:-2.5});if(!P[i].sm)G[i].push({j:i+1,l:letter(P[i].s),c:-3});continue;}
  if(i+1<n&&P[i+1].m==="'")dotg(i);
  for(j=i+1;j<=Math.min(n,i+4);j++){if(P[j-1].m)break;var b=uni(P.slice(i,j).map(function(q){return q.b;})),st=[],q2=0;if(j>i+1&&b.w>hm*2.1)break;
   for(e=i;e<j;e++)st=st.concat(P[e].s);
   for(e=i+1;e<j;e++){var L=uni(P.slice(i,e).map(function(q){return q.b;})),ov=L.x1-P[e].b.x0,f=ov/Math.max(hm*.12,Math.min(L.w,P[e].b.w));q2+=ov>0?(f>.35?O.ov:-O.tch*(1-f/.35)):-O.tch-Math.min(3,-ov/hm*O.sp);}
   G[i].push({j:j,l:letter(st),c:(j-i)*O.sz+q2,b:b});}}
 var beams=[];for(i=0;i<=n;i++)beams.push([]);beams[0].push({s:0,t:T,o:"",u:"",ws:true});
 for(i=0;i<n;i++){beams[i].sort(function(a,b){return b.s-a.s;});var seen={},k=0;
  beams[i].filter(function(x){var y=x.o+"|"+x.u;if(seen[y]||k>=O.beam)return false;seen[y]=1;k++;return true;}).forEach(function(x){
   var sg=1/(1+Math.exp(-(gp(i)-cut)/wd)),pw=LG(sg)-O.wb,pn=LG(1-sg),st=[];
   if(x.ws)st.push([x,0,0]);else{st.push([x,pn,0]);
    if(x.t&&x.t.w!==null)st.push([{s:x.s+x.t.b*O.bon,t:T,o:x.o+(x.o?" ":"")+x.t.w,u:"",ws:true},pw,1]);
    else st.push([{s:x.s-O.oov-(x.u.length<2?2:0),t:T,o:x.o+(x.o?" ":"")+x.u,u:"",ws:true},pw,1]);}
   st.forEach(function(a){var y=a[0];G[i].forEach(function(q){
     if(q.m){if(q.m==="'"){if(!y.ws){var t2=y.t&&y.t.k["'"];beams[q.j].push({s:y.s+q.c-(t2?0:3),t:t2||null,o:y.o,u:y.u+"'",ws:false});}beams[q.j].push({s:y.s-3.5+q.c,t:y.t,o:y.o,u:y.u,ws:y.ws});}
      else if(y.ws&&y.o)beams[q.j].push({s:y.s,t:T,o:y.o+q.m,u:"",ws:true});else beams[q.j].push({s:y.s-4,t:y.t,o:y.o,u:y.u,ws:y.ws});return;}
     for(var c2 in q.l){var lp=LG(q.l[c2]);if(lp<-6.5)continue;var t3=y.t&&y.t.k[c2],sc=y.s+a[1]+q.c+lp+geo(SH,q.b,c2,!y.u,O);
      if(t3)beams[q.j].push({s:sc,t:t3,o:y.o,u:y.u+c2,ws:false});
      if(q.l[c2]>.25)beams[q.j].push({s:sc-O.wg*(y.u?.55:1),t:null,o:y.o,u:y.u+c2,ws:false});}});});});}
 var F=beams[n].map(function(x){if(x.ws)return [x.s,x.o];var w=x.t&&x.t.w!==null;return [x.s+(w?x.t.b*O.bon:-O.oov),x.o+(x.o?" ":"")+(w?x.t.w:x.u)];}).sort(function(a,b){return b[0]-a[0];});
 return {t:F.length?F[0][1]:"",s:F.length?F[0][0]:-99};}
/* strokes：[{p:[[x,y],…]}]。返す：{text, score} */
function read(strokes,words,bonus,opt){ready();var O={},k;for(k in OPT)O[k]=opt&&opt[k]!==undefined?opt[k]:OPT[k];
 var S=(strokes||[]).filter(function(s){return s.p&&s.p.length;}).map(function(s){return {p:s.p,b:bb(s.p)};});if(!S.length)return {text:"",score:-99};
 var hs=S.map(function(s){return s.b.h;}).sort(function(a,b){return a-b;}),mx=hs[Math.floor(hs.length*.9)],hm=med(hs.filter(function(h){return h>mx*.3;}))*1.15||20;
 var T=words&&words.k?words:trie(words,bonus),out=[],sc=0,n=0;lines(S,hm).forEach(function(l){var P=prep(l,hm);if(!P.length)return;var r=decode(P,hm,T,O);out.push(r.t);sc+=r.s;n+=P.length;});
 return {text:out.join(" ").replace(/\s+([.,?!])/g,"$1").replace(/\s+/g," ").trim(),score:sc/Math.max(1,n)};}
/* 全部の言葉が一覧にあるか（読みちがいの見当をつける） */
function known(t,T){var w=String(t||"").toLowerCase().replace(/[^a-z' ]+/g," ").split(/\s+/).filter(Boolean);return w.length>0&&w.every(function(x){for(var n=T,i=0;i<x.length;i++){n=n.k[x[i]];if(!n)return false;}return n.w!==null;});}
/* サーバー（Google）の読みと、機器の中の読みから選ぶ。お手本の文とはくらべない */
function pick(sv,lo,T){sv=String(sv||"").trim();lo=String(lo||"").trim();if(!sv)return lo;if(!lo||known(sv,T))return sv;return known(lo,T)?lo:sv;}
function cap(t){return t?t.charAt(0).toUpperCase()+t.slice(1):t;}
return {known:known,pick:pick,cap:cap,read:read,trie:trie,OPT:OPT,letter:function(s){ready();return letter(s);}};
})();
