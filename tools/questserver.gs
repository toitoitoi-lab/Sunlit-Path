/**
 * Sunlit Quest を Sunlit Path の中で開くための、小さいサーバーのコード（v0.44 / Sunlit Quest v0.1.2）。
 * Apps Script「Sunlit Path」に、新しいスクリプトのファイル「questserver」として足す。コード.gs は変えない。
 * 生徒の画面（index.html）の「🗺 Sunlit Quest」を押すと、ここが呼ばれて quest.html の中身を返す。
 */
function getQuestHtml() {
  return HtmlService.createHtmlOutputFromFile('quest').getContent();
}
