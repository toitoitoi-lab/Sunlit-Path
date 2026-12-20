import re
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
src=open('/home/claude/sunlit-path/tools/gram/chu1a_v0.45.js',encoding='utf-8').read().strip()
extra=r'''
[G_WH,G_IMP,G_PRON,G_CAN,G_PAST1,G_ING1].forEach(function(g){GRAM.push(g);});
GRAM_DAN=[
 [1,"土台",["be","gv","wh","imp","pron"],["三人称単数","名詞の数"],"Foundation",["He plays","Nouns and numbers"]],
 [2,"時・気持ち",["past1","can","modal"],["進行形","過去形"],"Time and mood",["Progressive","Past tense"]],
 [3,"場所と物",[],["There is / are と前置詞"],"Places and things",["There is / are, prepositions"]],
 [4,"つなぐ",["ing1","inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"]],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"]],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[]],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"]],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"]]];
/* 文法の対応表（学習指導要領の「文、文構造及び文法事項」をもとにした48項目。docs/文法カリキュラム.md と同じ番号）
   [番号, 文法, 例, 段階, 文法フォーカスの id] ／ 文字だけの行は区切り */
var GBASIS=[
 "A　小学校で慣れ、中学1年で整理する",
 [1,"be動詞の文","I am Ken. This is my bag.","小→中1",["be"]],
 [2,"一般動詞の文","I like music. Do you play soccer?","小→中1",["gv"]],
 [3,"疑問詞の疑問文","What do you like? Where is ～?","小→中1",["wh"]],
 [4,"命令文、Let's","Open the door. Don't run. Let's go.","小→中1",["imp"]],
 [5,"代名詞","he・his・him、we・our・us","小→中1",["be","pron"]],
 [6,"can","I can swim. Can you ～?","小→中1",["can"]],
 [7,"過去形（よく使うもの）","I went to ～. It was fun.","小→中1",["past1"]],
 [8,"動名詞（よく使うもの）","I like playing tennis.","小→中2",["ing1"]],
 "B　中学1年",
 [9,"三人称単数現在","He plays tennis. Does she ～?","中1",[]],
 [10,"名詞の複数形・数","two dogs、some・any、How many ～?","中1",[]],
 [11,"現在進行形","I am studying now.","中1",[]],
 [12,"過去形（規則・不規則）、be動詞の過去","I played ～. I didn't ～. We were ～.","中1",[]],
 [13,"過去進行形","I was watching TV then.","中1〜中2",[]],
 [14,"which・whose、or の疑問文","Which do you like, A or B?","中1",[]],
 [15,"There is / are","There is a park near here.","中1〜中2",[]],
 [16,"未来（will・be going to）","I will ～. I'm going to ～.","中1〜中2",["modal"]],
 [17,"前置詞（場所・時）","in・on・at・under・by・for","中1〜",[]],
 [18,"感嘆文 ★","What a nice day! How cute!","中1",[]],
 "C　中学2年",
 [19,"助動詞（must・have to・should・may・could）","You should ～. May I ～?","中2",["modal"]],
 [20,"接続詞（when・if・because・that）","I think that ～. If it rains, ～.","中2",[]],
 [21,"to不定詞","I want to ～. something to drink","中2",["inf"]],
 [22,"動名詞","I enjoy cooking. Reading is fun.","中2",[]],
 [23,"文の形（look・give・call）","You look happy. I gave him a book.","中2",[]],
 [24,"比較","taller than、the tallest、as tall as","中2",[]],
 [25,"受け身","English is spoken ～.","中2〜中3",["pas"]],
 [26,"It is … (for 人) to ～","It is fun to learn English.","中2",["inf"]],
 [27,"疑問詞＋to","how to ～、what to ～","中2〜中3",["inf"]],
 [28,"be＋形容詞＋that節 ★","I'm glad that you came.","中2〜中3",[]],
 "D　中学3年",
 [29,"現在完了","I have just finished. Have you ever ～?","中3",["pp"]],
 [30,"現在完了進行形 ★","I have been studying for two hours.","中3",["ppc"]],
 [31,"tell・want＋人＋to ～","I want you to come.","中3",[]],
 [32,"原形不定詞（let・help・make） ★","Let me try. Help me carry this.","中3",[]],
 [33,"間接疑問","I know what he wants.","中3",[]],
 [34,"分詞（名詞を説明する）","the boy playing ～、a car made in ～","中3",["ptc"]],
 [35,"関係代名詞","the boy who ～、the book (that) I read","中3",[]],
 [36,"仮定法の基本 ★","I wish I could fly. If I were you, ～.","中3",[]],
 "E　高等学校",
 [37,"時制と相の発展","had finished、will have finished","高",[]],
 [38,"助動詞の発展","must have been、should have done","高",[]],
 [39,"不定詞の発展","too … to、enough to、seem to","高",[]],
 [40,"動名詞の発展","my going there、having done","高",[]],
 [41,"分詞構文","Walking along the street, I ～.","高",[]],
 [42,"関係代名詞の発展","whose、what、前置詞＋which","高",[]],
 [43,"関係副詞","the place where ～、the day when ～","高",[]],
 [44,"接続詞の発展","although、while、unless、so that","高",[]],
 [45,"仮定法の発展","If I had known, ～. as if","高",[]],
 [46,"比較の発展","the 比較級, the 比較級","高",[]],
 [47,"受け身の発展","is being built、has been used","高",[]],
 [48,"文の工夫","強調（It is … that）、無生物主語、話法","高",[]]];
var GBASIS_SRC=[
 ["文部科学省「外国語の言語材料」の学校段階別一覧表（小学校・中学校・高等学校をくらべた表。学習指導要領解説の付録）","https://www.mext.go.jp/content/1407196_27_1.pdf"],
 ["文部科学省「中学校学習指導要領（平成29年告示）解説 外国語編」","https://www.mext.go.jp/content/20210531-mxt_kyoiku01-100002608_010.pdf"],
 ["文部科学省「高等学校学習指導要領（平成30年告示）解説 外国語編 英語編」","https://www.mext.go.jp/content/1407073_09_1_2.pdf"]];
function gBasisHtml(){
 var done=0,all=0,rows=GBASIS.map(function(r){
  if(typeof r==="string")return '<tr class="gbsec"><th colspan="5">'+fu(r)+'</th></tr>';
  all++;var ids=r[4].filter(function(id){return GRAM.some(function(g){return g.id===id;});});if(ids.length)done++;
  var bt=ids.length?ids.map(function(id){var g=GRAM[gIdx(id)];return '<button class="b sm" data-a="gbitem" data-v="'+id+'">'+(S.ui==="en"&&g.en?h(g.en):fu(g.title))+' ▶</button>';}).join(" "):'<span class="dim">'+LJ("これから","Coming")+'</span>';
  return '<tr><td class="gbno">'+r[0]+'</td><td>'+fu(r[1])+'</td><td class="en gbex">'+fu(r[2])+'</td><td class="gbst">'+h(r[3])+'</td><td>'+bt+'</td></tr>';}).join("");
 return '<div class="row"><button class="b go" data-a="gbasis">◀ '+LJ("文法フォーカスにもどる","Back to Grammar focus")+'</button></div>'+
  '<div class="card gbasis"><b style="font-size:1.2rem">📖 '+LJ("文法の順番の根拠（学習指導要領との対応表）","Where the grammar order comes from")+'</b>'+
  '<ul class="gful">'+
  '<li>'+fu("このアプリの文法は、小学校・中学校・高等学校の学習指導要領（外国語）の「文、文構造及び文法事項」をもとに、48の項目に分けています。")+'</li>'+
  '<li><b>'+fu("文法フォーカス")+'</b>：'+fu("下の表の順番で、土台から積み重ねて学びます。例文は、そこまでに学んだ文法だけで書いています。")+'</li>'+
  '<li><b>'+fu("テーマで学ぶ")+'</b>：'+fu("場面に合わせて、必要な文法をそのつど使います。文法の練習が必要になったら、文法フォーカスへ行けます。")+'</li>'+
  '<li><b>Sunlit Quest</b>：'+fu("文法フォーカスで学んだ言い方を、話の中で使います。")+'</li>'+
  '<li>'+fu("学習指導要領は、中学校の文法を学年ごとには決めていません。表の「中1・中2・中3」（中学1年・2年・3年）は、教科書でよくある順番の目安です。")+'</li>'+
  '<li>'+fu("★ は、2017年の改訂で、高等学校から中学校に移った文法です。")+'</li></ul>'+
  '<div><span class="lab you">'+LJ("文法フォーカスがある項目","Items with a Grammar focus unit")+'　'+done+' / '+all+'</span></div></div>'+
  '<div class="card gbwrap"><table class="gbt"><thead><tr><th>No</th><th>'+LJ("文法","Grammar")+'</th><th>'+LJ("例","Examples")+'</th><th>'+LJ("段階","Stage")+'</th><th>'+LJ("文法フォーカス","Grammar focus")+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>'+
  '<div class="card"><b>'+LJ("もとにした資料","Sources")+'</b><ul class="gful">'+GBASIS_SRC.map(function(x){return '<li><a href="'+x[1]+'" target="_blank" rel="noopener" style="color:var(--kai)">'+fu(x[0])+'</a></li>';}).join("")+'</ul>'+
  '<div class="dim">'+fu("項目の分け方と順番は、このアプリで決めたものです。学習指導要領の文章を写したものではありません。")+'</div></div>';
}
'''
A='/* v0.45 中1前半 ここから */';B='/* v0.45 中1前半 ここまで */'
blk=A+'\n'+src+extra+B
if A in s:
    s=re.sub(re.escape(A)+'.*?'+re.escape(B),lambda m:blk,s,flags=re.S)
else:
    K='/* v0.43 土台 ここまで */';k=s.index(K)+len(K);s=s[:k]+'\n'+blk+s[k:]
assert s.index(B)<s.index('var GRAM_EN='),'GRAM_EN order'
assert s.index(B)<s.index('GRAM.forEach(function(g){g.parts.forEach(function(p){p.color=GCV'),'GCV order'
def once(a,b):
    global s
    if b in s:return
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
# 英語の表示
once(' be:{en:"Be-verb sentences and pronouns"',''' wh:{en:"Question words",suben:"What, Where, When, Who, How",sortQen:"Which one goes in ( )?",parts:{"What":"What","Where":"Where","When":"When","Who":"Who","How":"How"},comps:["Which question word?","is or do after the question word?","Yes / No answers vs. content answers"]},
 imp:{en:"Commands and Let's",suben:"Open ~. Please ~. Don't ~. Let's ~.",sortQen:"Which one matches the Japanese?",parts:{"して":"Open ~. / Please ~.","しないで":"Don't ~.","しよう":"Let's ~."},comps:["Statements vs. commands","Please, Don't, Let's"]},
 pron:{en:"Pronouns (he, his, him ...)",suben:"I, my, me / he, his, him / she, her / we, our, us / they, their, them",sortQen:"Which one goes in ( )?",parts:{"～は":"he, she, it, we, they (subject)","～の":"my, your, his, her, our, their","～を":"me, him, her, it, us, them"},comps:["Three forms","Two uses of her"]},
 can:{en:"can",suben:"I can ~. I can't ~. Can you ~?",sortQen:"Which one goes in ( )?",parts:{"できる":"I can ~.","できない":"I can't ~.","たずねる":"Can you ~?"},comps:["Plain sentences vs. can","Ability vs. requests"]},
 past1:{en:"First past forms (went, ate, was)",suben:"I went to ~. I ate ~. I saw ~. It was ~.",sortQen:"Which one goes in ( )?",parts:{"行った":"I went to ~.","食べた・見た":"I ate ~. / I saw ~. / I had ~.","だった":"It was ~."},comps:["Now vs. before","Verb forms (now → before)"]},
 ing1:{en:"like ~ing",suben:"I like ~ing. I enjoy ~ing. I'm good at ~ing.",sortQen:"Which one goes in ( )?",parts:{"好き":"I like ~ing.","楽しむ":"I enjoy ~ing.","得意":"I'm good at ~ing."},comps:["like + noun vs. like + ~ing","How to add ing"]},
 be:{en:"Be-verb sentences and pronouns"''')
once('var FORM_EN={"普通の文":"Statement",','var FORM_EN={"be動詞の文":"With a be-verb","一般動詞の文":"With a general verb","What ＋ 名詞":"What + noun","出身をたずねる":"Asking where someone is from","答え方（日・月）":"Answers (day, month)","答え方（時）":"Answers (time)","1人をたずねる":"About one person","2人以上をたずねる":"About two or more","Who is ＋ 名詞":"Who is + noun","様子をたずねる":"Asking how things are","やり方をたずねる":"Asking how to do","How old（何歳）":"How old","命令文":"Command","ていねいに":"Polite","be動詞のとき":"With a be-verb","否定の命令文":"Negative command","さそう文":"Invitation","答え方（はい）":"Answer (yes)","答え方（いいえ）":"Answer (no)","場所や時を足す":"Add place or time","男の人1人 → he":"One man → he","女の人1人 → she":"One woman → she","物1つ → it":"One thing → it","2人以上・2つ以上 → they":"Two or more → they","私の → my":"my","彼の → his":"his","彼女の → her":"her","私たちの → our":"our","私を → me":"me","彼を → him":"him","それを → it":"it","彼らを → them":"them","もとの形":"Full form","but でつなぐ":"Join with but","疑問詞を付ける":"With a question word","お願いする":"Request","今のこと":"Now","前のこと":"Before","時を足す":"Add time","誰かといっしょに":"With someone","I のとき":"With I","物・人のとき":"With things or people","みんなで":"Together","普通の文":"Statement",')
# 自分の文：質問する・言ってみる形（o[4]）
once('''<b>'+LJ("答えの型（3つの言い方）","Answer patterns (3 ways)")+'</b>''','''<b>'+(o[4]==="ask"?LJ("質問の型（3つの言い方）","Question patterns (3 ways)"):o[4]==="say"?LJ("言い方の型（3つの言い方）","Patterns (3 ways)"):LJ("答えの型（3つの言い方）","Answer patterns (3 ways)"))+'</b>''')
once('''<span class="dim">'+LJ("Kai の答え：","Kai's answer: ")+'</span>''','''<span class="dim">'+(o[4]?LJ("Kai の例：","Kai's example: "):LJ("Kai の答え：","Kai's answer: "))+'</span>''')
once('''+LJ("「～」には自分のことを入れます。","Put your own words in ～.")+''','''+(o[4]?LJ("「～」には言葉を入れます。","Put words in ～."):LJ("「～」には自分のことを入れます。","Put your own words in ～."))+''')
# 対応表のページ
once(''' return bb+'<div class="main"><div class="route gfwrap">'+items+steps+'<div class="gfbody">'+body+'</div></div></div>';''',''' return bb+'<div class="main"><div class="route gfwrap">'+(S.gfBasis?gBasisHtml():items+steps+'<div class="gfbody">'+body+'</div>')+'</div></div>';''')
once(''' gitem:function(d){recStop();gfFresh(+d.v);S.inp=null;S.gfList=false;S.gfPop=true;},''',''' gitem:function(d){recStop();gfFresh(+d.v);S.inp=null;S.gfList=false;S.gfPop=true;S.gfBasis=false;},
 gbasis:function(){recStop();S.gfBasis=!S.gfBasis;S.gfList=false;try{window.scrollTo(0,0);}catch(e){}},
 gbitem:function(d){recStop();gfFresh(gIdx(d.v));S.inp=null;S.gfList=false;S.gfBasis=false;S.gfPop=true;},
 gbasisgo:function(){recStop();S.view="gram";S.hw.full=false;S.gfBasis=true;S.gfList=false;},''')
once('''go:function(d){if(d.v==="gram"&&S.view!=="gram")S.gfList=true;S.view=d.v;''','''go:function(d){S.gfBasis=false;if(d.v==="gram"&&S.view!=="gram")S.gfList=true;S.view=d.v;''')
once(''' return '<div class="gflist">'+GRAM_DAN.map(''',''' return '<div class="gflist"><div class="row"><button class="b sm" data-a="gbasis">📖 '+LJ("文法の順番の根拠（学習指導要領との対応表）","Where the grammar order comes from")+'</button></div>'+GRAM_DAN.map(''')
once('''fu("1つの文法を集中して練習する（be動詞・一般動詞から、順番に積み重ねる）")+'</button>'+''','''fu("1つの文法を集中して練習する（be動詞・一般動詞から、順番に積み重ねる）")+'</button>'+
  '<button class="hb" data-a="gbasisgo"><b>📖 '+LJ("文法の対応表","Grammar map")+'</b>'+fu("学習指導要領（小学校〜高校）と、このアプリの文法の対応")+'</button>'+''')
once('.gfemo{font-size:2.2rem;','''.gbwrap{overflow-x:auto;padding:.4rem}.gbt{border-collapse:collapse;width:100%;min-width:34rem}.gbt th,.gbt td{border:1px solid var(--line);padding:.35rem .5rem;text-align:left;vertical-align:top;line-height:1.5}.gbt thead th{background:var(--panel2)}.gbsec th{background:var(--onbg);color:var(--go)}.gbno{text-align:right;white-space:nowrap}.gbst{white-space:nowrap}.gbex{font-size:.95rem}.gbasis .gful{line-height:1.8}
.gfemo{font-size:2.2rem;''')
once('var GRAM_LINK=[[/分詞/,"ptc"],','var GRAM_LINK=[[/疑問詞/,"wh"],[/命令文|Let\'s/i,"imp"],[/代名詞/,"pron"],[/\\bcan\\b/i,"can"],[/過去形/,"past1"],[/動名詞|～ing/,"ing1"],[/分詞/,"ptc"],')
if '文法事項:ぶんぽうじこう' not in s:
    once('var FURI="','var FURI="文法事項:ぶんぽうじこう|校外学習:こうがいがくしゅう|学年:がくねん|た表:たひょう|事項:じこう|教科書:きょうかしょ|学ぶ:まなぶ|下の表:したのひょう|表の:ひょうの|相の:そうの|学習指導要領:がくしゅうしどうようりょう|指導要領:しどうようりょう|高等学校:こうとうがっこう|小学校:しょうがっこう|中学校:ちゅうがっこう|中学:ちゅうがく|根拠:こんきょ|対応表:たいおうひょう|対応:たいおう|一覧表:いちらんひょう|入口:いりぐち|金曜日:きんようび|日曜日:にちようび|曜日:ようび|放課後:ほうかご|元気:げんき|始:はじ|取:と|走:はし|洗:あら|閉:し|遅:おく|触:さわ|恥ずかし:はずかし|行こ:いこ|行っ:いっ|行け:いけ|行く:いく|廊下:ろうか|変わ:かわ|変え:かえ|返:かえ|持:も|決ま:きま|決め:きめ|匹:ひき|遊:あそ|両方:りょうほう|終:お|美し:うつくし|晴れ:はれ|重ね:かさね|踊:おど|構造:こうぞう|及び:および|項目:こうもく|積み重ね:つみかさね|学ん:まなん|学び:まなび|書い:かい|目安:めやす|改訂:かいてい|移っ:うつっ|段階:だんかい|慣れ:なれ|整理:せいり|感嘆文:かんたんぶん|時制:じせい|発展:はってん|構文:こうぶん|前置詞:ぜんちし|比較級:ひかくきゅう|強調:きょうちょう|無生物主語:むせいぶつしゅご|話法:わほう|資料:しりょう|文部科学省:もんぶかがくしょう|解説:かいせつ|付録:ふろく|平成:へいせい|告示:こくじ|外国語編:がいこくごへん|英語編:えいごへん|夕食の後:ゆうしょくのあと|その後:そのあと|後の:あとの|後に:あとに|')
s=s.replace('var VERSION="v0.44"','var VERSION="v0.45"')
open(p,'w',encoding='utf-8').write(s)
print('ok')
