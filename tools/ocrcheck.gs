/**
 * 手書き・写真の読み取りが動いているかを確かめる道具（ocrcheck）v1.0
 * Apps Script「Sunlit Path」に、新しいスクリプトのファイル「ocrcheck」として足す。コード.gs は変えない。
 * 使い方：上の関数の名前で checkOcr を選んで「実行」→ 下の「実行ログ」を見る。
 *
 * 読み取りは、コード.gs の readImage（Google ドライブの文字読み取り）が行う。うまくいかないとき、
 * アプリの画面には、原因が何でも「読み取れませんでした」と出る。ここでは、原因を分けて出す。
 * 「Yes, I am.」と書いた絵を1枚読ませるだけ。生徒の記録は見ない。できた仮のファイルは、ごみ箱に入れる。
 */
function checkOcr() {
  var png = OCR_SAMPLE.join(''), id = '';
  if (typeof Drive === 'undefined' || !Drive.Files) {
    Logger.log('✖ 原因：Drive API が入っていません。左の「サービス」の横の ＋ →「Drive API」→「追加」のあと、新しいバージョンでデプロイしてください。');
    return 'no-drive';
  }
  try {
    var blob = Utilities.newBlob(Utilities.base64Decode(png), 'image/png', 'ocr_check');
    if (Drive.Files.create) id = Drive.Files.create({ name: 'ocr_check', mimeType: 'application/vnd.google-apps.document' }, blob, { ocrLanguage: 'en' }).id;
    else id = Drive.Files.insert({ title: 'ocr_check', mimeType: 'image/png' }, blob, { ocr: true, ocrLanguage: 'en' }).id;
    var t = String(DocumentApp.openById(id).getBody().getText()).replace(/\s+/g, ' ').trim();
    if (/yes.*am/i.test(t)) { Logger.log('✔ 読み取りは動いています（読めた字：' + t + '）。手書きだけ読めないときは、Google の読み取りが手書きに弱いことが原因です。'); return 'ok'; }
    Logger.log('✖ 読み取りは動きましたが、活字も正しく読めませんでした（読めた字：「' + t + '」）。');
    return 'bad-text';
  } catch (e) {
    Logger.log('✖ 原因：' + (e && e.message ? e.message : e));
    return 'error';
  } finally {
    if (id) { try { DriveApp.getFileById(id).setTrashed(true); } catch (e2) { } }
  }
}
var OCR_SAMPLE = [
  'iVBORw0KGgoAAAANSUhEUgAAAaQAAABuAQAAAABAM1r+AAACQUlEQVR4Xu1YMW7bMBR9lIVWQwATPYGO4LGbOWbIIXyQNKEzdUtv',
  '0ByF7tI1R5CLHoApPMiGJBYWI5K2KFpCBi988GL7P/7Px/c/BRGF6XhLpnMARJaLqEZUYwjRG9Eb0RtjEDul1ykZ8Mbtr3t2ScdW',
  'wwqQlwL7uR6Awsl1GR84ryWwuZzAQZsrn/rcoSvkmLQtzaJCpdMrzIAMG4aaWO6WAntaZ97VdI6igWJz7MBEF5XP8Eftdgcvq60w',
  'laAH7PCK1y6oRn1cTPofBFtWgiov0UCg7FgVwJVQhV8mrWFZQi4fQRpbz1wAz/x3MVwhARgYwxO574LKxUJgscqo2WjvlHEvecFz',
  '7srPWvV++DXUFTYFCCiAu5MlGc39x6hZjEDg+Fl0UXMO/5ZaaJYSSI5n7SI9Gm2gPzUrf/JXMgTNoloHvxE8OOnKx7HO16wswzeS',
  'Ad/tuttQF2hWelQdWO0ta0BzV0ONglrN6qA8J/u6sZ6vxrFmShUzYTxfzkO808n21YRK45Kg8q3on21IcGqfTdEHQwse3RnLZCiC',
  'egxNbGdahRzVjHehM6kZ1NLxg7KDJ5RLoWQSqLW3kJsbzXdvmH3lXKLEL6vhX1+Sng9fXtYHZfUWt4Hr0+Si2zVUYtqDbvBvOJlh',
  'ZUjA3dnxZUyFn5BiZWfUDVYBFlQHvlQVlHp+/07U2vx1DmlZ7/g5GGshyflVkweGZ4ervnNQwdnU94aGc+8F0FNjDK6qxjgMzY0w',
  'IstFVCOqMYTojWt54z+ha+stwZYOeQAAAABJRU5ErkJggg=='
];
