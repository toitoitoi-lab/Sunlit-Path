# sounds.html v0.4 に対して1回だけ実行する：グループ3〜7（30の音）を足す
import sys,json,re,os
os.chdir('/home/claude/adv');sys.path.insert(0,'/home/claude/adv');sys.path.insert(0,'/home/claude/snd5');sys.path.insert(0,'/home/claude/work_sounds/g2_tools')
from content import *
import ruby,mouth
ruby.FIX.update({'角・クラクション':'つの・くらくしょん','角':'かど','足（1本）':'あし（1ぽん）','歯ぐき':'はぐき','上あご':'うわあご','一人':'ひとり','1つ':'1つ','上の歯':'うえのは','数える':'かぞえる','数・番号':'かず・ばんごう','外へ':'そとへ','上へ':'うえへ','川':'かわ','東':'ひがし','西':'にし','南':'みなみ','北':'きた','点・指':'てん・ゆび','油':'あぶら','土':'つち','文字の文':'もじのぶん','下のくちびる':'したのくちびる','下に':'したに','物・こと':'もの・こと','岩':'いわ','旗':'はた','道':'みち','音が':'おとが','音です':'おとです','音を':'おとを','音は':'おとは','音から':'おとから','音':'おと','真ん中':'まんなか','上に':'うえに','角・':'つの・','毛':'け','次の':'つぎの','紙':'かみ','羊':'ひつじ','魚':'さかな','船':'ふね','店':'みせ','皿':'さら','箱':'はこ','円（お金）':'えん（おかね）','2つ':'2つ','本）':'ほん）','電車':'でんしゃ','生まれた':'うまれた','決して':'けっして','章':'しょう','上':'うえ'})
for k in('足（1本）','円（お金）','角・クラクション','角・','点・指','数・番号','1つ','2つ','本）','文字の文','物・こと'):ruby.FIX.pop(k,None)
ruby.FK=sorted(ruby.FIX,key=len,reverse=True);cv=ruby.conv
p='/home/claude/sunlit-path/sounds.html';s=open(p,encoding='utf8').read();assert 'var VERSION="v0.4";' in s
def once(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:80],s.count(a));s=s.replace(a,b)
J=lambda x:json.dumps(x,ensure_ascii=False)
once('var VERSION="v0.4";','var VERSION="v0.5";')
ids=['g','o','u','l','f','b','ai','j','oa','ie','ee','or','z','w','ng','v','oo','ooL','y','x','ch','sh','th','thV','qu','ou','oi','ue','er','ar'];assert set(ids)==set(R)==set(M)==set(L)==set(Wr)
lab=lambda c:{'ooL':'oo','thV':'th'}.get(c,c)
def seg(w):return w.split('-') if '-' in w else list(w)
rd={};wd={};ls={}
for i in ids:
    ws=[x.split(':') for x in R[i].split('|')];d={''.join(map(lab,seg(w))):(w,j) for w,j in ws}
    rd[i]=ws;wd[i]=[d[x] for x in Wr[i].split()]
    ls[i]=[]
    for x in L[i].split('|'):
        a=x.split(' ');ls[i].append([a[0],a[1],int(a[2]),a[3:]])
w=lambda x:'W(%s,%s)'%(J(x[0]),J(cv(x[1])))
key=lambda i:i if len(i)<9 else i
def addto(anchor_start,txt):
    """var X={ … }; の終わりに足す"""
    global s
    i=s.index(anchor_start);j=s.index('};\n',i);s=s[:j]+',\n'+txt+s[j:]
addto('var READ={','  /* グループ3〜7（v0.5）。ooL＝長い oo、thV＝にごる th（画面には oo・th と出す） */\n'+',\n'.join('  %s:[%s]'%(i,','.join(map(w,rd[i]))) for i in ids))
addto('var WRITE={',',\n'.join('  %s:[%s]'%(i,','.join(map(w,wd[i]))) for i in ids))
addto('var LISTEN={',',\n'.join('  %s:%s'%(i,J(ls[i])) for i in ids))
addto('var MOUTH={',',\n'.join('  %s:%s'%(i,J(cv(M[i]))) for i in ids))
addto('var MVOICE={',','.join('%s:%s'%(i,'true' if V[i] else 'false') for i in ids))
once('function mouthSvg(id){','/* v0.5 グループ3〜7の図（作り方は同じ）。図がない音は、説明だけを出す */\n'+'\n'.join('MPER[%s]=%s;'%(J(k),J(mouth.conv(f)[0])) for k,f in FIG.items())+'\nfunction mouthSvg(id){')
once('NOFIG[id]||"この{音|おと}は、{口|くち}の{中|なか}の{図|ず}がありません。{口|くち}の{形|かたち}は、{次|つぎ}に{言|い}う{音|おと}で{変|か}わります。"','NOFIG[id]||(id==="h"?"この{音|おと}は、{口|くち}の{中|なか}の{図|ず}がありません。{口|くち}の{形|かたち}は、{次|つぎ}に{言|い}う{音|おと}で{変|か}わります。":"この{音|おと}は、{口|くち}の{中|なか}の{図|ず}がありません。{先生|せんせい}の{口|くち}の{動|うご}きを{見|み}て、まねをします。")')
# 音の一覧・名前
once('["z","w","ng","v","oo","oo"]','["z","w","ng","v","oo","ooL"]');once('["y","x","ch","sh","th","th"]','["y","x","ch","sh","th","thV"]')
once('var NGRP=2;','var NGRP=7;')
once('var ORDER=GROUPS[0].concat(GROUPS[1]);','var ORDER=[].concat.apply([],GROUPS);')
once('function letters(id){return LETTERS[id]||[id];}','''/* v0.5 同じつづりで音が2つある物：ooL＝長い oo、thV＝にごる th。画面に出す文字は lab、見分ける言葉は SUBL */
var LAB={ooL:"oo",thV:"th"},SUBL={oo:"{短|みじか}い",ooL:"{長|なが}い",th:"{息|いき}だけ",thV:"{声|こえ}あり"};
function lab(id){return LAB[id]||id;}
function nameH(id){return '<span class="ltr">'+h(lab(id))+'</span>'+(SUBL[id]?'<span class="subl">（'+J(SUBL[id])+'）</span>':"");}
function letters(id){return LETTERS[id]||[lab(id)];}''')
once('function tiles(id){var o=[];learned(id).forEach(function(x){graphs(x).forEach(function(g){o.push(g);});});return o;}','function tiles(id){var o=[];learned(id).forEach(function(x){graphs(x).forEach(function(g){g=lab(g);if(o.indexOf(g)<0)o.push(g);});});return o;}')
once('return [seg.join(""),seg,ja];}','return [seg.map(lab).join(""),seg,ja];}')
once('if(seg.join("")!==w)return;','if(seg.map(lab).join("")!==w)return;')
# 画面に出す所
once("bar(h(id),true)","bar(h(lab(id))+(SUBL[id]?'<span class=\"subl\"> '+J(SUBL[id])+'</span>':\"\"),true)")
once("""'<div class="msg ok">🌸 「<span class="ltr">'+h(id)+'</span>」'""","""'<div class="msg ok">🌸 「'+nameH(id)+'」'""")
once("""'「<span class="ltr">'+h(ORDER[i+1])+'</span>」▶</button>'""","""'「'+nameH(ORDER[i+1])+'」▶</button>'""")
once("""style="width:54px">'+h(cont)+'</span><div style="flex:1;min-width:0"><b><span class="ltr">'+h(cont)+'</span> '""","""style="width:54px">'+h(lab(cont))+'</span><div style="flex:1;min-width:0"><b>'+nameH(cont)+' '""")
once("""' aria-label="'+h(s)+'">'+h(s)+'<small>'+(ul?mark(s):"🔒")+'</small></button>'""","""' aria-label="'+h(lab(s))+(SUBL[s]?" "+SUBL[s].replace(/\\{([^|]+)\\|[^}]+\\}/g,"$1"):"")+'">'+h(lab(s))+(SUBL[s]?'<span class="subl">'+J(SUBL[s])+'</span>':"")+'<small>'+(ul?mark(s):"🔒")+'</small></button>'""")
once("""data-a="ph">🔊 <span class="ltr">'+h(id)+'</span> '""","""data-a="ph">🔊 '+nameH(id)+' '""")
once("""<div class="big ltr">'+h(list[i])+'</div>'""","""<div class="big ltr">'+h(lab(list[i]))+'</div>'+(SUBL[list[i]]?'<div style="text-align:center">'+J(SUBL[list[i]])+'</div>':"")""")
once("""<span class="ltr" style="font-size:1.4rem">'+h(id)+'</span></button>""","""<span class="ltr" style="font-size:1.4rem">'+h(lab(id))+'</span>'+(SUBL[id]?' <span class="subl">'+J(SUBL[id])+'</span>':"")+'</button>""")
once("""<span class="ch ltr">'+h(c)+'</span>""","""<span class="ch ltr">'+h(lab(c))+'</span>""")
once('.snd small{','.subl{font-size:12px;line-height:1.15;font-weight:400;font-family:inherit}\n.snd small{')
once('bad[k]=T.put[k]!==c;','bad[k]=T.put[k]!==lab(c);')
once('if(phKey(T.put[k])!==phKey(c))same=false;','if(phKey(T.put[k])!==phKey(lab(c)))same=false;')
once('tile:function(d){var n=WRITE[S.id][T.i][1].length,bi=T.bad.indexOf(true);','tile:function(d){var sg=WRITE[S.id][T.i][1],n=sg.length,bi=T.bad.indexOf(true),tg=sg[bi>=0?bi:T.put.length],pv=tg&&lab(tg)===d.v?tg:d.v;/* oo・th は、その単語の音で鳴らす */')
once('T.msg="";playPh(d.v,true);}/*','T.msg="";playPh(pv,true);}/*');once('T.msg="";playPh(d.v,true);}},','T.msg="";playPh(pv,true);}},')
# ほかの言葉
once('グループ 1・2 の 12 の{音|おと}','42 の{音|おと}')
once("'<div class=\"wrap\">';\n var sm=","'<div class=\"wrap\"><div class=\"mnote\" role=\"note\">🔊 '+J(\"{文字|もじ}の{音|おと}は、{現在|げんざい}は{機械音|きかいおん}ですが、{肉声|にくせい}の{音|おと}に、{順次|じゅんじ}{変更|へんこう}していきます。\")+'</div>';\n var sm=")
once('.subl{','.mnote{border:1.5px solid var(--acc);border-radius:.7rem;padding:.4rem .6rem;margin:0 0 .5rem;font-size:.95rem}\n.subl{')
i=s.index("+'　'+J(\"{文字|もじ}の{音|おと}は、{今|いま}は{機械|きかい}で");j=s.index("+'</div></div>'",i);s=s[:i]+s[j:]
# 母音の音（声の機械で作った音。短い・長い）
c=json.load(open('/home/claude/snd5/clips.json'))
once('var AC=null,NB=null;','''/* v0.5 母音の音：音声合成ソフト eSpeak NG（アメリカ英語）で、1つの音だけを作った物。CLIP[音]=[短い, 長い]（mp3）、CLD＝長さ（秒）。子音は、下の PH で作る */
var CLIP=%s;
var CLD=%s,CLB={};
function clipLoad(a){if(CLB.on)return;CLB.on=true;Object.keys(CLIP).forEach(function(k){CLIP[k].forEach(function(b,i){try{var s=atob(b),u=new Uint8Array(s.length);for(var q=0;q<s.length;q++)u[q]=s.charCodeAt(q);var r=a.decodeAudioData(u.buffer,function(x){CLB[k+i]=x;},function(){});if(r&&r.catch)r.catch(function(){});}catch(e){}});});}
function clipPlay(a,b,t){var s=a.createBufferSource(),g=a.createGain();g.gain.value=1.1;s.buffer=b;s.connect(g);g.connect(a.destination);s.start(t);}
var AC=null,NB=null;'''%(json.dumps(c['c'],separators=(',',':')),json.dumps(c['d'],separators=(',',':'))))
once('try{AC=new C();}catch(e){return null;}}','try{AC=new C();}catch(e){return null;}clipLoad(AC);}')
once('var a=ac();if(!a||!PH[id])return 0.3;try{','var a=ac();if(!a)return 0.3;var cb=CLB[id+(slow!==false?1:0)];if(cb){try{clipPlay(a,cb,a.currentTime+0.03+(at||0));return cb.duration;}catch(e){}}if(!PH[id])return 0.3;try{')
once('if(REC[id])return 0.6;var d=PHD[id];','if(REC[id])return 0.6;if(CLD[id])return CLD[id][slow?1:0];var d=PHD[id];')
once('o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*0.9,t+dur);','f0=f0*0.88;/* 母音の音と高さをそろえる */o.frequency.setValueAtTime(f0,t);o.frequency.linearRampToValueAtTime(f0*0.9,t+dur);')
once('b.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+0.03);}\nfunction burst','b.connect(g);g.connect(a.destination);s.start(t);s.stop(t+dur+0.03);}\nfunction burst')
once('voiced(a,t,d,[420,1250,1600],[1,0.5,0.4],128,0.55);return d;}};','''voiced(a,t,d,[420,1250,1600],[1,0.5,0.4],128,0.55);return d;},
 /* v0.5 グループ3〜7の子音。母音の音は CLIP を使う（下の oo〜ar は、CLIP が使えないときの代わり） */
 ng:function(a,t,slow){var d=slow?0.45:0.26;voiced(a,t,d,[250,1100,2100],[1,0.1,0.05],125,0.6);return d;},
 v:function(a,t,slow){var d=slow?0.48:0.28;voiced(a,t,d,[250,1100,2200],[1,0.14,0.05],125,0.34);fric(a,t,d,1200,7000,0.05);return d;},
 thV:function(a,t,slow){var d=slow?0.48:0.28;voiced(a,t,d,[250,1400,2500],[1,0.14,0.06],125,0.36);fric(a,t,d,1500,6200,0.035);return d;},
 th:function(a,t,slow){var d=slow?0.5:0.28;fric(a,t,d,1500,6200,0.075);return d;},
 w:function(a,t,slow){var d=slow?0.34:0.2;voiced(a,t,d,[300,640,2200],[1,0.5,0.08],128,0.6,[420,950,2300]);return d;},
 y:function(a,t,slow){var d=slow?0.34:0.2;voiced(a,t,d,[270,2250,3000],[1,0.45,0.25],130,0.55,[420,1950,2700]);return d;},
 j:function(a,t){voiced(a,t,0.06,[200,1700,2600],[1,0.08,0.03],120,0.4);burst(a,t+0.05,"highpass",2600,0.04,0.35);voiced(a,t+0.07,0.12,[250,1800,2600],[1,0.12,0.06],120,0.28);fric(a,t+0.06,0.14,1700,2800,0.12);return 0.22;},
 ch:function(a,t){burst(a,t,"highpass",2600,0.05,0.45);fric(a,t+0.03,0.16,1700,2800,0.2);return 0.2;},
 x:function(a,t,slow){var d=slow?0.36:0.2;burst(a,t,"bandpass",1700,0.06,0.7);fric(a,t+0.09,d,3800,6500,0.22);return 0.09+d;},
 qu:function(a,t,slow){var d=slow?0.3:0.18;burst(a,t,"bandpass",1200,0.06,0.7);voiced(a,t+0.07,d,[300,640,2200],[1,0.5,0.08],128,0.6,[420,950,2300]);return 0.07+d;},
 oo:function(a,t,slow){var d=slow?0.36:0.2;voiced(a,t,d,[440,1020,2240],[1,0.5,0.12],135,0.55);return d;},
 ee:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[280,2250,2900],[1,0.45,0.25],140,0.55);return d;},
 er:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[490,1350,1690],[1,0.5,0.4],132,0.55);return d;},
 or:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[570,840,2410],[1,0.7,0.15],130,0.55,[490,1200,1700]);return d;},
 ai:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[530,1840,2480],[1,0.55,0.3],136,0.55,[350,2150,2700]);return d;},
 ie:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[730,1200,2440],[1,0.6,0.25],134,0.55,[380,2050,2600]);return d;},
 ou:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[730,1200,2440],[1,0.6,0.2],134,0.55,[400,900,2300]);return d;},
 oi:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[560,850,2410],[1,0.6,0.2],134,0.55,[380,2050,2600]);return d;},
 ue:function(a,t,slow){var d=slow?0.55:0.36;voiced(a,t,d,[290,2200,2900],[1,0.45,0.2],136,0.55,[310,900,2250]);return d;}};''')
once('h:[0.22,0.4]};','h:[0.22,0.4],v:[0.28,0.48],thV:[0.28,0.48],th:[0.28,0.5],w:[0.2,0.34],y:[0.2,0.34],j:0.22,ch:0.2,x:[0.29,0.45],qu:[0.25,0.37]};')
# 書き順
ST={'o':[["M65 58.5","56 54.3","48 54.3","40 58","33.5 66","30.5 77","31.5 88","37 97","45 101","54 101.3","62.5 97","68.5 88","70.3 77","68.5 66","64.5 58.2"]],
'g':[["M67.5 57.5","60 55","52 54.4","42 58","35 66.5","31.5 79","33 91","38 98","45.5 100","54 97","62 90.5","67.8 83","68 62","68.2 107","66 116","60 122","50 124","41 122","33.5 118.5"]],
'q':[["M67 57.5","59 55","51 54.4","41 58.5","34 67.5","31.3 80","33 92","39 99.3","47.5 100.5","56 97.5","62 92.5","67 86","67 62","67.2 127"]],
'u':[["M30.3 53","30.6 84","32.5 95","37.5 100.3","43 101","50 98","58.5 90.5","65.8 81.5","65.8 53","66 84","69 102"]],
'l':[["M49.3 25.5","49.7 102"]],
'f':[["M66.5 26.5","60 24.3","54 25.3","48.5 30.5","45.6 39","45 50","45 85","45.8 102"],["M31.5 56.2","62 56.2"]],
'b':[["M30.6 25.5","30.8 98","30.8 71","36 62.5","44 56.5","52 54.3","60 56","66 63","68.6 73.5","68 85","63.5 95","55.5 100.6","46 100.8","38 99","31.3 97.5"]],
'j':[["M58.8 53","59.3 100","59 112","54.5 120.5","47 123.7","40.5 123","34.5 120.5"],["M59.5 33.5","59.5 34.7"]],
'z':[["M31 55","65.5 55.2","33 99.8","70 100"]],
'w':[["M16.8 53","31.3 101.5","49.3 55","67.3 101.5","82.3 53"]],
'v':[["M29.3 53","50.2 101","70.8 53"]],
'y':[["M31 53","52 97"],["M71.5 53","55 98","48.5 112","42 120.5","34 123.5","25 120"]],
'x':[["M31.5 53","69.5 102"],["M68 53","31.5 102"]]}
addto('var STROKES={',',\n'.join('  %s:%s'%(k,json.dumps([' L'.join(x) for x in v])) for k,v in ST.items()))
once('var PTC={};\nfunction strokePts(id){if(!PTC[id])PTC[id]=STROKES[id].map(function(d){return pts(d,2);});return PTC[id];}','''var PTC={},MG=null;
/* v0.5 2文字で1つの音（ai・sh など）：1文字ずつの線を、2文字を並べた手本の場所へずらして使う */
function penX(ch){if(!MG)MG=document.createElement("canvas").getContext("2d");MG.font="400 "+(EMU*10)+"px Andika";var m=MG.measureText(ch);return {pen:50-(m.actualBoundingBoxLeft+m.actualBoundingBoxRight)/20+m.actualBoundingBoxLeft/10,adv:m.width/10};}
function strokePts(id){if(!PTC[id]){if(STROKES[id])PTC[id]=STROKES[id].map(function(d){return pts(d,2);});
  else{var o=[],all=penX(id),b=penX(id.charAt(1)),x1=all.pen,x2=all.pen+all.adv-b.adv;[[0,x1],[1,x2]].forEach(function(r){var c=id.charAt(r[0]),dx=r[1]-penX(c).pen;strokePts(c).forEach(function(p){o.push(p.map(function(q){return [q[0]+dx,q[1]];}));});});PTC[id]=o;}}
 return PTC[id];}
function aside(id,i){if(STROKES[id])return ASIDE[id]&&ASIDE[id][i];var n=STROKES[id.charAt(0)].length;return i<n?aside(id.charAt(0),i):aside(id.charAt(1),i-n);}''')
s=s.replace('(ASIDE[id]&&ASIDE[id][i])','aside(id,i)')
once('.then(function(){render();});}catch(e){}\nwindow.__SS','.then(function(){PTC={};render();});}catch(e){}\nwindow.__SS')
once('sndOf:sndOf,','sndOf:sndOf,lab:lab,CLIP:CLIP,CLB:CLB,PH:PH,phDur:phDur,playPh:playPh,')
open(p,'w',encoding='utf8').write(s)
for i in ids:print(i,'|',' / '.join(cv(x[1]) for x in rd[i]),'|',cv(M[i]))
