# git の index.html（v0.50 の作業中。文法を足す前）に対して1回だけ実行する
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
src=open('/home/claude/sunlit-path/tools/gram/chu1c_v0.50.js',encoding='utf-8').read().strip()
def once(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
A='/* v0.50 中1後半2 ここから */';B='/* v0.50 中1後半2 ここまで */';K='/* v0.46 中1後半1 ここまで */';assert A not in s
extra='''
[G_PAST2,G_PASTPROG,G_THERE].forEach(function(g){GRAM.push(g);});
'''
k=s.index(K)+len(K);s=s[:k]+'\n'+A+'\n'+src+extra+B+s[k:]
assert s.index(B)<s.index('var GRAM_EN=')
# 一覧（いま使っている GRAM_DAN）
once(''' [2,"時・気持ち",["past1","can","prog","modal"],["過去形（否定・疑問）","過去進行形"],"Time and mood",["Past tense (negatives, questions)","Past progressive"],"したこと、今していること、できることを言う","Say what you did, what you are doing, and what you can do"],
 [3,"場所と物",[],["There is / are と前置詞"],"Places and things",["There is / are, prepositions"],"どこに何があるかを言う","Say where things are"],
 [4,"つなぐ",["ing1","inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"],"好きなこと、したいことを言う。文と文をつなぐ","Say what you like and want to do; join sentences"],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"],"くらべて言う。「～される」を言う","Compare things; say what is done"],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[],"今までの経験や、ずっと続いていることを言う","Talk about experiences and things that continue"],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"],"人や物を、くわしく説明する","Describe people and things in detail"],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"],"「もし～なら」を言う","Say \\"if ...\\""],
 [9,"高校の発展"''',''' [2,"時・気持ち",["past1","can","prog","modal","past2","pastprog"],[],"Time and mood",[],"したこと、今していること、していたこと、できることを言う","Say what you did, what you are doing, what you were doing, and what you can do"],
 [3,"場所と物",["there"],[],"Places and things",[],"どこに何があるかを言う","Say where things are"],
 [4,"つなぐ",["ing1","inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"],"好きなこと、したいことを言う。文と文をつなぐ","Say what you like and want to do; join sentences"],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"],"くらべて言う。「～される」を言う","Compare things; say what is done"],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[],"今までの経験や、ずっと続いていることを言う","Talk about experiences and things that continue"],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"],"人や物を、くわしく説明する","Describe people and things in detail"],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"],"「もし～なら」を言う","Say \\"if ...\\""],
 [9,"高校の発展"''')
once('''var GRAM_CAN={be:"自分や人のことを「～です」と言える",''','''var GRAM_CAN={past2:"したこと・しなかったことを言える。「～しましたか」とたずねられる",pastprog:"そのとき、していたことを言える",there:"どこに何があるかを言える・たずねられる",be:"自分や人のことを「～です」と言える",''')
once('''GBASIS.forEach(function(r){if(typeof r==="string")return;if(r[0]===9)r[4]=["he3"];if(r[0]===10)r[4]=["noun"];if(r[0]===11)r[4]=["prog"];});''','''GBASIS.forEach(function(r){if(typeof r==="string")return;if(r[0]===9)r[4]=["he3"];if(r[0]===10)r[4]=["noun"];if(r[0]===11)r[4]=["prog"];if(r[0]===12)r[4]=["past1","past2"];if(r[0]===13)r[4]=["pastprog"];if(r[0]===15||r[0]===17)r[4]=["there"];});''')
once(''' past1:{en:"First past forms (went, ate, was)"''',''' past2:{en:"Past tense (negatives, questions)",suben:"I played ~. I didn't ~. Did you ~? We were ~.",sortQen:"Which one goes in ( )?",parts:{"した":"I played ~. / I went ~.","しなかった":"I didn't ~. / I wasn't ~.","たずねる":"Did you ~? / Were you ~?"},comps:["Now vs. before","did vs. was / were"]},
 pastprog:{en:"Past progressive (was ~ing)",suben:"I was ~ing. He wasn't ~ing. Were you ~ing?",sortQen:"Which one goes in ( )?",parts:{"していた":"I was ~ing.","していなかった":"I wasn't ~ing.","たずねる":"Were you ~ing?"},comps:["did vs. was doing","am ~ing vs. was ~ing"]},
 there:{en:"There is / are, prepositions",suben:"There is a ~. There aren't any ~. Is there a ~? in / on / under",sortQen:"Which one goes in ( )?",parts:{"ある":"There is ~. / There are ~.","ない・たずねる":"There isn't ~. / Is there ~?","どこに":"in / on / under / next to"},comps:["There is vs. There are","There is a ~. vs. The ~ is ..."]},
 past1:{en:"First past forms (went, ate, was)"''')
once('var FORM_EN={','var FORM_EN={"ed を付ける":"Add -ed","y を i にかえて ed":"y → ied","be動詞の過去":"Past of be","今・いつものこと":"Now / habit","そのときしていたこと":"At that time","主語が you / we / they":"Subject: you / we / they","した（過去形）":"Did (past)","していた（過去進行形）":"Was doing (past progressive)","1つのとき":"One","2つ以上のとき":"Two or more","短くした形":"Short form","some を使う":"With some","否定の文（1つ）":"Negative (one)","否定の文（2つ以上）":"Negative (two or more)","疑問の文と答え方":"Question and answer","中に・上に・下に":"in / on / under","そばに・近くに":"by / near","となりに・前に・後ろに":"next to / in front of / behind","A と B の間に":"between A and B","初めて話に出す物（何があるか）":"New thing (what is there)","もう分かっている物（どこにあるか）":"Known thing (where it is)",')
# テーマや Quest の「文法」の名前から、この文法フォーカスへ行けるように（先に書いたものが先に当たる）
once('var GRAM_LINK=[[/三人称|三単現/,"he3"],','var GRAM_LINK=[[/過去進行形/,"pastprog"],[/There is|There are/i,"there"],[/過去形の(否定|疑問)|Did you|didn\'t|was → were|were/,"past2"],[/三人称|三単現/,"he3"],')
open(p,'w',encoding='utf-8').write(s)
print('ok')
