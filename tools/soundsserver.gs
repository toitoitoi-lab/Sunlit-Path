/**
 * Sunlit Sounds（音と文字編）を Sunlit Path の中で開くための、サーバーのコード v0.3.3（soundsserver）
 * Apps Script「Sunlit Path」に、新しいスクリプトのファイル「soundsserver」として足す。コード.gs は変えない。
 *
 * すること：
 *  1) 生徒の画面（index.html）の「音と文字」を押すと、sounds.html の中身を返す（getSoundsHtml）。
 *  2) 生徒の練習の記録を、シート sounds_log に足す（logSounds）。登録している人の分だけ。
 *  3) クラスごとの「ここまで習った」（sounds_class）、先生が足した単語（sounds_words）、
 *     その人の今までの記録を、生徒の画面に返す（getSoundsConfig）。ほかの人の記録は返さない。
 *  4) メニュー「Sunlit Path」→「音と文字：シートを作る」「音と文字：音の達成表を作り直す」。
 *     （メニューそのものは gramreport.gs の onOpen が出す）
 *
 * AI は呼ばない。
 */
var SS_WORDS = 'sounds_words';
var SS_CLASS = 'sounds_class';
var SS_LOG = 'sounds_log';
var SS_DONE = '音の達成';
var SS_ALL = ['s', 'a', 't', 'i', 'p', 'n', 'c k', 'e', 'h', 'r', 'm', 'd', 'g', 'o', 'u', 'l', 'f', 'b',
  'ai', 'j', 'oa', 'ie', 'ee', 'or', 'z', 'w', 'ng', 'v', 'oo', 'ooL', 'y', 'x', 'ch', 'sh', 'th', 'thV',
  'qu', 'ou', 'oi', 'ue', 'er', 'ar'];
var SS_STEPS = ['', '音の復習', 'おはなし', 'アクション', '文字の練習', '音の聞き取り', 'ブレンディング', 'セグメンティング', '歌'];

/** 生徒の画面用：sounds.html の中身を返す。 */
function getSoundsHtml() {
  return HtmlService.createHtmlOutputFromFile('sounds').getContent();
}

/** v0.3.3：ホームの入口に出す版。貼ってある quest.html・sounds.html の中の VERSION を読む（貼り忘れが分かるように） */
function getSunlitVersions() {
  var out = {};
  ['quest', 'sounds'].forEach(function (f) {
    try {
      var m = /var VERSION="(v[0-9.]+)"/.exec(HtmlService.createHtmlOutputFromFile(f).getContent());
      if (m) out[f] = m[1];
    } catch (e) {}
  });
  return out;
}

function ssEmail_() {
  return String(Session.getActiveUser().getEmail() || '').toLowerCase();
}

/** players から、その人の登録（クラス・ニックネーム・名前）を探す。なければ null。 */
function ssPlayer_(email) {
  if (!email) return null;
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('players');
  if (!sh) return null;
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]).toLowerCase() === email) return { cls: String(v[i][1] || ''), nick: String(v[i][2] || ''), name: String(v[i][6] || '') };
  }
  return null;
}

/** v0.3.2：先生かどうか（「全部の音を開く」を出す人）。Sunlit Quest の先生用モードと同じ決まり：
 *  スプレッドシートの持ち主か、シート「teachers」の A 列にメールアドレスがある人。 */
function ssTeacher_(email, ss) {
  if (!email) return false;
  var owner = '';
  try { var o = ss.getOwner(); owner = o ? String(o.getEmail() || '').toLowerCase() : ''; } catch (e) { }
  if (!owner) { try { owner = String(Session.getEffectiveUser().getEmail() || '').toLowerCase(); } catch (e) { } }
  if (owner && email === owner) return true;
  try {
    var sh = ss.getSheetByName('teachers');
    if (!sh || sh.getLastRow() < 1) return false;
    var v = sh.getRange(1, 1, sh.getLastRow(), 1).getValues();
    for (var i = 0; i < v.length; i++) if (String(v[i][0]).trim().toLowerCase() === email) return true;
  } catch (e) { }
  return false;
}

/** 3つのシート（sounds_words・sounds_class・sounds_log）を作る。もうあるシートは、そのままにする。 */
function setupSoundsSheets() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), made = [];
  function mk(name, head, rows, note, widths) {
    if (ss.getSheetByName(name)) return;
    var sh = ss.insertSheet(name);
    sh.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold').setBackground('#fff2cc');
    if (rows && rows.length) sh.getRange(2, 1, rows.length, head.length).setValues(rows);
    sh.setFrozenRows(1);
    if (note) sh.getRange(1, 1).setNote(note);
    (widths || []).forEach(function (w, i) { sh.setColumnWidth(i + 1, w); });
    made.push(name);
  }
  mk(SS_WORDS, ['単語', '音の分け方', '意味', '読む', '書く', '使う', '点検（自動）'],
    [['tent', 't-e-n-t', 'テント', '✓', '✓', '', '（例。使うときは「使う」に ✓）']],
    '先生が足す単語。\n・音の分け方：1つの音ごとに「-」で区切る（例：sh-i-p、t-e-n-t）。\n・読む／書く：その練習に出すなら ✓。\n・使う：✓ を入れた行だけ、生徒の画面に出る。\n・まだ習っていない音が入った単語は、その音を習うまで出ない。',
    [110, 130, 160, 60, 60, 60, 260]);
  mk(SS_CLASS, ['クラス', 'ここまで習った音', 'メモ'],
    [['全員', '', '空のときは、前の音が終わると次の音が開く。クラスごとに変えるときは、下に行を足す（例：1年｜p）']],
    'クラスごとの「ここまで習った」。\n・クラス：生徒の登録のクラスの、先頭の文字（例：「1年」「1年3組」）。「全員」は、どれにも当たらない人。\n・ここまで習った音：音を1つ（例：t、p、sh）。その音までが、生徒の画面で開く。\n・空のときは、前の音の8つの段が終わると、次の音が開く。',
    [110, 150, 320]);
  mk(SS_LOG, ['time', 'date', 'email', 'class', 'nick', '名前', 'sound', 'step', 'step_name', 'ok', 'of', 'need', 'version'], [],
    '生徒の練習の記録（アプリが書く。手で直さない）。\nsound：音／step：段（1〜8）／ok・of：1回目でできた数と問いの数／need：その音にある段の数。', []);
  return { made: made };
}

/** 生徒の画面用：その人の設定と、今までの記録を返す。 */
function getSoundsConfig() {
  var email = ssEmail_(), pl = ssPlayer_(email), ss = SpreadsheetApp.getActiveSpreadsheet();
  var out = { reg: !!pl, teacher: false, limit: '', words: [], prog: {} };
  out.teacher = ssTeacher_(email, ss);
  // クラスごとの「ここまで習った」：クラスの先頭がいちばん長く合う行。なければ「全員」。
  var cs = ss.getSheetByName(SS_CLASS);
  if (cs && pl) {
    var cv = cs.getDataRange().getValues(), best = -1, all = '';
    for (var i = 1; i < cv.length; i++) {
      var key = String(cv[i][0] || '').trim(), lim = String(cv[i][1] || '').trim();
      if (!key) continue;
      if (key === '全員') { all = lim; continue; }
      if (pl.cls.indexOf(key) === 0 && key.length > best) { best = key.length; out.limit = lim; }
    }
    if (best < 0) out.limit = all;
    if (SS_ALL.indexOf(out.limit) < 0) out.limit = '';
  }
  // 先生が足した単語（「使う」に印がある行だけ）
  var ws = ss.getSheetByName(SS_WORDS);
  if (ws) {
    var wv = ws.getDataRange().getValues();
    for (var j = 1; j < wv.length && out.words.length < 400; j++) {
      var w = String(wv[j][0] || '').trim().toLowerCase(), seg = String(wv[j][1] || '').trim().toLowerCase();
      if (!w || !seg || !ssOn_(wv[j][5])) continue;
      if (!/^[a-z]{1,20}$/.test(w) || !/^[a-z]+(-[a-z]+)*$/.test(seg)) continue;
      out.words.push([w, seg, String(wv[j][2] || '').slice(0, 40), ssOn_(wv[j][3]), ssOn_(wv[j][4])]);
    }
  }
  // その人の今までの記録（どの音の、どの段が終わったか）
  var ls = ss.getSheetByName(SS_LOG);
  if (ls && email) {
    var lv = ls.getDataRange().getValues();
    for (var k = 1; k < lv.length; k++) {
      if (String(lv[k][2]).toLowerCase() !== email) continue;
      var id = String(lv[k][6]), st = Number(lv[k][7]);
      if (SS_ALL.indexOf(id) < 0 || !(st >= 1 && st <= 8)) continue;
      (out.prog[id] = out.prog[id] || {})[st] = true;
    }
  }
  return out;
}
function ssOn_(v) { return v === true || /^(✓|✔|○|〇|o|1|true|yes)$/i.test(String(v).trim()); }

/** 生徒の画面用：1つの段が終わった記録を足す。登録している人の分だけ。 */
function logSounds(o) {
  var email = ssEmail_(), pl = ssPlayer_(email);
  if (!pl) return { ok: false, reason: 'not registered' };
  o = o || {};
  var id = String(o.id || ''), st = Number(o.step);
  if (SS_ALL.indexOf(id) < 0 || !(st >= 1 && st <= 8) || st !== Math.floor(st)) return { ok: false, reason: 'bad' };
  var ok = Math.max(0, Math.min(99, Number(o.ok) || 0)), of = Math.max(0, Math.min(99, Number(o.of) || 0)), need = Math.max(0, Math.min(8, Number(o.need) || 0));
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(SS_LOG);
  if (!sh) { setupSoundsSheets(); sh = ss.getSheetByName(SS_LOG); }
  var now = new Date(), lock = LockService.getScriptLock();
  try {
    lock.waitLock(8000);
    sh.appendRow([now, Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy-MM-dd'), email, pl.cls, pl.nick, pl.name, id, st, SS_STEPS[st], ok, of, need, String(o.v || '').slice(0, 12)]);
  } finally { try { lock.releaseLock(); } catch (e) { } }
  return { ok: true };
}

/** シート「音の達成」（生徒 × 音）を作り直す。メニューから、またはエディタから実行。 */
function buildSoundsSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), ls = ss.getSheetByName(SS_LOG);
  var lv = ls ? ls.getDataRange().getValues() : [], by = {}, used = {};
  for (var i = 1; i < lv.length; i++) {
    var email = String(lv[i][2]).toLowerCase(), id = String(lv[i][6]), st = Number(lv[i][7]), need = Number(lv[i][11]) || 0;
    if (!email || SS_ALL.indexOf(id) < 0 || !(st >= 1 && st <= 8)) continue;
    var x = (by[email] = by[email] || {})[id] = (by[email][id] || { steps: {}, need: 0 });
    x.steps[st] = true; if (need > x.need) x.need = need; used[id] = true;
  }
  var cols = SS_ALL.filter(function (id) { return used[id]; });
  if (!cols.length) cols = SS_ALL.slice(0, 6);
  var head = ['クラス', 'ニックネーム', '名前', '終わった音'].concat(cols.map(function (c) { return c === 'ooL' ? 'oo（長い）' : c === 'thV' ? 'th（にごる）' : c; }));
  var out = [head], ps = ss.getSheetByName('players'), pv = ps ? ps.getDataRange().getValues() : [];
  for (var p = 1; p < pv.length; p++) {
    var em = String(pv[p][0]).toLowerCase(); if (!em) continue;
    var b = by[em] || {}, done = 0;
    var cells = cols.map(function (id) {
      var y = b[id]; if (!y) return '';
      var n = Object.keys(y.steps).length;
      if (y.need && n >= y.need) { done++; return '🌸'; }
      return '🌱 ' + n + (y.need ? '/' + y.need : '');
    });
    out.push([pv[p][1], pv[p][2], pv[p][6] || '', done].concat(cells));
  }
  var sh = ss.getSheetByName(SS_DONE) || ss.insertSheet(SS_DONE);
  sh.clear();
  sh.getRange(1, 1, out.length, head.length).setValues(out);
  sh.getRange(1, 1, 1, head.length).setFontWeight('bold').setBackground('#fff2cc').setHorizontalAlignment('center');
  sh.setFrozenRows(1); sh.setFrozenColumns(3);
  if (out.length > 1) sh.getRange(2, 4, out.length - 1, head.length - 3).setHorizontalAlignment('center');
  sh.getRange(1, 1).setNote('作った日時：' + Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd HH:mm') +
    '\n🌱 始めた（終わった段の数/その音にある段の数）　🌸 その音の段が全部終わった');
  return { students: out.length - 1, sounds: cols.length };
}
