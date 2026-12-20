# v0.47.2：録音が使えない画面（学校版＝Apps Script の画面など）では、録音のボタンを出さず、使える「声で読む」へ案内する
import io
p='index.html'; s=io.open(p,encoding='utf-8').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:70],s.count(a)); s=s.replace(a,b)
rep('var REC=null;','''var REC=null;
/* v0.47.2：録音（マイクを直接使う）ができない画面かどうか。学校版（Apps Script の画面）はマイクを直接使えないので、初めから「できない」とする。
   ほかの画面でも、1回失敗したら、そのあとは録音のボタンを出さない（押すたびに「使えません」と出るのをやめる）。 */
var REC_NG=false;
function recNG(){return REC_NG||GAS||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined";}''')
# 6 読む → 音読
rep('''  }).catch(function(){toast("マイクが使えませんでした。「声で」で読む練習ができます");});''','''  }).catch(function(){REC_NG=true;toast("マイクが使えませんでした。「声で」で読む練習ができます");render();});''')
rep(''' return '<div class="dim">1文ずつ：お手本を聞く → 自分で読む（録音）→ 聞きくらべる</div>'+''',''' var ng=recNG();
 return '<div class="dim">'+(ng?"1文ずつ：お手本を聞く → 「声で」で読む → お手本とくらべる":"1文ずつ：お手本を聞く → 自分で読む（録音）→ 聞きくらべる")+'</div>'+''')
rep('''  '<button class="b'+(r.recOn?" rec":" go")+'" data-a="rrec">'+(r.recOn?"■ 止める（録音中）":(rec?"● もう一度録音":"● 録音して読む"))+'</button>'+
  '<button class="b" data-a="rplay"'+(rec?"":" disabled")+'>▶ 自分の声</button></div>'+
  '<div class="dim" style="font-size:.85rem">録音はこの端末の中だけに残ります（外には送りません。画面を閉じると消えます）。</div>'+''',
'''  (ng?'</div><div class="dim" style="font-size:.85rem">この画面では録音は使えません。下の「声で」で読むと、読めた言葉・読めなかった言葉が分かります。</div>':
  '<button class="b'+(r.recOn?" rec":" go")+'" data-a="rrec">'+(r.recOn?"■ 止める（録音中）":(rec?"● もう一度録音":"● 録音して読む"))+'</button>'+
  '<button class="b" data-a="rplay"'+(rec?"":" disabled")+'>▶ 自分の声</button></div>'+
  '<div class="dim" style="font-size:.85rem">録音はこの端末の中だけに残ります（外には送りません。画面を閉じると消えます）。</div>')+''')
# 文法 → 基本文 → 聞く・音読
rep('''  }).catch(function(){toast("マイクが使えませんでした。「音声入力」で練習できます");});''','''  }).catch(function(){REC_NG=true;toast("マイクが使えませんでした。「音声入力」で練習できます");render();});''')
rep('''   '<div class="ondk"><button class="b" data-a="gbsay">▶ '+LJ("お手本","Model")+'</button><button class="b'+(f.recOn?" rec":" go")+'" data-a="grec">''',
'''   (recNG()?'<div class="ondk"><button class="b" data-a="gbsay">▶ '+LJ("お手本","Model")+'</button><button class="b go" data-a="gbm" data-v="voice">🎤 '+LJ("音声入力で読む","Read with voice input")+'</button></div>'+
    '<div class="dim" style="font-size:.85rem">'+LJ("この画面では録音は使えません。「音声入力で読む」を押すと、言えた言葉・言えなかった言葉が分かります。","Recording is not available on this screen. Tap “Read with voice input” to see which words you said.")+'</div>':
   '<div class="ondk"><button class="b" data-a="gbsay">▶ '+LJ("お手本","Model")+'</button><button class="b'+(f.recOn?" rec":" go")+'" data-a="grec">''')
rep('''"Your recording stays only on this iPad or computer. It is not sent anywhere and disappears when you close the page.")+'</div>';''',
    '''"Your recording stays only on this iPad or computer. It is not sent anywhere and disappears when you close the page.")+'</div>');''')
io.open(p,'w',encoding='utf-8').write(s); print('ok')
