const fs=require('fs');const s=fs.readFileSync('/home/claude/sunlit-path/quest.html','utf8');
const i=s.indexOf('var QK={'),j=s.indexOf('/* 英語を出す。設定',i);let c=s.slice(i,j);for(const m of s.matchAll(/\(function\(o\)\{for\(var k in o\)if\(!QK\[k\]\)QK\[k\]=o\[k\];\}\)\([\s\S]*?\}\);/g))c+=m[0];
const QK=new Function(c+';return QK')();fs.writeFileSync('/tmp/qk.json',JSON.stringify(QK));console.log(Object.keys(QK).length);
