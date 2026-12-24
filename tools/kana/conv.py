# 発音記号（CMU 発音辞典）→ カタカナ。学校や辞書でよく見る書き方に寄せる
import re,json,cmudict
CMU=cmudict.dict()
ROW={'':'アイウエオ','K':'カキクケコ','G':'ガギグゲゴ','S':'サ スィ ス セ ソ','Z':'ザ ズィ ズ ゼ ゾ','T':'タ ティ トゥ テ ト','D':'ダ ディ ドゥ デ ド','N':'ナニヌネノ','HH':'ハヒフヘホ','B':'バビブベボ','P':'パピプペポ','M':'マミムメモ','R':'ラリルレロ','L':'ラリルレロ','F':'ファ フィ フ フェ フォ','V':'ヴァ ヴィ ヴ ヴェ ヴォ','SH':'シャ シ シュ シェ ショ','CH':'チャ チ チュ チェ チョ','JH':'ジャ ジ ジュ ジェ ジョ','ZH':'ジャ ジ ジュ ジェ ジョ','TH':'サ スィ ス セ ソ','DH':'ザ ディ ズ ゼ ゾ','Y':'ヤ イ ユ イェ ヨ','W':'ワ ウィ ウ ウェ ウォ'}
ROW={k:(v.split() if ' ' in v else list(v)) for k,v in ROW.items()}
END={'K':'ク','G':'グ','S':'ス','Z':'ズ','T':'ト','D':'ド','N':'ン','B':'ブ','P':'プ','M':'ム','R':'','L':'ル','F':'フ','V':'ヴ','SH':'シュ','CH':'チ','JH':'ジ','ZH':'ジュ','TH':'ス','DH':'ズ','NG':'ング','HH':'','Y':'','W':''}
VW={'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
def graph(word,n):
    w=word.replace("'",'')
    w2=re.sub(r'(?<=[aeiouy])([^aeiouyw]+)e(s|d)?$',lambda m:m.group(1)+(m.group(2) or ''),w) if len(w)>3 else w
    for c in (w,w2):
        c=re.sub(r'qu','q',c);c=re.sub(r'^y(?=[aeiou])','',c)
        g=re.findall(r'[aeiou]+[yw]?|y',c)
        if len(g)==n:return g
    return None
def conv(word,ph):
    p=[re.sub(r'\d','',x) for x in ph];st=[x[-1] if x[-1].isdigit() else '' for x in ph]
    vi=[i for i,x in enumerate(p) if x in VW];g=graph(word,len(vi));out='';i=0;n=len(p)
    G=dict(zip(vi,g)) if g else {}
    vi0=vi[0] if vi else -1
    def nxt(k):return p[k] if k<n else ''
    while i<n:
        c=''
        if p[i] not in VW:
            c=p[i];nv=nxt(i+1)
            if c in('L','N') and nv=='Y' and nxt(i+2)=='AH' and G.get(i+2,'')[:1] in('i','e'):
                out+={'L':'リ','N':'ニ'}[c]+('オ' if 'o' in G.get(i+2,'') else 'ア');i+=3;continue
            if c=='Y' and nv=='UW' :
                pass
            if nv=='Y' and nxt(i+2) in('UW','UH','AH','ER') and c not in('R','L','W'):
                # キュ・ミュ・ニュ など
                b={'K':'キ','G':'ギ','P':'ピ','B':'ビ','M':'ミ','N':'ニ','F':'フ','V':'ヴ','HH':'ヒ','T':'テ','D':'デ','S':'ス'}.get(c)
                if b:
                    v=nxt(i+2)
                    if v=='UW':out+=b+'ュ'+('' if i+3<n and p[i+3] in VW and st[i+2]=='0' else 'ー')
                    elif v=='ER':out+=b+'ュアー' if i+3>=n else b+'ュア'
                    else:out+=b+'ュ'+('ア' if nxt(i+3)=='R' else '')
                    i+=3
                    if out.endswith('ア') and nxt(i)=='R' and nxt(i+1) not in VW:i+=1
                    continue
            if nv not in VW:
                if c=='NG':
                    out+='ン' if nv in('K','G') else 'ング';i+=1;continue
                if c=='N':out+='ン';i+=1;continue
                if c=='M' and nv in('P','B'):out+='ン';i+=1;continue
                if c=='T' and nv=='S' and i+2>=n:
                    # 〜ツ
                    if short(p,st,i,out):out+='ッ'
                    out+='ツ' if nxt(i+2) not in VW else 'ツ';i+=2
                    if i<n and p[i] in VW:out=out[:-1]+'';out+='ツ';
                    continue
                if c=='D' and nv=='Z' and i+2>=n:
                    if short(p,st,i,out):out+='ッ'
                    out+='ズ';i+=2;continue
                if c in('T','K','P','D','G','CH','JH','B') and short(p,st,i,out) and (i==n-1 or (c in('T','K','P','CH') and (nv in('S','SH') or nv=='T' and word.endswith('ed')) and i+2>=n) or (c in 'DG' and (i==n-1 or (nv=='Z' and i+2>=n))) or(c in('CH','JH') and i==n-1) or (c in('K','P') and nv=='S' and i+2>=n)):
                    if c!='B':out+='ッ'
                if c=='SH' and short(p,st,i,out) and (i==n-1 or nv=='T' and i+2>=n or p[i-1] in('UH','AH')):out+='ッ'
                if c=='K' and p[i-1]=='UH' and i<n-1 and not out.endswith('ッ'):out+='ッ'
                if c=='TH' and nv=='S' and i+2>=n:out+='ス';i+=2;continue
                if c=='R':
                    i+=1;continue
                if c in('W','Y','HH'):i+=1;continue
                out+=END[c];i+=1;continue
            # 子音＋母音
            if c in('T','K','P','D','G','CH','JH') and short(p,st,i,out) and ((dbl(word,c) and re.search(r'(ing|ings|er|ers|ed|y|ily|le|les|es|ier|iest)$|tchen',word) and st[i-1]!='0') or (c=='K' and p[i-1]=='UH')):
                out+='ッ'
            if c=='SH' and short(p,st,i,out) and st[i-1]!='0' and re.search('sh(ing|ion|er|es|y)|ssi',word):out+='ッ'
            if c=='NG':out+='ン';c='G';
            i+=1
        v=p[i];a=G.get(i,'');nx=nxt(i+1);nn=nxt(i+2);last=i==n-1
        r=ROW[c]
        rcol=(nx=='R')
        if v=='AA':
            if rcol and nn not in VW:s=r[0]+'ー'
            elif rcol:s=r[4] if 'o' in a else r[0]
            elif 'a' in a and c=='W':s=r[4]
            elif re.match('au|aw|ou',a):s=r[4]+'ー'
            elif a.startswith('a') and 'o' not in a:s=r[0]+('' if not(nx in('DH','M') and re.search(r'ther|lm',word)) else 'ー')
            else:s=r[4]
        elif v=='AO':
            if rcol or re.match('a|ou|oa|oo',a) or last:s=r[4]+'ー'
            else:s=r[4]
        elif v=='AE':s={'K':'キャ','G':'ギャ'}.get(c,r[0])
        elif v=='AH':
            sb=END.get(c,'') if c else ''
            if st[i]=='0' and i==vi0 and re.match('(re|pre|de|be|di)',word):s=r[1]
            elif st[i]=='0' and nx=='JH' and re.search('ages?$',word):s=r[1]
            elif st[i]=='0' and nx=='N' and nn=='T' and re.search('ments?$',word) and c=='M':s=r[3]
            elif st[i]=='0' and nx=='N' and nn=='T' and "n't" in word and c:s=sb
            elif st[i]=='0' and nx=='Z' and i+2>=n and re.search(r"(e|')s$",word) and c in('S','Z','SH','CH','JH'):s=r[1]
            elif st[i]=='0' and nx=='D' and i+2>=n and word.endswith('ed') and c in('T','D'):s=r[1]
            elif st[i]=='0' and nx=='N' and (i+2>=n or (i+3>=n and nn in('Z','D'))) and c and ((a[:1]=='e' and c in('K','P','V','S','Z','T')) or (a[:1]=='o' and c in('S','Z','T'))):s={'T':'トゥ'}.get(c,sb)
            elif nx=='L' and st[i]=='0' and c and (i+2>=n or (i+3>=n and nn in('Z','D'))) and c!='SH' and re.search(r'(le|les|led|al|als|el|els|il|ils|ol|ul)$',word):s=r[0] if re.search('al(s|led)?$',word) else r[3] if re.search('els?$',word) else sb
            elif st[i]=='0' and a:
                f=a[0]
                if a in('io','ia','eo','iou','ea','ie') and c in('SH','ZH','CH','JH'):s=r[0] if a in('ia','ea','iou','ie') and not (nx=='N' and a=='ie') else r[4]
                elif a in('ou','iou'):s=r[0]
                elif f=='o':s=r[4]
                elif f=='e' and nx in('N','L','M','T','S','V','K') and not last:s=r[3] if nx!='L' else (END[c] if c and i+1==n-1 else r[3])
                elif f in 'iy':s=r[1]
                elif f=='u':s=r[0]
                else:s=r[0]
            else:s=r[0]
        elif v=='AW':
            s=r[0]+'ウ'
            if nx=='ER':s=r[0]+'ワ'+('ー' if nn not in VW else '');out+=s;i+=2;
            if nx=='ER':
                if i<n and p[i] in VW:p.insert(i,'R');st.insert(i,'');n+=1;G={(k+1 if k>=i else k):x for k,x in G.items()}
                continue
        elif v=='AY':s=r[0]+'イ'
        elif v=='EH':s=r[3]+('ア' if rcol and (nn not in VW or RV.search(word)) else '')
        elif v=='ER':
            s=r[0]+'ー'
            if nx in VW:
                s=r[0]
                out+=s;i+=1
                # ER＋母音 → ラ行でつなぐ
                p.insert(i,'R');st.insert(i,'');vv=G;G={ (k+1 if k>=i else k):x for k,x in vv.items()};n+=1;continue
        elif v=='EY':s=r[3]+'イ'
        elif v=='IH':s=r[1]+('ア' if rcol and (nn not in VW or RV.search(word)) else '')
        elif v=='IY' and st[i]=='0' and i==vi0 and re.match('(re|pre|de|be|e)',word):s=r[1]
        elif v=='IY':
            s=r[1]+('ア' if rcol and nn not in VW else ('' if st[i]=='0' and nx in VW else 'ー'))
        elif v=='OW':s=r[4]+('' if last and st[i]=='0' and a[-1:]=='o' else 'ー')
        elif v=='OY':s=r[4]+'イ'
        elif v=='UH':s=r[2]+('ア' if rcol and nn not in VW else '')
        elif v=='UW':s=({'T':'テュ','D':'デュ','N':'ニュ'}[c] if c in('T','D','N') and a in('ew','u','ue','eu') else r[2])+('' if nx in VW and st[i]=='0' else 'ー')
        out+=s;i+=1
        if rcol and nn not in VW:i+=1
    return re.sub('ーー+','ー',out).replace('ッッ','ッ')
RV=re.compile(r'(ear|are|air|ar|eer|ere|er|ier)(ing|er|ers|est|ings)$')
def short(p,st,i,out):
    if i==0:return False
    q=p[i-1]
    return q in('AE','EH','IH','AH','UH','AA','AO') and not out.endswith('ー') and not(q in('AH','IH') and st[i-1]=='0' and len([x for x in p if x in VW])>1 and False)
def dbl(w,c):
    return bool({'T':r'tt','K':r'ck|cc|kk','P':r'pp','D':r'dd','G':r'gg','CH':r'tch','JH':r'dg'}[c] and re.search({'T':r'tt','K':r'ck|cc|kk','P':r'pp','D':r'dd','G':r'gg','CH':r'tch','JH':r'dg'}[c],w))
OV=dict(x.split(':') for x in '''do:ドゥ|library:ライブラリー|mountain:マウンテン|mountains:マウンテンズ|aren't:アーント|weren't:ワーント|anime:アニメ|delicious:デリシャス|usual:ユージュアル|supposed:サポーズド|photos:フォウトウズ|says:セズ|enough:イナフ|heard:ハード|to:トゥ|into:イントゥ|onto:オントゥ|every:エヴリー|everyone:エヴリワン|everything:エヴリスィング|everybody:エヴリバディ|everywhere:エヴリウェア|everyday:エヴリデイ|breakfast:ブレックファスト|kyoto:キョウト|tokyo:トウキョウ|minutes:ミニッツ|minute:ミニット|monday:マンデイ|tuesday:テューズデイ|wednesday:ウェンズデイ|thursday:サーズデイ|friday:フライデイ|saturday:サタデイ|sunday:サンデイ|sundays:サンデイズ|saturdays:サタデイズ|a:ア|an:アン|the:ザ|of:オヴ|and:アンド|i:アイ|photo:フォウトウ|onion:アニョン|onions:アニョンズ|mia:ミア|ok:オーケー|okay:オーケー|chicken:チキン|interesting:インタレスティング|interested:インタレスティッド|vegetable:ヴェジタブル|vegetables:ヴェジタブルズ|chocolate:チョコレット|favorite:フェイヴァリット|different:ディファレント|people:ピープル|clothes:クローズ|women:ウィミン|woman:ウマン|woman's:ウマンズ|a.m:エイエム|with:ウィズ|because:ビコーズ|was:ワズ|what:ワット|won't:ウォウント|don't:ドーント|idea:アイディア|ideas:アイディアズ|real:リアル|really:リアリー|beautiful:ビューティフル|temperature:テンパラチャー|comfortable:カンフタブル|sometimes:サムタイムズ|tomorrow:トゥモロー|sorry:ソリー|museum:ミューズィーアム|usually:ユージュアリー|picture:ピクチャー|area:エアリア|your:ユア|yours:ユアズ|yourself:ユアセルフ|use:ユーズ|uses:ユーズィズ|user:ユーザー|from:フロム|hello:ハロー|tired:タイアド|yeah:イェア|even:イーヴン|language:ラングウィッジ|languages:ラングウィッジズ|cafe:カフェ|pizza:ピーツァ|grandma:グランマ|grandpa:グランパ|grandma's:グランマズ|grandpa's:グランパズ|realize:リアライズ|realized:リアライズド|character:キャラクター|parent:ペアレント|parents:ペアレンツ|okinawa:オキナワ|wallet:ウォレット|forget:フォゲット|forgets:フォゲッツ|forgot:フォゴット|forgotten:フォゴトゥン|hospital:ホスピタル|excuse:イクスキューズ|wasn't:ワズント|fishing:フィッシング|italian:イタリアン|violet's:ヴァイオレッツ|notebook:ノートブック|hero:ヒーロー|heroes:ヒーローズ|hero's:ヒーローズ|message:メスィッジ|messages:メスィッジズ|ah:アー|hmm:フーム|ha:ハ|oh:オー|kanji:カンジ|fukuoka:フクオカ|mika:ミカ|mina:ミナ|leo:リオ|leonardo:レオナルド|tomorrow's:トゥモローズ|goodbye:グッドバイ|gorilla:ゴリラ|gorillas:ゴリラズ|uncle's:アンクルズ|australian:オーストレイリアン|continuation:コンティニュエイション|colosseum:コロスィーアム|vietnam:ヴィエトナム|switzerland:スウィッツァランド|etc:エトセトラ|shopkeepers:ショップキーパーズ|eiffel:アイフェル|louder:ラウダー|assumed:アスュームド|marrying:マリーイング|gondola:ゴンドラ|brazil:ブラズィル|aimyon:アイミョン|aya:アヤ|aya's:アヤズ|biwa:ビワ|buyed:バイド|cactuses:カクタスィズ|cames:ケイムズ|comed:カムド|durian:ドゥリアン|footballer:フットボーラー|glads:グラッズ|goed:ゴウド|goodest:グッデスト|gooder:グッダー|headteacher:ヘッドティーチャー|hokusai:ホクサイ|homestay:ホームステイ|homeworks:ホームワークス|jojo's:ジョジョズ|losed:ルーズド|mochi:モチ|momo:モモ|motorway:モーターウェイ|natsume:ナツメ|penfriend:ペンフレンド|pochi:ポチ|popularest:ポピュラレスト|sandcastle:サンドキャッスル|sashimi:サシミ|shoulds:シュッズ|sleeped:スリープト|sleepier:スリーピアー|slowlier:スローリアー|snowboarding:スノーボーディング|sora:ソラ|soseki:ソウセキ|studys:スタディズ|sumimasen:スミマセン|surfs:サーフス|wi:ワイ|yuki:ユキ|th:ティーエイチ|bringed:ブリングド|haru:ハル|evergarden:エヴァーガーデン|toothache:トゥースエイク|stomachache:スタマックエイク|sushi:スシ|karate:カラテ|judo:ジュードー|osaka:オオサカ|nara:ナラ|hyogo:ヒョウゴ|kobe:コウベ|hiroshima:ヒロシマ|sakura:サクラ|kimono:キモノ|tempura:テンプラ|tofu:トウフ|origami:オリガミ|onigiri:オニギリ|manga:マンガ|matsuri:マツリ|bento:ベントウ|kendo:ケンドウ|shinkansen:シンカンセン|karaoke:カラオケ|ninja:ニンジャ|samurai:サムライ|udon:ウドン|soba:ソバ|matcha:マッチャ|japanese:ジャパニーズ|kai:カイ|kai's:カイズ|police:ポリース'''.split('|'))
import os
FX={}
fx=os.path.join(os.path.dirname(os.path.abspath(__file__)),'fix_words.tsv')  # 人の目で見て直した語。いちばん強い
if os.path.exists(fx):FX=dict(l.rstrip('\n').split('\t') for l in open(fx,encoding='utf-8') if '\t' in l)
def kana(w,raw=False):
    w=w.lower()
    if w in FX and not raw:return FX[w]
    if w in OV:return OV[w]
    l=CMU.get(w)
    return conv(w,l[0]) if l else None
if __name__=='__main__':
    Q=json.load(open('/tmp/qk.json'));ok=0;bad=[];no=[]
    for w,k in Q.items():
        x=kana(w)
        if x is None:no.append(w)
        elif x==k:ok+=1
        else:bad.append((w,k,x))
    print(ok,len(bad),len(no));print(' | '.join(f'{a}:{b}→{c}' for a,b,c in bad))
