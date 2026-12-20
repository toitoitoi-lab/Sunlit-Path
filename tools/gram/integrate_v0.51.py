# git の index.html（v0.50.1）に対して1回だけ実行する
p='/home/claude/sunlit-path/index.html'
s=open(p,encoding='utf-8').read()
assert 'var VERSION="v0.50.1"' in s
src=open('/home/claude/sunlit-path/tools/gram/chu2a_v0.51.js',encoding='utf-8').read().strip()
def once(a,b):
    global s
    assert s.count(a)==1,(a[:70],s.count(a)); s=s.replace(a,b)
A='/* v0.51 中2の1 ここから */';B='/* v0.51 中2の1 ここまで */';K='/* v0.50 中1後半2 ここまで */';assert A not in s
k=s.index(K)+len(K);s=s[:k]+'\n'+A+'\n'+src+'\n[G_CONJ,G_GER,G_SVO].forEach(function(g){GRAM.push(g);});\n'+B+s[k:]
assert s.index(B)<s.index('var GRAM_EN=')
once(''' [4,"つなぐ",["ing1","inf"],["接続詞","動名詞","文の形"],"Connecting",["Conjunctions","Gerunds","Sentence patterns"],"好きなこと、したいことを言う。文と文をつなぐ","Say what you like and want to do; join sentences"],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"],"くらべて言う。「～される」を言う","Compare things; say what is done"],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[],"今までの経験や、ずっと続いていることを言う","Talk about experiences and things that continue"],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"],"人や物を、くわしく説明する","Describe people and things in detail"],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"],"「もし～なら」を言う","Say \\"if ...\\""],
 [9,"高校の発展"''',''' [4,"つなぐ",["ing1","inf","conj","ger","svo"],[],"Connecting",[],"好きなこと、したいことを言う。文と文をつなぐ。人に物をあげる・見せると言う","Say what you like and want to do; join sentences; say you give or show something to someone"],
 [5,"くらべる・される",["pas"],["比較"],"Comparing / passive",["Comparison"],"くらべて言う。「～される」を言う","Compare things; say what is done"],
 [6,"今までのこと",["pp","ppc"],[],"Up to now",[],"今までの経験や、ずっと続いていることを言う","Talk about experiences and things that continue"],
 [7,"くわしく言う",["ptc"],["関係代名詞","間接疑問"],"Describing",["Relative pronouns","Indirect questions"],"人や物を、くわしく説明する","Describe people and things in detail"],
 [8,"もしも",[],["仮定法の基本"],"If",["Basic subjunctive"],"「もし～なら」を言う","Say \\"if ...\\""],
 [9,"高校の発展"''')
once('var GRAM_CAN={past2:','var GRAM_CAN={conj:"理由や「～のとき」「もし～なら」を足して言える",ger:"「～すること」を主語にしたり、お礼や提案に使ったりできる",svo:"「～に見える」「人に物をあげる」「A を B と呼ぶ」を言える",past2:')
once('if(r[0]===15||r[0]===17)r[4]=["there"];});','if(r[0]===15||r[0]===17)r[4]=["there"];if(r[0]===20)r[4]=["conj"];if(r[0]===22)r[4]=["ing1","ger"];if(r[0]===23)r[4]=["svo"];});')
once(' past2:{en:"Past tense (negatives, questions)"',''' conj:{en:"Conjunctions (and, when, because, if)",suben:"A and B. When ~, ... / ... because ~. / If ~, ... / I think (that) ~.",sortQen:"Which one goes in ( )?",parts:{"つなぐ":"and / but / so / or","とき・理由":"when ~ / because ~","もし・と思う":"if ~ / I think (that) ~"},comps:["because vs. so","when vs. if"]},
 ger:{en:"Gerunds (~ing = doing)",suben:"I finished ~ing. ~ing is fun. Thank you for ~ing.",sortQen:"Which one goes in ( )?",parts:{"楽しむ・やめる":"enjoy / finish / stop ~ing","主語にする":"~ing is ...","前置詞の後":"Thank you for ~ing. / How about ~ing?"},comps:["enjoy ~ing vs. want to ~","The verb after a ~ing subject"]},
 svo:{en:"Sentence patterns (look, give, call)",suben:"You look happy. Kai gave me a book. We call him Ken.",sortQen:"Which one goes in ( )?",parts:{"見える・なる":"look / sound / become ~","あげる・見せる":"give / show + person + thing","呼ぶ・する":"call A B / make A B"},comps:["look + adjective vs. look at + noun","give me a book vs. give a book to me"]},
 past2:{en:"Past tense (negatives, questions)"''')
FE={"and（そして・～と）":"and","but（しかし）":"but","so（だから）":"so","or（それとも・～か）":"or","when を前に置く":"when first","when を後ろに置く":"when second","because（理由）":"because (reason)","Why に答える":"Answering Why","if を前に置く":"if first","if を後ろに置く":"if second","I think that ～":"I think that ~","that を言わない形":"Without that","because ＋ 理由":"because + reason","so ＋ 結果":"so + result","when（～のとき）":"when","if（もし～なら）":"if","enjoy ～ing":"enjoy ~ing","finish ～ing":"finish ~ing","stop ～ing":"stop ~ing","～ing が主語":"~ing as subject","～ing ＋ 言葉が主語":"~ing phrase as subject","Thank you for ～ing.":"Thank you for ~ing.","How about ～ing?":"How about ~ing?","be interested in ～ing":"be interested in ~ing","before / after ～ing":"before / after ~ing","後ろが ～ing の動詞":"Verbs + ~ing","後ろが to ～ の動詞":"Verbs + to ~","主語が ～ing":"Subject: ~ing","主語が複数形の名詞":"Subject: plural noun","look ＋ 形容詞":"look + adjective","sound ＋ 形容詞":"sound + adjective","feel / get ＋ 形容詞":"feel / get + adjective","become ＋ 名詞・形容詞":"become + noun / adjective","give ＋ 人 ＋ 物":"give + person + thing","to を使う言いかえ":"With to","buy ＋ 人 ＋ 物":"buy + person + thing","for を使う言いかえ":"With for","call ＋ 人 ＋ 呼び名":"call + person + name","make ＋ 人 ＋ 形容詞":"make + person + adjective","name ＋ A ＋ 名前":"name + A + name","look at ＋ 名詞":"look at + noun","人 ＋ 物":"person + thing","物 ＋ to ＋ 人":"thing + to + person"}
import json
once('var FORM_EN={','var FORM_EN={'+','.join(json.dumps(k,ensure_ascii=False)+':'+json.dumps(v,ensure_ascii=False) for k,v in FE.items())+',')
once('var GRAM_LINK=[[/過去進行形/,"pastprog"],','var GRAM_LINK=[[/接続詞|because|\\bwhen\\b|\\bif\\b/i,"conj"],[/動名詞/,"ger"],[/文の形|SVOO|SVOC|SVC/,"svo"],[/過去進行形/,"pastprog"],')
s=s.replace('var VERSION="v0.50.1"','var VERSION="v0.51"')
open(p,'w',encoding='utf-8').write(s)
open('/home/claude/sunlit-path/version.json','w').write('{\n  "version": "0.51",\n  "updated": "2026-12-21"\n}\n')
r=open('/home/claude/sunlit-path/README.md',encoding='utf-8').read();assert '- Version: v0.50.1 public' in r;open('/home/claude/sunlit-path/README.md','w',encoding='utf-8').write(r.replace('- Version: v0.50.1 public','- Version: v0.51 public'))
g='/home/claude/sunlit-path/tools/gramreport.gs';t=open(g,encoding='utf-8').read()
a="['ing1', 'like ～ing', 4], ['inf', 'to不定詞', 4],";assert t.count(a)==1
t=t.replace(a,a+" ['conj', '接続詞', 4], ['ger', '動名詞', 4], ['svo', '文の形', 4],").replace(' * Sunlit Path 文法の達成表 v0.50（gramreport）',' * Sunlit Path 文法の達成表 v0.51（gramreport）').replace(' * v0.50：表の列に',' * v0.51：表の列に、接続詞・動名詞・文の形を足した。\n * v0.50：表の列に')
open(g,'w',encoding='utf-8').write(t)
print('ok')
