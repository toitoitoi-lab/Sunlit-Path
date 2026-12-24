/**
 * Sunlit Path 文法の達成表 v0.62（gramreport）
 * v0.62：表の列に、高校の残り8つ（時制・比較・不定詞・動名詞・受け身・文の工夫・仮定法の発展、分詞構文）を足した。
 * v0.58：表の列に、高校の4つ（関係代名詞・関係副詞・助動詞・接続詞の発展）を足した。
 * v0.57：表の列に、which・whose・or、感嘆文、want・help・let ＋ 人、比較、関係代名詞、間接疑問、仮定法の基本を足した（中学校の分がそろった）。
 * v0.51：表の列に、接続詞・動名詞・文の形を足した。
 * v0.50：表の列に、過去形（否定・疑問）・過去進行形・There is / are と前置詞を足した。
 * v0.48：メニューに「音と文字」（soundsserver.gs があるときだけ）を足した。ほかは v0.46 と同じ。
 * コード.gs とは別の、新しいスクリプトのファイルです。コード.gs は変えません。
 *
 * すること：
 *  1) スプレッドシートのメニュー「Sunlit Path」→「文法の達成表を作り直す」で、
 *     シート「文法の達成」に「生徒 × 文法」の表を作る（文法フォーカスのまとめテストの、一番よかった点）。
 *  2) 生徒の画面（文法の花だん）に、その生徒自身の一番よかった点を返す（getGramBest）。
 *
 * もとにする記録：シート events の、type が gram の行（step は gram-＜文法の印＞-test、rules_ok が正解の数、rules_n が問いの数）。
 */
var GR_SHEET = '文法の達成';
// 表の列の順番：[文法の印, 名前, ステップ]。ここにない文法が記録にあれば、右に足す。
var GR_ORDER = [
  ['be', 'be動詞の文と代名詞', 1], ['gv', '一般動詞の文', 1], ['wh', 'たずねる文（疑問詞）', 1], ['imp', '命令文と Let\'s', 1],
  ['pron', '代名詞', 1], ['he3', '三人称単数', 1], ['noun', '名詞の数', 1], ['which', 'which・whose・or', 1],
  ['past1', '過去形の入口', 2], ['can', 'can', 2], ['prog', '現在進行形', 2], ['modal', '助動詞', 2],
  ['past2', '過去形（否定・疑問）', 2], ['pastprog', '過去進行形', 2], ['excl', '感嘆文', 2], ['there', 'There is / are と前置詞', 3],
  ['ing1', 'like ～ing', 4], ['inf', 'to不定詞', 4], ['conj', '接続詞', 4], ['ger', '動名詞', 4], ['svo', '文の形', 4], ['tov', 'want・help・let＋人', 4], ['cmp', '比較', 5], ['pas', '受け身', 5],
  ['pp', '現在完了', 6], ['ppc', '現在完了進行形', 6], ['ptc', '分詞', 7],
  ['rel', '関係代名詞', 7], ['indq', '間接疑問', 7], ['subj', '仮定法の基本', 8],
  ['rel2', '関係代名詞の発展', 9], ['reladv', '関係副詞', 9], ['modal2', '助動詞の発展', 9], ['conj2', '接続詞の発展', 9],
  ['ten2', '時制の発展', 10], ['cmp2', '比較の発展', 10], ['inf2', '不定詞の発展', 10], ['ger2', '動名詞の発展', 10],
  ['pas2', '受け身の発展', 10], ['emph', '文の工夫', 10], ['subj2', '仮定法の発展', 10], ['ptc2', '分詞構文', 10]
];

/** スプレッドシートを開いたとき、メニューを足す。 */
function onOpen() {
  var m = SpreadsheetApp.getUi().createMenu('Sunlit Path')
    .addItem('文法の達成表を作り直す', 'buildGramSheet');
  // soundsserver.gs が入っているときだけ、「音と文字」のメニューを足す
  if (typeof buildSoundsSheet === 'function' && typeof setupSoundsSheets === 'function') {
    m.addSeparator()
      .addItem('音と文字：シートを作る（最初の1回）', 'setupSoundsSheets')
      .addItem('音と文字：音の達成表を作り直す', 'buildSoundsSheet');
  }
  m.addToUi();
}

/** events から、まとめテストの記録だけを取り出す。 */
function grRows_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('events');
  if (!sh) return [];
  var v = sh.getDataRange().getValues(), out = [];
  for (var i = 1; i < v.length; i++) {
    var r = v[i];
    if (String(r[9]) !== 'gram') continue;
    var m = /^gram-(.+)-test$/.exec(String(r[7]));
    var of = Number(r[16]), ok = Number(r[15]);
    if (!m || !of || isNaN(ok)) continue;
    out.push({ email: String(r[2]).toLowerCase(), id: m[1], ok: ok, of: of, label: String(r[8] || '') });
  }
  return out;
}

/** 生徒ごと・文法ごとに、一番よかった点（割合が高いもの）と、受けた回数をまとめる。 */
function grBest_(rows) {
  var best = {};
  rows.forEach(function (e) {
    var b = best[e.email] = best[e.email] || {};
    var x = b[e.id] = b[e.id] || { best: 0, of: e.of, n: 0, has: false };
    x.n++;
    if (!x.has || e.ok / e.of > x.best / x.of) { x.best = e.ok; x.of = e.of; x.has = true; }
  });
  return best;
}

function grMark_(x) {
  if (!x) return '';
  var r = x.best / x.of;
  return (r >= 1 ? '🌻' : r >= 0.8 ? '🌸' : '🌱') + ' ' + x.best + '/' + x.of;
}

/** シート「文法の達成」を作り直す（メニューから、またはエディタから実行）。 */
function buildGramSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var rows = grRows_(), best = grBest_(rows);
  // 列：決めた順 ＋ 記録にだけある文法
  var cols = GR_ORDER.map(function (c) { return { id: c[0], title: c[1], step: c[2] }; });
  var known = {}; cols.forEach(function (c) { known[c.id] = true; });
  rows.forEach(function (e) {
    if (known[e.id]) return;
    known[e.id] = true;
    cols.push({ id: e.id, title: e.label.replace(/^文法フォーカス：/, '').replace(/（まとめテスト）$/, '') || e.id, step: '' });
  });
  var head = ['クラス', 'ニックネーム', '名前', '咲いた花'].concat(cols.map(function (c) { return (c.step ? 'ステップ' + c.step + '\n' : '') + c.title; }));
  var out = [head];
  var ps = ss.getSheetByName('players');
  var pv = ps ? ps.getDataRange().getValues() : [];
  for (var i = 1; i < pv.length; i++) {
    var email = String(pv[i][0]).toLowerCase();
    if (!email) continue;
    var b = best[email] || {}, bloom = 0;
    var cells = cols.map(function (c) { var x = b[c.id]; if (x && x.best / x.of >= 0.8) bloom++; return grMark_(x); });
    out.push([pv[i][1], pv[i][2], pv[i][6] || '', bloom].concat(cells));
  }
  var sh = ss.getSheetByName(GR_SHEET) || ss.insertSheet(GR_SHEET);
  sh.clear();
  sh.getRange(1, 1, out.length, head.length).setValues(out);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setWrap(true).setVerticalAlignment('middle').setBackground('#fff2cc');
  sh.setFrozenRows(1); sh.setFrozenColumns(3);
  sh.setColumnWidths(5, cols.length, 110);
  if (out.length > 1) sh.getRange(2, 4, out.length - 1, head.length - 3).setHorizontalAlignment('center');
  var note = '作った日時：' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') +
    '\n🌱 まとめテストを受けた　🌸 8割以上　🌻 全部正解\n点は、一番よかった回の「正解の数/問いの数」です。';
  sh.getRange(1, 1).setNote(note);
  return { students: out.length - 1, grammar: cols.length };
}

/** 生徒の画面用：自分の、文法ごとの一番よかった点を返す（ほかの人の記録は返さない）。 */
function getGramBest() {
  var email = String(Session.getActiveUser().getEmail() || '').toLowerCase();
  if (!email) return {};
  var mine = grRows_().filter(function (e) { return e.email === email; });
  var b = grBest_(mine)[email] || {}, out = {};
  Object.keys(b).forEach(function (id) { out[id] = { best: b[id].best, of: b[id].of, n: b[id].n }; });
  return out;
}
