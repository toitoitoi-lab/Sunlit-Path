/**
 * 生徒の名前（ニックネーム・冒険の名前）を、先生が直すためのコード（nameserver）v0.54
 * Apps Script「Sunlit Path」に、新しいスクリプトのファイル「nameserver」として足す。コード.gs は変えない。
 * saveserver.gs（v0.53）といっしょに使う。
 *
 * 使えるのは、コード.gs の ADMIN_EMAILS にいる先生だけ（「先生のページ」と同じ）。生徒が呼んでも何も返さない。
 * 直す所：シート players と、email・nick の列がある記録のシート全部、その生徒のファイルの名前（手書きの絵・ノート）、
 *         冒険の名前（シート savedata）。players の「名前」の列（先生が入れた名前）は変えない。
 * 画面には、メールアドレスを返さない。
 */
function nmTeacher_() {
  var e = '';
  try { e = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (x) { }
  return e && typeof isTeacher_ === 'function' && isTeacher_(e) ? e : '';
}
/** 生徒を見分ける印。メールアドレスの代わりに画面へ渡す。 */
function nmKey_(ss, email) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'nm|' + ss.getId() + '|' + email, Utilities.Charset.UTF_8)
    .slice(0, 8).map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
}
function nmHead_(row) {
  var h = row.map(function (x) { return String(x).trim().toLowerCase(); }), n = h.indexOf('nick');
  return { email: h.indexOf('email'), nick: n >= 0 ? n : h.indexOf('ニックネーム') };
}
function nmQuest_(ss, email) {
  var sh = ss.getSheetByName('savedata');
  if (!sh || typeof svRows_ !== 'function') return null;
  var row = svRows_(sh, email).quest;
  if (!row) return null;
  var r = svRead_(sh, row), o = null;
  try { o = JSON.parse(r.data); } catch (e) { }
  return o && o.d ? { sh: sh, row: row, rev: r.rev, o: o } : null;
}

/** ファイルの名前の中の、区切られたニックネームだけを入れかえる（1字の名前で、ほかの言葉をこわさないように） */
function nmFile_(n, old, nick) {
  var e = old.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return n.replace(new RegExp('(^|[_\\s　（(「・:：])' + e + '(?=$|[_\\s　）)」・.:：]|さん|くん|の)', 'g'), function (m, a) { return a + nick; });
}

/** 先生の画面用：生徒の一覧（クラス・ニックネーム・冒険の名前）。先生でなければ null。 */
function getNames() {
  if (!nmTeacher_()) return null;
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName('players'), out = [];
  if (!sh || sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 3).getValues().forEach(function (v) {
    var email = String(v[0]).trim().toLowerCase();
    if (!email) return;
    var q = nmQuest_(ss, email);
    out.push({ key: nmKey_(ss, email), cls: String(v[1] || ''), nick: String(v[2] || ''), quest: q ? String(q.o.d.name || '') : '' });
  });
  return out.sort(function (a, b) { return a.cls < b.cls ? -1 : a.cls > b.cls ? 1 : 0; });
}

/** 先生の画面用：名前を直す。o = {key, nick, quest}。quest は、空なら変えない。 */
function setName(o) {
  var me = nmTeacher_();
  if (!me) return { ok: false, msg: '先生のアカウントで開いてください。' };
  o = o || {};
  var nick = String(o.nick || '').trim().slice(0, 12), qn = String(o.quest || '').trim().slice(0, 12);
  if (!nick) return { ok: false, msg: 'ニックネームを入れてください。' };
  if (/^[=+\-@']/.test(nick) || /^[=+\-@']/.test(qn)) return { ok: false, msg: '最初の1字に、記号は使えません。' };
  if (typeof ng_ === 'function' && (ng_(nick) || (qn && ng_(qn)))) return { ok: false, msg: 'この名前は使えません。' };
  var ss = SpreadsheetApp.getActiveSpreadsheet(), lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ps = ss.getSheetByName('players'), pv = ps && ps.getLastRow() > 1 ? ps.getRange(2, 1, ps.getLastRow() - 1, 3).getValues() : [], at = -1;
    for (var i = 0; i < pv.length && at < 0; i++) if (pv[i][0] && nmKey_(ss, String(pv[i][0]).trim().toLowerCase()) === o.key) at = i;
    if (at < 0) return { ok: false, msg: 'この生徒が見つかりません。読み直してください。' };
    var email = String(pv[at][0]).trim().toLowerCase(), old = String(pv[at][2] || '');
    // 1) 冒険の名前。番号を1つ進めるので、生徒の機器は次に開いたときに受け取る
    var q = nmQuest_(ss, email);
    if (q && qn && q.o.d.name !== qn) {
      q.o.d.name = qn;
      var data = JSON.stringify(q.o), line = [q.rev + 1, new Date()];
      for (var c = 0; c < SV_COLS; c++) { var p = data.substr(c * SV_LEN, SV_LEN); line.push(p ? '~' + p : ''); }
      q.sh.getRange(q.row, 3, 1, line.length).setValues([line]);
    }
    // 2) 記録のシートのニックネーム。その生徒の行だけ
    var rows = 0, ids = {}, left = [];
    if (old !== nick) ss.getSheets().forEach(function (sh) {
      if (sh.getName() === 'savedata' || sh.getLastRow() < 2 || sh.getLastColumn() < 2) return;
      var h = nmHead_(sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]);
      if (h.email < 0) return;
      try {
        var v = sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getValues(), from = -1;
        // 続いている行は、まとめて書く。ほかの生徒の行と、ほかの列にはさわらない
        for (var r = 0; r <= v.length; r++) {
          var hit = r < v.length && String(v[r][h.email]).trim().toLowerCase() === email;
          if (hit) v[r].forEach(function (x) { var m = String(x).match(/^(?:https:\/\/(?:docs|drive)\.google\.com\/\S*?\/d\/)?([\w-]{25,60})(?:[\/?#]\S*)?$/); if (m) ids[m[1]] = true; });
          var need = hit && h.nick >= 0 && String(v[r][h.nick]) !== nick;
          if (need && from < 0) from = r;
          if (!need && from >= 0) {
            sh.getRange(from + 2, h.nick + 1, r - from, 1).setValues(v.slice(from, r).map(function () { return [nick]; }));
            rows += r - from; from = -1;
          }
        }
      } catch (e) { left.push(sh.getName()); }
    });
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }
  // 3) その生徒のファイルの名前（手書きの絵・ノート）。長くかかるときは途中でやめて、残りの数を伝える
  var files = 0, rest = 0, t0 = Date.now();
  if (old && old !== nick) Object.keys(ids).forEach(function (id) {
    if (Date.now() - t0 > 60000) { rest++; return; }
    try { var f = DriveApp.getFileById(id), n = f.getName(), m = nmFile_(n, old, nick); if (m !== n) { f.setName(m); files++; } } catch (e) { }
  });
  // 4) 一覧表を作り直す（ある場合だけ）
  try { if (typeof buildSoundsSheet === 'function' && ss.getSheetByName('音の達成')) buildSoundsSheet(); } catch (e) { left.push('音の達成'); }
  try { if (typeof buildGramSheet === 'function' && ss.getSheetByName('文法の達成')) buildGramSheet(); } catch (e) { left.push('文法の達成'); }
  return { ok: true, rows: rows, files: files, rest: rest, left: left, self: email === me, nick: nick };
}
