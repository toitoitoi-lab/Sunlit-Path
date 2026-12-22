/**
 * Sunlit Path の感想・改善アイディアの Google フォームを、1回の実行で作るスクリプト v1.0
 *
 * 使い方：個人のアカウントで https://script.google.com/ を開く →「新しいプロジェクト」→
 *   最初からある文を全部消して、これを貼る → 保存 →「makeFeedbackForm」を選んで「実行」→ 許可する。
 *   下の「実行ログ」に、送る用のアドレスと、直す用のアドレスが出る。
 * 2回実行すると、フォームが2つできる。1回だけ実行する。デプロイはしない。
 */
function makeFeedbackForm() {
  var f = FormApp.create('Sunlit Path 感想・改善アイディア');
  f.setTitle('Sunlit Path：感想と「こうしたらもっとよい」を教えてください')
    .setDescription(
      '英語アプリ「Sunlit Path」を使ってくださり、ありがとうございます。\n' +
      'いただいた声をもとに、アプリをよくしていきます。5分ほどで終わります。答えられる所だけでかまいません。\n\n' +
      '【お願い】児童生徒の名前・学校名・診断名・写真など、だれか分かることは書かないでください。\n' +
      '「高校2年生、文字を書くのに時間がかかる」のように、ぼかして書いてください。\n\n' +
      'お返事はお約束できませんが、すべて読みます。（toi toi toi lab）')
    .setConfirmationMessage('ありがとうございました。読ませていただき、アプリづくりの参考にします。')
    .setAllowResponseEdits(true)
    .setProgressBar(false);
  try { f.setCollectEmail(false); } catch (e) { }
  // 学校や会社のアカウントで作ったときに、外の人も答えられるようにする（個人のアカウントでは、もともと答えられる）
  try { f.setRequireLogin(false); } catch (e) { }

  f.addMultipleChoiceItem().setTitle('使った版').setRequired(true)
    .setChoiceValues(['公開版（toi toi toi lab のサイトから開いた）', '学校版（自分の学校の Google アカウントで動かした）', '分からない']);
  f.addMultipleChoiceItem().setTitle('あなたの立場').setChoiceValues(['先生・支援者', '本人（学ぶ人）', '家族']).showOtherOption(true);
  f.addCheckboxItem().setTitle('使ったところ（いくつでも）')
    .setChoiceValues(['場面で話す', '文法を順に学ぶ', '冒険する（Sunlit Quest）', '音と文字（Sunlit Sounds）', '辞書', '先生のページ・記録']);
  f.addCheckboxItem().setTitle('使った機器（いくつでも）').setChoiceValues(['iPad', 'Chromebook', 'スマホ', 'Windows のパソコン', 'Mac']).showOtherOption(true);
  f.addParagraphTextItem().setTitle('よかったところ').setHelpText('例：ボタンが大きくて押しやすい。声で答えられる。');
  f.addParagraphTextItem().setTitle('困ったところ・動かなかったところ').setHelpText('どの画面で、何をしたら、どうなったかを書いてもらえると、直しやすくなります。');
  f.addParagraphTextItem().setTitle('「こうしたらもっとよい」と思うこと').setHelpText('小さな思いつきも歓迎です。例：この場面もほしい。この説明を短くしてほしい。');
  f.addMultipleChoiceItem().setTitle('いただいた声を、サイトで紹介してもよいですか').setHelpText('紹介するときも、お名前は出しません。')
    .setChoiceValues(['名前を出さなければよい', '紹介しないでほしい']);
  f.addTextItem().setTitle('お名前').setHelpText('学校版を受け取った方は、申し込みのときのお名前を書いてください。公開版の方は、書かなくてかまいません。');

  Logger.log('送る用のアドレス（サイトにのせる）：' + f.getPublishedUrl());
  Logger.log('直す用のアドレス（自分だけ。人に渡さない）：' + f.getEditUrl());
  return f.getPublishedUrl();
}
