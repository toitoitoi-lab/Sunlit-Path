/**
 * Sunlit Quest を Sunlit Path の中で開くための、小さいサーバーのコード（v0.3.1 / Sunlit Quest v0.3.1）。
 * Apps Script「Sunlit Path」の、スクリプトのファイル「questserver」。コード.gs は変えない。
 *  1) 生徒の画面（index.html）の「冒険する」を押すと、quest.html の中身を返す（getQuestHtml）。
 *  2) 先生用モードに入ってよい人かを返す（isQuestTeacher）。生徒の画面には true / false だけを返す。
 */
function getQuestHtml() {
  return HtmlService.createHtmlOutputFromFile('quest').getContent();
}

/**
 * 先生用モードに入ってよい人：
 *  ・このスプレッドシートの持ち主（Apps Script を作った先生）
 *  ・シート「teachers」の A 列に、メールアドレスが書いてある人（ほかの先生も入れたいとき。シートは無くてよい）
 * 学校のアカウントの外の人など、メールアドレスが分からない人は false。
 */
function isQuestTeacher() {
  var email = '';
  try { email = String(Session.getActiveUser().getEmail() || '').trim().toLowerCase(); } catch (e) { return false; }
  if (!email) return false;
  var ss = SpreadsheetApp.getActiveSpreadsheet();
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
