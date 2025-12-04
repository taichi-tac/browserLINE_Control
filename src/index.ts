import { LineController } from './services/LineController';
import { Scheduler } from './services/Scheduler';
import { lineControllerOptions } from './config';
import { MessageTarget } from './types';

async function main() {
  const controller = new LineController(lineControllerOptions);

  try {
    // ブラウザ起動とログイン
    await controller.launch();
    await controller.login();

    console.log('\n=== ブラウザ版LINE制御アプリ ===');
    console.log('使用可能な機能:');
    console.log('1. メッセージ送信');
    console.log('2. 個別配信');
    console.log('3. スケジュール配信');
    console.log('4. 自動応答');
    console.log('\n以下のコメントを解除して、各機能を試してください\n');

    // === 例1: 単一のメッセージを送信 ===
    // await controller.sendMessageToTarget({
    //   name: '送信先の名前',
    //   message: 'こんにちは！'
    // });

    // === 例2: 複数の宛先にメッセージを個別配信 ===
    // const targets: MessageTarget[] = [
    //   { name: '友達1', message: 'こんにちは、友達1さん！' },
    //   { name: '友達2', message: 'お元気ですか、友達2さん？' },
    //   { name: 'グループ1', message: 'みなさん、おはようございます！' }
    // ];
    // await controller.sendMessageToMultipleTargets(targets);

    // === 例3: スケジュール配信 ===
    // const scheduler = new Scheduler(controller);

    // // 毎日9時に送信
    // scheduler.addScheduledMessage('morning', {
    //   cronExpression: '0 9 * * *',
    //   target: '送信先の名前',
    //   message: 'おはようございます！今日も良い一日を！'
    // });

    // // 毎週月曜日の10時に送信
    // scheduler.addScheduledMessage('weekly', {
    //   cronExpression: '0 10 * * 1',
    //   target: 'チームグループ',
    //   message: '今週もよろしくお願いします！'
    // });

    // === 例4: 自動応答を有効化 ===
    // await controller.startAutoReply();

    // アプリを実行し続ける（Ctrl+Cで終了）
    console.log('\nアプリは実行中です...');
    console.log('終了するには Ctrl+C を押してください');

    // プロセスが終了するまで待機
    await new Promise(() => {});

  } catch (error) {
    console.error('エラーが発生しました:', error);
  } finally {
    await controller.close();
  }
}

// プロセス終了時のクリーンアップ
process.on('SIGINT', () => {
  console.log('\nアプリを終了します...');
  process.exit(0);
});

main().catch(console.error);
