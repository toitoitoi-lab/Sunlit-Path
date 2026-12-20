import re
# git の index.html（v0.45）に対して1回だけ実行する
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
assert 'var VERSION="v0.45"' in s
src=open('/home/claude/sunlit-path/tools/gram/chu1b_v0.46.js',encoding='utf-8').read().strip()
extra=r'''
[G_HE3,G_NOUN,G_PROG].forEach(function(g){GRAM.push(g);});
/* 一覧の並び：[ステップの番号, 段の名前, できている文法, これから, 段の英語名, これからの英語名, できること, できることの英語] */
GRAM_DAN=[
 [1,"土台",["be","gv","wh","imp","pron","he3","noun"],[],"Foundation",[],"自分や身の回りのことを、短い文で言う・たずねる","Say and ask simple things about yourself and people around you"],
 [2,"時・気持ち",["past1","can","prog","modal"],["過去形（否定・疑問）","過去進行形"],"Time and mood",["Past tense (negatives, questions)","Past progressive"],"したこと、今していること、できることを言う","Say what you did, what you are doing, and what you can do"],
 [3,"場所と物",[],["There is / are と前置詞"],"Places and things",["There is / are, prepositions"],"どこに何があるかを言う","Say where things are"],
 [4,"つなぐ",["ing1","inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"],"好きなこと、したいことを言う。文と文をつなぐ","Say what you like and want to do; join sentences"],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"],"くらべて言う。「～される」を言う","Compare things; say what is done"],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[],"今までの経験や、ずっと続いていることを言う","Talk about experiences and things that continue"],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"],"人や物を、くわしく説明する","Describe people and things in detail"],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"],"「もし～なら」を言う","Say \"if ...\""]];
/* 文法ごとの「できること」（一覧に出す。生徒に見せる言葉） */
var GRAM_CAN={be:"自分や人のことを「～です」と言える",gv:"好きなこと・することを言える",wh:"「何・どこ・いつ・誰・どう」とたずねられる",imp:"「～して」「～しよう」と言える",pron:"「彼の」「彼を」のように言いかえられる",he3:"友達や家族がすることを言える",noun:"数を言える・「いくつ」とたずねられる",
 past1:"したことと、感想を言える",can:"できること・できないことを言える",prog:"今していることを言える",modal:"お願い・予定・「～したほうがいい」を言える",
 ing1:"好きなこと・得意なことを言える",inf:"「～したい」「～するために」を言える",pas:"「～される」を言える",pp:"経験や、もうしたことを言える",ppc:"ずっと続けていることを言える",ptc:"人や物を、くわしく説明できる"};
GBASIS.forEach(function(r){if(typeof r==="string")return;if(r[0]===9)r[4]=["he3"];if(r[0]===10)r[4]=["noun"];if(r[0]===11)r[4]=["prog"];});
/* 花：まとめテストの一番よかった点で決まる。0 まだ・1 つぼみ（受けた）・2 花（8割以上）・3 大きな花（全問正解） */
var GFL_MARK=["・","🌱","🌸","🌻"];
function gFlower(id){var g=GRAM[gIdx(id)],lg=S.gflog&&S.gflog[id],best=lg&&lg.best!=null?lg.best:null,n=g.test.length,st=0;
 if(best!=null){var r=best/Math.max(1,lg.of||n);st=r>=1?3:r>=0.8?2:1;}
 return {st:st,mark:GFL_MARK[st],best:best,of:(lg&&lg.of)||n};}
/* 学校版：サーバーにある自分の一番よかった点を受け取る（gramreport.gs の getGramBest。入っていなければ何もしない） */
var GB_ASKED=false;
function gBestAsk(){if(!GAS||GB_ASKED)return;GB_ASKED=true;
 try{google.script.run.withSuccessHandler(function(r){if(!r)return;var ch=false;S.gflog=S.gflog||{};
   Object.keys(r).forEach(function(id){var x=r[id];if(!x||!x.of)return;var l=S.gflog[id]=S.gflog[id]||{};var cur=l.best!=null?l.best/Math.max(1,l.of||x.of):-1;if(x.best/x.of>cur){l.best=x.best;l.of=x.of;l.n=Math.max(l.n||0,x.n||1);ch=true;}});
   if(ch){store();if(S.view==="gram"||S.view==="home")render();}}).withFailureHandler(function(){}).getGramBest();}catch(e){}}
function gfListHtml(f){
 var en=S.ui==="en";
 return '<div class="gflist"><div class="row"><button class="b sm" data-a="gbasis">🌸 '+LJ("文法の花だん（自分の達成度）","My grammar garden")+'</button></div>'+GRAM_DAN.map(function(d){
  var bt=d[2].map(function(id){var i=gIdx(id),x=GRAM[i],fl=gFlower(id);
   return '<button class="b gfit'+(i===f.g?" on":"")+'" data-a="gitem" data-v="'+i+'"><span class="gffl" aria-hidden="true">'+fl.mark+'</span><span class="gfitx"><b>'+(en&&x.en?h(x.en):fu(x.title))+'</b>'+(fl.best!=null?' <span class="lab you">'+fl.best+' / '+fl.of+'</span>':"")+'<br><span class="dim">'+(en?h(x.suben||""):fu(GRAM_CAN[id]||x.sub))+'</span></span></button>';}).join("");
  var soon=d[3].length?'<div class="dim gfsoon">'+LJ("これから：","Coming: ")+(en?h(d[5].join(", ")):fu(d[3].join("・")))+'</div>':"";
  return '<div class="gfdan"><div class="gfdh"><span class="lab go gfdl">'+LJ("ステップ","Step ")+d[0]+'</span><b>'+(en?h(d[7]):fu(d[6]))+'</b></div>'+(bt?'<div class="row">'+bt+'</div>':"")+soon+'</div>';}).join("")+'</div>';
}
function gBasisHtml(){
 var en=S.ui==="en",bloom=0,have=0;
 var garden=GRAM_DAN.map(function(d){
  var fl=d[2].map(function(id){var x=gFlower(id);have++;if(x.st>=2)bloom++;var g=GRAM[gIdx(id)];
   return '<button class="gbfl st'+x.st+'" data-a="gbitem" data-v="'+id+'" aria-label="'+h(g.title)+'"><span class="gbfm" aria-hidden="true">'+x.mark+'</span><span class="gbfn">'+(en&&g.en?h(g.en):fu(g.title))+'</span></button>';}).join("");
  return '<div class="gbrow"><div class="gbrh"><span class="lab go">'+LJ("ステップ","Step ")+d[0]+'</span> <span class="dim">'+(en?h(d[7]):fu(d[6]))+'</span></div><div class="gbfls">'+(fl||'<span class="dim">'+LJ("これから作ります","Coming")+'</span>')+'</div></div>';}).join("");
 var rows=GBASIS.map(function(r){
  if(typeof r==="string")return '<tr class="gbsec"><th colspan="6">'+fu(r)+'</th></tr>';
  var ids=r[4].filter(function(id){return GRAM.some(function(g){return g.id===id;});});
  var fm=ids.map(function(id){var x=gFlower(id);return '<span class="gbfm">'+x.mark+'</span>'+(x.best!=null?'<span class="dim gbsc">'+x.best+'/'+x.of+'</span>':"");}).join(" ");
  var bt=ids.length?ids.map(function(id){var g=GRAM[gIdx(id)];return '<button class="b sm" data-a="gbitem" data-v="'+id+'">'+(en&&g.en?h(g.en):fu(g.title))+' ▶</button>';}).join(" "):'<span class="dim">'+LJ("これから","Coming")+'</span>';
  return '<tr><td class="gbno">'+r[0]+'</td><td class="gbfc">'+fm+'</td><td>'+fu(r[1])+'</td><td class="en gbex">'+fu(r[2])+'</td><td class="gbst">'+h(r[3])+'</td><td>'+bt+'</td></tr>';}).join("");
 return '<div class="row"><button class="b go" data-a="gbasis">◀ '+LJ("文法フォーカスにもどる","Back to Grammar focus")+'</button></div>'+
  '<div class="card gbasis"><b style="font-size:1.2rem">🌸 '+LJ("文法の花だん（自分の達成度）","My grammar garden")+'</b>'+
  '<div class="gbsum"><span class="lab you">'+LJ("咲いた花","Flowers in bloom")+'　'+bloom+' / '+have+'</span>　<span class="dim">'+fu("まとめテストで8割以上正しいと、花が咲きます。")+'</span></div>'+
  '<div class="gbleg dim">'+GFL_MARK[0]+' '+LJ("まだ","Not yet")+'　'+GFL_MARK[1]+' '+LJ("つぼみ（まとめテストを受けた）","Bud (took the test)")+'　'+GFL_MARK[2]+' '+LJ("花（8割以上）","Flower (80% or more)")+'　'+GFL_MARK[3]+' '+LJ("大きな花（全部正解）","Big flower (all correct)")+'</div>'+
  garden+'</div>'+
  '<div class="card gbasis"><b>📖 '+LJ("学習指導要領との対応表","How the grammar follows the Course of Study")+'</b>'+
  '<div class="dim">'+fu("どの文法が、学校のどの段階の内容かを表にしています。花の印は、上の花だんと同じです。")+'</div></div>'+
  '<div class="card gbwrap"><table class="gbt"><thead><tr><th>No</th><th>'+LJ("花","Flower")+'</th><th>'+LJ("文法","Grammar")+'</th><th>'+LJ("例","Examples")+'</th><th>'+LJ("学年の目安","Stage")+'</th><th>'+LJ("文法フォーカス","Grammar focus")+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<div class="card gbasis"><b>'+LJ("この表について","About this table")+'</b><ul class="gful">'+
  '<li>'+fu("このアプリの文法は、小学校・中学校・高等学校の学習指導要領（外国語）の「文、文構造及び文法事項」をもとに、48の項目に分けています。")+'</li>'+
  '<li><b>'+fu("文法フォーカス")+'</b>：'+fu("表の順番で、土台から積み重ねて学びます。例文は、そこまでに学んだ文法だけで書いています。")+'</li>'+
  '<li><b>'+fu("テーマで学ぶ")+'</b>：'+fu("場面に合わせて、必要な文法をそのつど使います。文法の練習が必要になったら、文法フォーカスへ行けます。")+'</li>'+
  '<li><b>Sunlit Quest</b>：'+fu("文法フォーカスで学んだ言い方を、話の中で使います。")+'</li>'+
  '<li>'+fu("学習指導要領は、中学校の文法を学年ごとには決めていません。表の「中1・中2・中3」（中学1年・2年・3年）は、教科書でよくある順番の目安です。")+'</li>'+
  '<li>'+fu("★ は、2017年の改訂で、高等学校から中学校に移った文法です。")+'</li></ul></div>'+
  '<div class="card"><b>'+LJ("もとにした資料","Sources")+'</b><ul class="gful">'+GBASIS_SRC.map(function(x){return '<li><a href="'+x[1]+'" target="_blank" rel="noopener" style="color:var(--kai)">'+fu(x[0])+'</a></li>';}).join("")+'</ul>'+
  '<div class="dim">'+fu("項目の分け方と順番は、このアプリで決めたものです。学習指導要領の文章を写したものではありません。")+'</div></div>';
}
'''
A='/* v0.46 中1後半1 ここから */';B='/* v0.46 中1後半1 ここまで */'
K='/* v0.45 中1前半 ここまで */';assert A not in s
k=s.index(K)+len(K);s=s[:k]+'\n'+A+'\n'+src+extra+B+s[k:]
assert s.index(B)<s.index('var GRAM_EN=')
def once(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
once(' wh:{en:"Question words"',''' he3:{en:"Third person -s (He plays ~.)",suben:"He plays ~. She doesn't ~. Does he ~?",sortQen:"Which one goes in ( )?",parts:{"する":"He plays ~.","しない":"He doesn't ~.","たずねる":"Does he ~?"},comps:["Which subjects take -s?","How to add -s"]},
 noun:{en:"Nouns and numbers",suben:"a dog, two dogs, some / any, How many ~?",sortQen:"Which one goes in ( )?",parts:{"1つ":"a / an (one)","2つ以上":"two dogs (plurals)","いくつ":"How many ~? / some, any"},comps:["a or an","some or any"]},
 prog:{en:"Present progressive",suben:"I am ~ing. He isn't ~ing. Are you ~ing?",sortQen:"Which one goes in ( )?",parts:{"している":"I am ~ing.","していない":"I am not ~ing.","たずねる":"Are you ~ing?"},comps:["Habits vs. right now","like ~ing vs. be ~ing"]},
 wh:{en:"Question words"''')
once('var FORM_EN={','var FORM_EN={"短くしない形":"Full form","主語が I":"Subject: I","es を付ける動詞":"Verbs with -es","形が変わる動詞":"Irregular verbs","a ＋ 名詞":"a + noun","an ＋ 名詞":"an + noun","the ＋ 名詞":"the + noun","a を付けないとき":"No a","1つ":"One","2つ以上":"Two or more","es を付ける名詞":"Nouns with -es","形が変わる名詞":"Irregular nouns","数をたずねる":"Asking how many","いくつか（some）":"some","1つもない（any）":"any","いつものこと":"Habit","今していること":"Right now","主語が we / they":"Subject: we / they",')
# 文法フォーカスを開いたら、サーバーの点を受け取る
once(''' if(!S.gf||S.gf.pt==null)gfFresh(gIdx("be"));''',''' if(!S.gf||S.gf.pt==null)gfFresh(gIdx("be"));gBestAsk();''')
# まとめテストの記録に、問いの数（of）も残す
once('''l.last=ok;l.best=Math.max(l.best||0,ok);l.n=(l.n||0)+1;store();''','''l.last=ok;if(l.best==null||ok/Math.max(1,n)>=l.best/Math.max(1,l.of||n)){l.best=ok;l.of=n;}l.n=(l.n||0)+1;store();''')
# ホームのボタン
once('''<b>📖 '+LJ("文法の対応表","Grammar map")+'</b>'+fu("学習指導要領（小学校〜高校）と、このアプリの文法の対応")+'</button>'+''','''<b>🌸 '+LJ("文法の花だん","My grammar garden")+'</b>'+fu("文法フォーカスの達成度と、学習指導要領との対応表")+'</button>'+''')
once('.gbwrap{overflow-x:auto;','''.gfit{display:flex;align-items:center;gap:.5rem;text-align:left}.gffl{font-size:1.6rem;line-height:1;min-width:1.7rem;text-align:center}.gfitx{line-height:1.5}.gfsoon{margin-top:.25rem}
.gbsum{margin:.4rem 0}.gbleg{font-size:.9rem;margin-bottom:.5rem;line-height:1.8}.gbrow{border-top:1px dashed var(--line);padding:.45rem 0}.gbrh{margin-bottom:.3rem}.gbfls{display:flex;flex-wrap:wrap;gap:.4rem}
.gbfl{font:inherit;color:var(--tx);background:var(--panel2);border:2px solid var(--line);border-radius:.8rem;padding:.35rem .5rem;min-width:5.6rem;max-width:9rem;display:flex;flex-direction:column;align-items:center;gap:.15rem;cursor:pointer}.gbfl.st2,.gbfl.st3{border-color:var(--you)}.gbfl.st1{border-color:var(--go)}
.gbfm{font-size:1.7rem;line-height:1.1}.gbfl .gbfn{font-size:.8rem;line-height:1.3;text-align:center}.gbfc{white-space:nowrap}.gbfc .gbfm{font-size:1.3rem}.gbsc{font-size:.8rem;margin-left:.15rem}
.gbwrap{overflow-x:auto;''')
once('var GRAM_LINK=[[/疑問詞/,"wh"],','var GRAM_LINK=[[/三人称|三単現/,"he3"],[/複数形|How many/i,"noun"],[/進行形/,"prog"],[/疑問詞/,"wh"],')
once('var FURI="','var FURI="身の回り:みのまわり|確か:たしか|お風呂:おふろ|台:だい|猫:ねこ|読:よ|泳:およ|内容:ないよう|表に:ひょうに|印:しるし|花だん:かだん|達成度:たっせいど|咲い:さい|咲き:さき|花:はな|全部正解:ぜんぶせいかい|正解:せいかい|8割:8わり|以上:いじょう|受け:うけ|')
s=s.replace('var VERSION="v0.45"','var VERSION="v0.46"')
open(p,'w',encoding='utf-8').write(s)
print('ok')
