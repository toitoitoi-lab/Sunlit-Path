# v0.47 画面の骨組みの作り直し（docs/画面設計.md v2.0 の段階1）
# git の index.html（v0.46）と quest.html（v0.2）に対して1回だけ実行する
import re
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
assert 'var VERSION="v0.46"' in s
def once(a,b):
    global s
    assert s.count(a)==1,(a[:80],s.count(a)); s=s.replace(a,b)

# ---------- 1. 上の帯：1本にする。設定は ⚙ の画面へ ----------
a=s.index('function barMin(){');b=s.index('\nfunction ',s.index('function bar(title,sub){'))
newbar=r'''function barMin(){return (window.innerHeight||800)<560||(S.level===0&&S.view==="step");}
/* v0.47：上の帯は、よく変える物だけ（速さ − ＋、文字、太さ、読み方）。ほかは ⚙ 設定の画面（SET_OPEN）に入れる。docs/画面設計.md の 3・4 */
var SET_OPEN=false;
function setPanel(){
 var sc=[L("sS"),L("sM"),L("sL")].map(function(t,i){return '<button class="b'+(S.scale===i?" on":"")+'" data-a="scale" data-v="'+i+'">'+t+'</button>';}).join("");
 var wb=[L("w0"),L("w1")].map(function(t,i){return '<button class="b'+((S.wt||0)===i?" on":"")+'" data-a="wt" data-v="'+i+'">'+t+'</button>';}).join("");
 var um='<button class="b uib" data-a="uimode" aria-label="表示の切りかえ">'+({ja:"表示：漢字",ruby:"<ruby>表示<rt>ひょうじ</rt></ruby>：ふりがな",en:"Labels: English"})[S.ui]+' ⇄</button>';
 var kn='<button class="b'+(S.kana?" on":"")+'" data-a="kana" aria-pressed="'+(S.kana?"true":"false")+'" aria-label="英語の上にカナの読みを出す">'+L("kana")+'</button>';
 var rt=[[0.5,L("vslow")],[0.7,L("slow")],[0.85,L("normal")],[1,L("fast")]].map(function(x){return '<button class="b'+(S.rate===x[0]?" on":"")+'" data-a="rate" data-v="'+x[0]+'">'+x[1]+'</button>';}).join("")+
  '<label class="rater"><input type="range" id="rateR" min="0" max="'+(RATES.length-1)+'" step="1" value="'+rateIdx()+'" list="rateTicks" aria-label="読み上げの速さ（倍率）" aria-valuetext="×'+RATES[rateIdx()]+'"><datalist id="rateTicks">'+RATES.map(function(r,i){return '<option value="'+i+'"></option>';}).join("")+'</datalist><span id="rateV">×'+RATES[rateIdx()].toFixed(2)+'</span></label>';
 var close='<button class="b go" data-a="setopen">✕ '+LJ("閉じる","Close")+'</button>';
 return '<div class="setov" role="dialog" aria-label="設定"><div class="setbox">'+
  '<div class="row"><b style="font-size:1.25rem">⚙ '+LJ("設定","Settings")+'</b><div class="sp"></div>'+close+'</div>'+
  '<div class="card"><b>'+LJ("読み上げの速さ","Reading speed")+'</b><div class="row" style="margin-top:.4rem">'+rt+'</div></div>'+
  '<div class="card"><b>'+LJ("文字","Text")+'</b><div class="row" style="margin-top:.4rem"><span class="dim">'+LJ("大きさ","Size")+'</span>'+sc+'<span class="dim">'+LJ("太さ","Weight")+'</span>'+wb+'</div></div>'+
  '<div class="card"><b>'+LJ("読み方","Reading help")+'</b><div class="row" style="margin-top:.4rem">'+um+kn+'</div><div class="dim" style="margin-top:.3rem">'+fu("表示：画面の日本語を、漢字・ふりがな・English から選びます。カナ：英語の上に、カタカナの読みを出します。")+'</div></div>'+
  '<div class="card"><b>'+LJ("色","Colors")+'</b><div class="row" style="margin-top:.4rem">'+
   '<button class="b serb" data-a="series" aria-label="色のシリーズの切りかえ（見やすい／パステル）">'+L("ser_"+seriesOf(S.theme))+'</button>'+
   '<button class="b thb" data-a="color" aria-label="色の切りかえ（押すたびに変わります）" title="色"><span class="sw" aria-hidden="true"></span>'+L("th_"+S.theme)+'</button></div>'+
   '<div class="dim" style="margin-top:.3rem">'+fu("押すたびに、色が変わります。")+'</div></div>'+
  (GAS?"":lvsetCard())+
  '<div class="card dim">'+(S.nick?h(S.cls)+" "+h(S.nick)+'　':"")+'Sunlit Path '+VERSION+(GAS?"":" public")+'</div>'+
  '<div class="row"><div class="sp"></div>'+close+'</div></div></div>';
}
function bar(title,sub){
 var ww=window.innerWidth||1000,nar=ww<600,mid=ww<1000,ri=rateIdx();
 var back=S.view==="step"?'<button class="b" data-a="go" data-v="route">← '+L("route")+'</button>':(S.view==="route"||S.view==="mymake"?'<button class="b" data-a="go" data-v="themes">← '+L("themes")+'</button>':"");
 var spd='<span class="bgrp"><span class="dim blab">'+L("speed")+'</span><button class="b sm bpm" data-a="ratedn" aria-label="読み上げをおそくする"'+(ri<=0?" disabled":"")+'>−</button><span class="brv">×'+RATES[ri].toFixed(2)+'</span><button class="b sm bpm" data-a="rateup" aria-label="読み上げを速くする"'+(ri>=RATES.length-1?" disabled":"")+'>＋</button></span>';
 var sc=nar?'<button class="b sm" data-a="scalecy" aria-label="文字の大きさを変える">'+L("text")+[L("sS"),L("sM"),L("sL")][S.scale||0]+'</button>':
  '<span class="bgrp"><span class="dim blab">'+L("text")+'</span>'+[L("sS"),L("sM"),L("sL")].map(function(t,i){return '<button class="b sm'+(S.scale===i?" on":"")+'" data-a="scale" data-v="'+i+'">'+t+'</button>';}).join("")+'</span>';
 var wb=nar?'<button class="b sm" data-a="wtcy" aria-label="文字の太さを変える">'+[L("w0"),L("w1")][S.wt||0]+'</button>':
  '<span class="bgrp">'+[L("w0"),L("w1")].map(function(t,i){return '<button class="b sm'+((S.wt||0)===i?" on":"")+'" data-a="wt" data-v="'+i+'">'+t+'</button>';}).join("")+'</span>';
 var um='<button class="b sm uib" data-a="uimode" aria-label="表示の切りかえ（漢字・ふりがな・English）">'+(nar?({ja:"漢字",ruby:"ルビ",en:"EN"})[S.ui]:({ja:"漢字",ruby:"ふりがな",en:"English"})[S.ui])+' ⇄</button>';
 var kn='<button class="b sm'+(S.kana?" on":"")+'" data-a="kana" aria-pressed="'+(S.kana?"true":"false")+'" aria-label="英語の上にカナの読みを出す">'+L("kana")+'</button>';
 var gear='<button class="b sm bset'+(SET_OPEN?" on":"")+'" data-a="setopen" aria-expanded="'+(SET_OPEN?"true":"false")+'" aria-label="設定を開く">⚙'+(mid?"":" "+LJ("設定","Settings"))+'</button>';
 return '<div class="bar'+(nar?" nar":"")+'">'+(S.view!=="home"?'<button class="b" data-a="home" aria-label="ホーム">⌂'+(mid?"":" "+L("home"))+'</button>':"")+back+
  '<div class="ttl">'+title+(sub?'<small>'+sub+'</small>':"")+'</div>'+(nar?gear:"")+
  '<div class="bctl">'+spd+sc+wb+um+kn+'</div>'+(nar?"":gear)+'</div>'+(SET_OPEN?setPanel():"");
}'''
s=s[:a]+newbar+s[b:]
once(''' barmin:function(){S.barMin=!barMin();store();},''',''' barmin:function(){SET_OPEN=!SET_OPEN;},
 setopen:function(){SET_OPEN=!SET_OPEN;},
 ratedn:function(){var i=rateIdx();if(i>0){S.rate=RATES[i-1];store();speak("Hello.");}},
 rateup:function(){var i=rateIdx();if(i<RATES.length-1){S.rate=RATES[i+1];store();speak("Hello.");}},
 scalecy:function(){S.scale=((S.scale||0)+1)%3;store();},
 wtcy:function(){S.wt=((S.wt||0)+1)%2;store();},''')
once('''home:function(){S.view="home";S.hw.full=false;S.mk=null;},''','''home:function(){SET_OPEN=false;S.view="home";S.hw.full=false;S.mk=null;},''')
once('''go:function(d){S.gfBasis=false;if(d.v==="gram"&&S.view!=="gram")S.gfList=true;S.view=d.v;''','''go:function(d){SET_OPEN=false;S.gfBasis=false;if(d.v==="gram"&&S.view!=="gram")S.gfList=true;S.view=d.v;''')

# ---------- 2. 文法：えらぶ画面と練習の画面を分ける ----------
once(''' var items=back+(S.gfList?gfListHtml(f):"");''',''' var items='<div class="row gftop"><button class="b go" data-a="gflist">◀ '+LJ("文法をえらぶ","Choose grammar")+'</button><span class="gfnow"><span class="gffl" aria-hidden="true">'+gFlower(g.id).mark+'</span><b>'+(S.ui==="en"&&g.en?h(g.en):fu(g.title))+'</b></span></div>'+back;''')
once(''' var bb=bar(S.ui==="en"?"Grammar focus":"文法フォーカス",S.ui==="en"&&g.en?g.en:g.title+"（"+g.sub+"）");S.gfPop=false;
 return bb+'<div class="main"><div class="route gfwrap">'+(S.gfBasis?gBasisHtml():items+steps+'<div class="gfbody">'+body+'</div>')+'</div></div>';''',''' var pick=!!(S.gfList||S.gfBasis);
 var bb=bar(S.ui==="en"?"Learn grammar step by step":"文法を順に学ぶ",pick?"":(S.ui==="en"&&g.en?g.en:g.title));S.gfPop=false;
 return bb+'<div class="main"><div class="route gfwrap">'+(pick?gChooserHtml(f):items+steps+'<div class="gfbody">'+body+'</div>')+'</div></div>';''')
once(''' gbasis:function(){recStop();S.gfBasis=!S.gfBasis;S.gfList=false;try{window.scrollTo(0,0);}catch(e){}},''',''' gbasis:function(){recStop();S.gfBasis=false;S.gfList=true;try{window.scrollTo(0,0);}catch(e){}},
 gftbl:function(){S.gfTbl=!S.gfTbl;},''')
once(''' gbasisgo:function(){recStop();S.view="gram";S.hw.full=false;S.gfBasis=true;S.gfList=false;},''',''' gbasisgo:function(){recStop();SET_OPEN=false;S.view="gram";S.hw.full=false;S.gfBasis=false;S.gfList=true;},''')
once(''' gitem:function(d){recStop();gfFresh(+d.v);S.inp=null;S.gfList=false;S.gfPop=true;S.gfBasis=false;},''',''' gitem:function(d){recStop();gfFresh(+d.v);S.inp=null;S.gfList=false;S.gfPop=true;S.gfBasis=false;try{window.scrollTo(0,0);}catch(e){}},''')
once(''' gbitem:function(d){recStop();gfFresh(gIdx(d.v));S.inp=null;S.gfList=false;S.gfBasis=false;S.gfPop=true;},''',''' gbitem:function(d){recStop();gfFresh(gIdx(d.v));S.inp=null;S.gfList=false;S.gfBasis=false;S.gfPop=true;try{window.scrollTo(0,0);}catch(e){}},''')
once('''gflist:function(){S.gfList=!S.gfList;},''','''gflist:function(){recStop();S.gfList=!S.gfList;S.gfBasis=false;try{window.scrollTo(0,0);}catch(e){}},''')
once(''' var body=s.k==="rule"?gRule(g):s.k==="part"?gPart(g,g.parts[s.p]):''',''' if(!barMin()&&(window.innerWidth||1000)<600){/* v0.47：スマホ縦では、手順を番号のボタン1行に */
  steps='<div class="gfnum">'+st.map(function(x,i){return '<button class="b sm'+(i===f.step?" on":"")+'" data-a="gstep" data-v="'+i+'" aria-label="'+h(gNm(x))+'"'+(x.color?' style="border-bottom:4px solid '+x.color+'"':"")+'>'+x.no+'</button>';}).join("")+'</div><div class="gfcur"><b>'+s.no+' '+gNm(s)+'</b>　<span class="dim">'+(S.ui==="en"&&s.suben?h(s.suben):fu(s.sub))+'</span></div>';}
 var body=s.k==="rule"?gRule(g):s.k==="part"?gPart(g,g.parts[s.p]):''')
# まとめテストの結果から、えらぶ画面へ
once('''<div class="row"><button class="b go" data-a="gtretry">'+LJ("もう一度テストする","Try the check again")+'</button></div>';}''','''<div class="row"><button class="b" data-a="gtretry">'+LJ("もう一度テストする","Try the check again")+'</button><div class="sp"></div><button class="b go" data-a="gflist">🌸 '+LJ("文法をえらぶ画面にもどる","Back to the grammar garden")+'</button></div>';}''')

blk=r'''
/* v0.47 文法の「えらぶ画面」（docs/画面設計.md の 6-1）。花の印・名前・点・できること。練習の手順は出さない */
function gTblHtml(){
 var en=S.ui==="en";
 var rows=GBASIS.map(function(r){
  if(typeof r==="string")return '<tr class="gbsec"><th colspan="6">'+fu(r)+'</th></tr>';
  var ids=r[4].filter(function(id){return GRAM.some(function(g){return g.id===id;});});
  var fm=ids.map(function(id){var x=gFlower(id);return '<span class="gbfm">'+x.mark+'</span>'+(x.best!=null?'<span class="dim gbsc">'+x.best+'/'+x.of+'</span>':"");}).join(" ");
  var bt=ids.length?ids.map(function(id){var g=GRAM[gIdx(id)];return '<button class="b sm" data-a="gbitem" data-v="'+id+'">'+(en&&g.en?h(g.en):fu(g.title))+' ▶</button>';}).join(" "):'<span class="dim">'+LJ("これから","Coming")+'</span>';
  return '<tr><td class="gbno">'+r[0]+'</td><td class="gbfc">'+fm+'</td><td>'+fu(r[1])+'</td><td class="en gbex">'+fu(r[2])+'</td><td class="gbst">'+h(r[3])+'</td><td>'+bt+'</td></tr>';}).join("");
 return '<div class="card gbwrap"><table class="gbt"><thead><tr><th>No</th><th>'+LJ("花","Flower")+'</th><th>'+LJ("文法","Grammar")+'</th><th>'+LJ("例","Examples")+'</th><th>'+LJ("学年の目安","Stage")+'</th><th>'+LJ("文法フォーカス","Grammar focus")+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<div class="card gbasis"><b>'+LJ("この表について","About this table")+'</b><ul class="gful">'+
  '<li>'+fu("このアプリの文法は、小学校・中学校・高等学校の学習指導要領（外国語）の「文、文構造及び文法事項」をもとに、48の項目に分けています。")+'</li>'+
  '<li>'+fu("表の順番で、土台から積み重ねて学びます。例文は、そこまでに学んだ文法だけで書いています。")+'</li>'+
  '<li>'+fu("学習指導要領は、中学校の文法を学年ごとには決めていません。表の「中1・中2・中3」（中学1年・2年・3年）は、教科書でよくある順番の目安です。")+'</li>'+
  '<li>'+fu("★ は、2017年の改訂で、高等学校から中学校に移った文法です。")+'</li></ul></div>'+
  '<div class="card"><b>'+LJ("もとにした資料","Sources")+'</b><ul class="gful">'+GBASIS_SRC.map(function(x){return '<li><a href="'+x[1]+'" target="_blank" rel="noopener" style="color:var(--kai)">'+fu(x[0])+'</a></li>';}).join("")+'</ul>'+
  '<div class="dim">'+fu("項目の分け方と順番は、このアプリで決めたものです。学習指導要領の文章を写したものではありません。")+'</div></div>';
}
function gBloom(){var b=0,n=0;GRAM_DAN.forEach(function(d){d[2].forEach(function(id){n++;if(gFlower(id).st>=2)b++;});});return [b,n];}
function gChooserHtml(f){
 var en=S.ui==="en",bl=gBloom();
 var back=S.gfBack?'<div class="row"><button class="b go" data-a="gback">◀ '+(en?"Back to the theme":fu("テーマ「"+S.gfBack.name+"」にもどる"))+'</button></div>':"";
 var secs=GRAM_DAN.map(function(d){
  var bt=d[2].map(function(id){var i=gIdx(id),x=GRAM[i],fl=gFlower(id);
   return '<button class="b gfit st'+fl.st+'" data-a="gitem" data-v="'+i+'"><span class="gffl" aria-hidden="true">'+fl.mark+'</span><span class="gfitx"><b>'+(en&&x.en?h(x.en):fu(x.title))+'</b>'+(fl.best!=null?' <span class="lab you">'+fl.best+' / '+fl.of+'</span>':"")+'<br><span class="dim">'+(en?h(x.suben||""):fu(GRAM_CAN[id]||x.sub))+'</span></span></button>';}).join("");
  var soon=d[3].length?'<div class="dim gfsoon">'+LJ("これから作る文法：","Coming: ")+(en?h(d[5].join(", ")):fu(d[3].join("・")))+'</div>':"";
  return '<div class="card gfdan"><div class="gfdh"><span class="lab go gfdl">'+LJ("ステップ","Step ")+d[0]+'</span><b>'+(en?h(d[7]):fu(d[6]))+'</b></div>'+(bt?'<div class="gfgrid">'+bt+'</div>':"")+soon+'</div>';}).join("");
 return back+'<div class="gflist">'+
  '<div class="card gbasis"><b style="font-size:1.3rem">🌸 '+LJ("文法を順に学ぶ","Learn grammar step by step")+'</b>'+
  '<div class="gbsum"><span class="lab you">'+LJ("咲いた花","Flowers in bloom")+'　'+bl[0]+' / '+bl[1]+'</span>　<span class="dim">'+fu("学びたい文法を押してください。まとめテストで8割以上正しいと、花が咲きます。")+'</span></div>'+
  '<div class="gbleg dim">'+GFL_MARK[0]+' '+LJ("まだ","Not yet")+'　'+GFL_MARK[1]+' '+LJ("つぼみ（まとめテストを受けた）","Bud (took the test)")+'　'+GFL_MARK[2]+' '+LJ("花（8割以上）","Flower (80% or more)")+'　'+GFL_MARK[3]+' '+LJ("大きな花（全部正解）","Big flower (all correct)")+'</div></div>'+
  secs+
  '<div class="row"><button class="b" data-a="gftbl" aria-expanded="'+(S.gfTbl?"true":"false")+'">📖 '+LJ("学習指導要領との対応表（学年の目安）","Course of Study map")+(S.gfTbl?" ▴":" ▾")+'</button></div>'+
  (S.gfTbl?gTblHtml():"")+'</div>';
}
/* v0.47 ホーム（docs/画面設計.md の 5）：「何をしたいか」で3つの入口。その下に自分の記録 */
function vHome(){
 var bl=gBloom(),en=S.ui==="en";
 return bar("Sunlit Path",VERSION+(GAS?"":" public"))+'<div class="main"><div class="hm">'+
  '<div class="hmh">'+LJ("何をしますか","What would you like to do?")+'</div>'+
  '<div class="hm3">'+
  '<button class="hb hbx" data-a="go" data-v="themes"><span class="hbi" aria-hidden="true">🗣</span><b>'+LJ("場面で話す","Talk in a situation")+'</b><span class="hbd">'+fu("買い物・道案内・自己紹介など、場面を選んで話す")+'</span><span class="hbm dim">'+THEMES.length+LJ("テーマ"," themes")+'</span></button>'+
  '<button class="hb hbx" data-a="go" data-v="gram"><span class="hbi" aria-hidden="true">🌸</span><b>'+LJ("文法を順に学ぶ","Learn grammar step by step")+'</b><span class="hbd">'+fu("ステップ1から、順番に積み重ねる")+'</span><span class="hbm"><span class="lab you">'+LJ("咲いた花","In bloom")+'　'+bl[0]+' / '+bl[1]+'</span></span></button>'+
  '<button class="hb hbx" data-a="quest"><span class="hbi" aria-hidden="true">🗺</span><b>'+LJ("冒険する","Go on a quest")+'</b><span class="hbd">'+fu("Sunlit Quest：英語で話して、町を進む")+'</span><span class="hbm dim">'+LJ("第1話：湖の町","Episode 1: The lake town")+'</span></button>'+
  '</div>'+
  '<div class="row hmsub"><button class="b" data-a="go" data-v="funcs">🔎 '+LJ("言いたいことからさがす（表現）","Find by what you want to say")+'</button></div>'+
  '<div class="hmh">'+LJ("ノート・記録・辞書","Notes, records, dictionary")+'</div>'+
  '<div class="hmrec">'+
  '<button class="hb hbs" data-a="go" data-v="notes"><b>'+L("h_notes")+'</b>'+fu("気に入った表現・書いた文")+'</button>'+
  '<button class="hb hbs" data-a="go" data-v="mine"><b>'+L("h_mine")+'</b>'+fu("学んだ日・できるようになったこと")+'</button>'+
  '<button class="hb hbs" data-a="go" data-v="rec"><b>'+L("h_rec")+'</b>'+fu("保存した文・書いたもの")+'</button>'+
  '<button class="hb hbs" data-a="go" data-v="dict"><b>'+L("h_dict")+'</b>'+(isB1()?cefrLab()+cefrRows().length.toLocaleString()+'語':'CEFR（A1〜A2）2,557語')+(S.dict?'・はば単 2,500語':"")+'</button>'+
  (S.teacher?'<button class="hb hbs" data-a="go" data-v="teacher"><b>'+L("h_teacher")+'</b>'+fu("生徒の記録を見る")+'</button>':"")+
  '</div></div></div>';
}
'''
B='/* v0.46 中1後半1 ここまで */';k=s.index(B)+len(B)
s=s[:k]+'\n/* v0.47 骨組み ここから */'+blk+'/* v0.47 骨組み ここまで */'+s[k:]
# 前の vHome は、名前を変えて残さない（後ろにあると、そちらが勝つため）
a=s.index('\nfunction vHome(){\n return bar("Sunlit Path",VERSION+(GAS?"":" public"))+\'<div class="main">\'+(GAS?"":');b=s.index('\nfunction ',a+5)
s=s[:a]+s[b:]
assert s.count('function vHome(){')==1

# ---------- 3. 見た目 ----------
once('.bar{display:flex;flex-wrap:wrap;align-items:center;gap:.4rem;padding:.4rem .6rem;background:var(--panel);border-bottom:2px solid var(--line)}','''.bar{display:flex;flex-wrap:nowrap;align-items:center;gap:.5rem;padding:.35rem .6rem;background:var(--panel);border-bottom:2px solid var(--line)}
.bar .b{white-space:nowrap;flex:0 0 auto}.bar .ttl{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1 1 auto;min-width:3.5rem}.bar .ttl small{display:block;font-weight:400;color:var(--dim);overflow:hidden;text-overflow:ellipsis}
.bctl{display:flex;flex-wrap:nowrap;align-items:center;gap:.5rem;flex:0 0 auto}.bgrp{display:inline-flex;align-items:center;gap:.2rem;white-space:nowrap}.blab{font-size:.85rem;margin-right:.1rem}.bpm{min-width:2.4rem;font-weight:700}.brv{min-width:3.2rem;text-align:center;font-variant-numeric:tabular-nums}
.bar.nar{flex-wrap:wrap;gap:.3rem;padding:.3rem .4rem}.bar.nar .ttl{flex:1 1 0}.bar.nar .bctl{flex:1 0 100%;justify-content:space-between;gap:.2rem}.bar.nar .b{padding:.25rem .35rem;min-height:2.3rem;font-size:.92rem}.bar.nar .bpm{min-width:2.1rem}.bar.nar .bgrp{gap:.1rem}
.gfnum{display:flex;flex-wrap:wrap;gap:.3rem;margin:.2rem 0}.gfnum .b{min-width:2.5rem;padding:.3rem .2rem;font-size:1.1rem}.gfcur{margin:.2rem 0 .4rem;line-height:1.5}
@media (max-width:600px){.gfpt{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.3rem}.gfpt .b{padding:.35rem .15rem;font-size:.9rem}.gftop{flex-wrap:wrap}}.bar.nar .blab{display:none}.bar.nar .brv{min-width:2.9rem}
.setov{position:fixed;left:0;top:0;right:0;bottom:0;z-index:9000;background:rgba(0,0,0,.6);overflow:auto;padding:.6rem}.setbox{max-width:44rem;margin:0 auto;background:var(--bg);border:2px solid var(--line);border-radius:1rem;padding:.8rem}.setbox .card{margin:.5rem 0}
.gftop{align-items:center;margin-bottom:.4rem}.gfnow{display:inline-flex;align-items:center;gap:.4rem;font-size:1.1rem}
.gfgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(17rem,1fr));gap:.5rem;margin-top:.4rem}.gfgrid .gfit{width:100%}.gfit.st2,.gfit.st3{border-color:var(--you)}.gfit.st1{border-color:var(--go)}.card.gfdan{border-top:0;padding:.7rem}.card.gfdan .gfdh b{font-size:1.05rem}
.hm{max-width:60rem;margin:0 auto}.hmh{font-weight:700;font-size:1.15rem;margin:.6rem 0 .4rem}.hm3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.7rem}.hbx{display:flex;flex-direction:column;gap:.25rem;min-height:11rem;border-color:var(--go)}.hbi{font-size:2.4rem;line-height:1.1}.hbx b{font-size:1.35rem}.hbd{line-height:1.5}.hbm{margin-top:auto}
.hmsub{margin:.6rem 0}.hmrec{display:grid;grid-template-columns:repeat(auto-fit,minmax(13rem,1fr));gap:.6rem}.hbs{min-height:4.2rem;padding:.6rem .8rem}.hbs b{font-size:1.05rem}
@media (max-width:700px){.hm3{grid-template-columns:1fr}.hbx{min-height:0;display:grid;grid-template-columns:3rem 1fr;column-gap:.6rem;align-items:center}.hbx .hbi{grid-row:1 / span 3}.hbx b,.hbx .hbd,.hbx .hbm{grid-column:2}.gfgrid{grid-template-columns:1fr}}''')
once('var FURI="','var FURI="進む:すすむ|第1話:だい1わ|表現:ひょうげん|辞書:じしょ|語:ご|何をしますか:なにをしますか|場面:ばめん|冒険:ぼうけん|順に:じゅんに|順番:じゅんばん|記録:きろく|設定:せってい|閉じる:とじる|速さ:はやさ|大きさ:おおきさ|太さ:ふとさ|色:いろ|押す:おす|押し:おし|選ん:えらん|選び:えらび|学びたい:まなびたい|作る:つくる|')
s=s.replace('try{window.scrollTo(0,0);}catch(e){}','toTop();')
assert s.count('|た表:たひょう|')==1;s=s.replace('|た表:たひょう|','|くらべた表:くらべたひょう|')
once('function gBloom(){','var TOP_ONCE=false;function toTop(){TOP_ONCE=true;}\nfunction gBloom(){')
once('function restoreScroll(sc){','function restoreScroll(sc){if(TOP_ONCE){TOP_ONCE=false;try{[].forEach.call(document.querySelectorAll(".pane,.main"),function(p){p.scrollTop=0;});window.scrollTo(0,0);}catch(e){}return;}')
s=s.replace('var VERSION="v0.46"','var VERSION="v0.47"')
open(p,'w',encoding='utf-8').write(s)

# ---------- 4. Sunlit Quest：難しさの言葉 ----------
q='/home/claude/sunlit-path/quest.html'
t=open(q,encoding='utf-8').read()
assert 'var VERSION="v0.2"' in t
old='var LEVELS=[["a1","A1 まで","be動詞・{一般動詞|いっぱんどうし}"],["a2","A2 まで","{疑問詞|ぎもんし}（Where・What）・{過去形|かこけい}・There is・can"],["b1","B1 まで","{準備中|じゅんびちゅう}"],["b2","B2 まで","{準備中|じゅんびちゅう}"]];'
assert old in t
t=t.replace(old,'var LEVELS=[["a1","やさしい{会話|かいわ}","{短|みじか}い{文|ぶん}で{答|こた}える。{自分|じぶん}のことを{言|い}う"],["a2","たずねる{会話|かいわ}","{相手|あいて}にたずねる。{前|まえ}にしたことを{言|い}う"],["b1","くわしい{会話|かいわ}","{準備中|じゅんびちゅう}"],["b2","{意見|いけん}を{言|い}う{会話|かいわ}","{準備中|じゅんびちゅう}"]];')
a="style=\"text-align:left\"><b>'+o[1]+'</b>"
assert t.count(a)==1;t=t.replace(a,"style=\"text-align:left\"><b>'+J(o[1])+'</b>")
a='''<span class="lv">'+(S.set.lv==="a2"?"A2":"A1")+'</span>'''
assert t.count(a)==1;t=t.replace(a,'''<span class="lv">'+(S.set.lv==="a2"?"たずねる":"やさしい")+'</span>''')
t=t.replace('var VERSION="v0.2"','var VERSION="v0.2.1"')
open(q,'w',encoding='utf-8').write(t)
print('ok')
