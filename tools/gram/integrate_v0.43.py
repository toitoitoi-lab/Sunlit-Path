import re
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
src=open('/home/claude/sunlit-path/tools/gram/base_v0.43.js',encoding='utf-8').read().strip()
extra=r'''
GRAM.push(G_BE);GRAM.push(G_GV);
/* 前に学んだこと → ここで増えること（しくみのいちばん上に出す。docs/文法カリキュラム.md の「積み重ねの流れ」） */
var GRAM_PREV={
 modal:[["前に学んだこと","一般動詞の文（I play rugby.）：主語 ＋ 動詞。"],["ここで増えること","動詞の前に can・will などを置いて、「できる」「するつもり」などの気持ちを足します。後ろの動詞は原形のままです（He can play.）。"]],
 inf:[["前に学んだこと","一般動詞の文（I like music.）：動詞の後ろに「何を」。"],["ここで増えること","「to ＋ 動詞の原形」で、「～すること」（I like to cook.）や「～するために」（I go to the park to play soccer.）を言えます。"]],
 pas:[["前に学んだこと","be動詞の文（This is a car.）：主語 ＋ be動詞。"],["ここで増えること","be動詞の後ろに過去分詞を置いて、「～される」を言えます（This car is made in Japan.）。"]],
 pp:[["前に学んだこと","受け身で使った過去分詞（made・written）と、過去の文（I played tennis.）。"],["ここで増えること","have ＋ 過去分詞で、「過去から今までつながっていること」（もう～した・～したことがある・ずっと～している）を言えます。この have に「持っている」の意味はありません。"]],
 ppc:[["前に学んだこと","現在完了（have ＋ 過去分詞）と、～ing の形（I am playing.）。"],["ここで増えること","have been ＋ ～ing で、「前から今まで、動作がずっと続いている」ことを言えます（I have been studying for two hours.）。"]],
 ptc:[["前に学んだこと","受け身で使った過去分詞（made・written）と、～ing の形。"],["ここで増えること","分詞を名詞の前や後ろに置いて、「どんな人・物か」を説明できます（a sleeping baby / a car made in Japan）。"]]};
GRAM.forEach(function(g){if(GRAM_PREV[g.id])g.prev=GRAM_PREV[g.id];});
/* 文法項目の一覧の並び：段の番号・名前・できている文法（id）・これから作るもの・英語の名前 */
var GRAM_DAN=[
 [1,"土台",["be","gv"],["たずねる文","三人称単数","名詞の数","命令文と Let's"],"Foundation",["Question words","He plays","Nouns and numbers","Commands and Let's"]],
 [2,"時",["modal"],["進行形","過去形"],"Time",["Progressive","Past tense"]],
 [3,"場所と物",[],["There is / are と前置詞"],"Places and things",["There is / are, prepositions"]],
 [4,"つなぐ",["inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"]],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"]],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[]],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"]],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"]]];
function gIdx(id){var i=0;GRAM.forEach(function(g,k){if(g.id===id)i=k;});return i;}
var EMO_RE=null;try{EMO_RE=new RegExp("^((?:\\p{Extended_Pictographic}\\uFE0F?)+)\\s*","u");}catch(e){EMO_RE=null;}
function gJa(t){t=t||"";var m=EMO_RE?EMO_RE.exec(t):null;return m?'<span class="gfemo" aria-hidden="true">'+m[1]+'</span>'+fu(t.slice(m[0].length)):fu(t);}
function gfListHtml(f){
 return '<div class="gflist">'+GRAM_DAN.map(function(d){
  var bt=d[2].map(function(id){var i=gIdx(id),x=GRAM[i],lg=S.gflog&&S.gflog[id];
   return '<button class="b'+(i===f.g?" on":"")+'" data-a="gitem" data-v="'+i+'"><b>'+(S.ui==="en"&&x.en?h(x.en):fu(x.title))+'</b>'+(lg&&lg.best!=null?' <span class="lab you">✓ '+lg.best+' / '+x.test.length+'</span>':"")+'　<span class="dim">'+(S.ui==="en"&&x.suben?h(x.suben):fu(x.sub))+'</span></button>';}).join("");
  var soon=d[3].length?'<span class="dim gfsoon">'+LJ("これから：","Coming: ")+(S.ui==="en"?h(d[5].join(", ")):fu(d[3].join("・")))+'</span>':"";
  return '<div class="gfdan"><div class="gfdh"><span class="lab go gfdl">'+d[0]+' '+LJ(d[1],d[4])+'</span>'+soon+'</div>'+(bt?'<div class="row">'+bt+'</div>':"")+'</div>';}).join("")+'</div>';
}
'''
A='/* v0.43 土台 ここから */';B='/* v0.43 土台 ここまで */'
blk=A+'\n'+src+extra+B
if A in s:
    s=re.sub(re.escape(A)+'.*?'+re.escape(B),lambda m:blk,s,flags=re.S)
else:
    K='/* v0.42 分詞 ここまで */';k=s.index(K)+len(K);s=s[:k]+'\n'+blk+s[k:]
def once(a,b):
    global s
    if b in s:return
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
once(' inf:{en:"To-infinitives"',' be:{en:"Be-verb sentences and pronouns",suben:"I am, You are, He is / She is, This is, We are / They are",sortQen:"Which one goes in ( )?",parts:{"I・you":"I am ~ / You are ~","he・she":"He is ~ / She is ~ / This is ~","we・they":"We are ~ / They are ~"},comps:["am, are, or is","Statements, questions, negatives"]},\n gv:{en:"General verb sentences",suben:"I like ~, I don\'t ~, Do you ~?",sortQen:"Which one goes in ( )?",parts:{"する":"I like ~ / I play ~","しない":"I don\'t ~ (negative)","たずねる":"Do you ~? (questions and answers)"},comps:["Be-verbs vs. general verbs","How to make negatives and questions"]},\n inf:{en:"To-infinitives"')
# しくみ：前に学んだこと
once('''<span class="dim">'+fu(g.formNote)+'</span></div>'+
  '<div class="card" style="line-height:1.7">'+fu(g.intro)+'</div>'+''','''<span class="dim">'+fu(g.formNote)+'</span></div>'+
  (g.prev?'<div class="card gfprev">'+g.prev.map(function(r,i){return '<div><span class="lab '+(i?"go":"rev")+'">'+fu(r[0])+'</span> '+fu(r[1])+'</div>';}).join("")+'</div>':"")+
  '<div class="card" style="line-height:1.7">'+fu(g.intro)+'</div>'+''')
# 選ぶ問い：日本語の頭の絵を大きく
once('''+fu(qt)+'</button><div class="dim">'+fu(q[1])+'</div>'+
  '<div class="tiles rqc">''','''+fu(qt)+'</button><div class="dim">'+gJa(q[1])+'</div>'+
  '<div class="tiles rqc">''')
# 一覧
a=s.index(''' var items=back+(S.gfList?'<div class="row gflist">'+GRAM.map(''') if "gfListHtml(f):\"\")" not in s else -1
if a>=0:
    e=s.index('\n',a); s=s[:a]+''' var items=back+(S.gfList?gfListHtml(f):"");'''+s[e:]
once(' if(!S.gf||S.gf.pt==null)gfFresh(0);',' if(!S.gf||S.gf.pt==null)gfFresh(gIdx("be"));')
once('@media (prefers-reduced-motion:reduce){.gflist,.gflb.pop{animation:none}}','''@media (prefers-reduced-motion:reduce){.gflist,.gflb.pop{animation:none}}
.gfdan{padding:.4rem 0;border-top:1px dashed var(--line)}.gfdan:first-child{border-top:0}.gfdh{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;margin-bottom:.25rem}.gfdl{min-width:9.5em;text-align:center}.gfsoon{font-size:.85rem}
.gfemo{font-size:2.2rem;line-height:1.1;margin-right:.35rem;vertical-align:middle}.gfprev{line-height:1.9}''')
once('[/現在完了/,"pp"]];','[/現在完了/,"pp"],[/現在形|一般動詞/,"gv"]];')
once('fu("1つの文法を集中して練習する（現在完了・現在完了進行形・助動詞・to不定詞・受け身・分詞）")','fu("1つの文法を集中して練習する（be動詞・一般動詞から、順番に積み重ねる）")')
once('var TL_DIS={','var TL_DIS={am:["are","is"],are:["am","is"],is:["am","are"],"don\'t":["not","aren\'t"],do:["are","is"],like:["am"],play:["am"],')
s=s.replace('var VERSION="v0.42"','var VERSION="v0.43"')
open(p,'w',encoding='utf-8').write(s)
print('ok')
