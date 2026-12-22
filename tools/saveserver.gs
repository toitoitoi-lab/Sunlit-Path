/**
 * Sunlit Path の記録を、同じアカウントなら、どの機器でも続きから使えるようにするコード v0.53（saveserver）
 * Apps Script「Sunlit Path」に、新しいスクリプトのファイル「saveserver」として足す。コード.gs は変えない。
 *
 * すること：
 *  1) 開いている人の記録（Sunlit Path・Sunlit Quest・Sunlit Sounds）を、シート savedata にしまう（putSave）。
 *  2) 開いている人の記録だけを返す（getSaves）。ほかの人の記録も、メールアドレスも返さない。
 * シート savedata は、最初の保存のときに自動でできる。1人につき3行（path・quest・sounds）。手で直さない。
 * ある人の記録を最初からにしたいときは、その人の行を消す。AI は呼ばない。
 */
var SV_SHEET = 'savedata';
var SV_APPS = ['path', 'quest', 'sounds'];
var SV_LEN = 45000;  // 1つのマスに入れる長さ（スプレッドシートの上限は 50,000 字）
var SV_COLS = 10;    // 続きのマスの数（合わせて 450,000 字まで）
var SV_HEAD = 4;     // email, app, rev, updated

/** 開いている人。登録している人か、スプレッドシートの持ち主だけ。それ以外は null。 */
function svMe_(ss) {
  var email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) { }
  if (!email) return null;
  var ok = false, sh = ss.getSheetByName('players');
  if (sh && sh.getLastRow() > 1) {
    var v = sh.getRange(2, 1, sh.getLastRow() - 1, 1).getValues();
    for (var i = 0; i < v.length && !ok; i++) ok = String(v[i][0]).trim().toLowerCase() === email;
  }
  if (!ok) { try { var o = ss.getOwner(); ok = !!o && String(o.getEmail() || '').toLowerCase() === email; } catch (e) { } }
  if (!ok) return null;
  // who：同じ iPad を別の人が使ったときに見分ける印。メールアドレスには戻せない
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ss.getId() + '|' + email, Utilities.Charset.UTF_8);
  var who = d.slice(0, 9).map(function (b) { return ('0' + ((b + 256) % 256).toString(16)).slice(-2); }).join('');
  return { email: email, who: who };
}

/** その人の行の番号。{path:2, quest:5} の形。 */
function svRows_(sh, email) {
  var out = {}, n = sh ? sh.getLastRow() : 0;
  if (n < 2) return out;
  var v = sh.getRange(2, 1, n - 1, 2).getValues();
  for (var i = 0; i < v.length; i++) if (String(v[i][0]).toLowerCase() === email && !out[v[i][1]]) out[v[i][1]] = i + 2;
  return out;
}
function svRead_(sh, row) {
  var v = sh.getRange(row, 1, 1, SV_HEAD + SV_COLS).getValues()[0], s = '';
  // 1つずつのマスの先頭に「~」を付けてある（数や式に変わらないように）
  for (var i = SV_HEAD; i < v.length && v[i] !== ''; i++) s += String(v[i]).slice(1);
  var t = v[3] instanceof Date ? v[3].getTime() : 0;
  return { rev: Number(v[2]) || 0, at: t, data: s };
}

/** 生徒の画面用：自分の記録を返す。have＝{path: 番号} は、もう持っている番号（同じなら中身は送らない）。 */
function getSaves(have) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), me = svMe_(ss);
  if (!me) return { reg: false };
  have = have || {};
  var sh = ss.getSheetByName(SV_SHEET), rows = svRows_(sh, me.email), out = { reg: true, who: me.who, apps: {} };
  SV_APPS.forEach(function (a) {
    if (!rows[a]) return;
    var r = svRead_(sh, rows[a]);
    if (have.who === me.who && Number(have[a]) === r.rev) delete r.data;
    out.apps[a] = r;
  });
  return out;
}

/** 生徒の画面用：自分の記録をしまう。ほかの機器が先に書いていたら（番号がちがったら）、書かずに今の中身を返す。 */
function putSave(o) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), me = svMe_(ss);
  if (!me) return { ok: false, reason: 'reg' };
  o = o || {};
  var app = String(o.app || ''), data = String(o.data || '');
  if (SV_APPS.indexOf(app) < 0 || !data) return { ok: false, reason: 'bad' };
  if (o.who !== me.who) return { ok: false, reason: 'who' };
  if (data.length > SV_LEN * SV_COLS) return { ok: false, reason: 'big' };
  try { JSON.parse(data); } catch (e) { return { ok: false, reason: 'bad' }; }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sh = ss.getSheetByName(SV_SHEET);
    if (!sh) {
      sh = ss.insertSheet(SV_SHEET);
      sh.getRange(1, 1, 1, SV_HEAD + 1).setValues([['email', 'app', 'rev', 'updated', 'data（アプリが書く。手で直さない）']]).setFontWeight('bold').setBackground('#fff2cc');
      sh.setFrozenRows(1);
    }
    var row = svRows_(sh, me.email)[app], cur = row ? svRead_(sh, row) : { rev: 0 };
    if (cur.rev !== (Number(o.rev) || 0)) return { ok: false, reason: 'rev', rev: cur.rev, at: cur.at || 0, data: cur.data || '' };
    var now = new Date(), line = [me.email, app, cur.rev + 1, now];
    for (var i = 0; i < SV_COLS; i++) { var p = data.substr(i * SV_LEN, SV_LEN); line.push(p ? '~' + p : ''); }
    if (!row) row = sh.getLastRow() + 1;
    if (row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 20);
    sh.getRange(row, 1, 1, line.length).setValues([line]);
    SpreadsheetApp.flush();
    return { ok: true, rev: cur.rev + 1, at: now.getTime() };
  } finally { lock.releaseLock(); }
}
