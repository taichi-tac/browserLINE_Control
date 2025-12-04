import puppeteer, { Browser, Page } from 'puppeteer';
import { LineControllerOptions, MessageTarget, AutoReplyRule } from '../types';

export class LineController {
  private browser: Browser | null = null;
  private page: Page | null = null;
  private options: LineControllerOptions;
  private isLoggedIn: boolean = false;

  constructor(options: LineControllerOptions) {
    this.options = options;
  }

  /**
   * ブラウザを起動してLINEにアクセス
   */
  async launch(): Promise<void> {
    console.log('ブラウザを起動中...');

    this.browser = await puppeteer.launch({
      headless: this.options.browserConfig.headless,
      args: [
        `--window-size=${this.options.browserConfig.width},${this.options.browserConfig.height}`,
        '--no-sandbox',
        '--disable-setuid-sandbox'
      ],
      userDataDir: this.options.browserConfig.userDataDir
    });

    this.page = await this.browser.newPage();
    await this.page.setViewport({
      width: this.options.browserConfig.width,
      height: this.options.browserConfig.height
    });

    console.log('LINE Web版にアクセス中...');
    await this.page.goto('https://line.me/ja/', { waitUntil: 'networkidle2' });
  }

  /**
   * ログイン処理（QRコードでログイン）
   */
  async login(): Promise<void> {
    if (!this.page) {
      throw new Error('ブラウザが起動していません');
    }

    console.log('ログイン処理を開始...');
    console.log('QRコードが表示されている場合は、スマートフォンでスキャンしてください');

    try {
      // LINE Webにログインボタンがあるかチェック
      const loginButton = await this.page.$('a[href*="chrome.line.naver.jp"]');
      if (loginButton) {
        await loginButton.click();
        await this.page.waitForNavigation({ waitUntil: 'networkidle2' });
      }

      // ログイン済みかチェック（タイムアウト60秒）
      await this.page.waitForFunction(
        `() => {
          const url = window.location.href;
          return url.includes('chrome.line.naver.jp') || url.includes('web.line.me');
        }`,
        { timeout: 60000 }
      );

      this.isLoggedIn = true;
      console.log('ログインが完了しました！');

      // 少し待機してページが完全に読み込まれるのを待つ
      await new Promise(resolve => setTimeout(resolve, 3000));
    } catch (error) {
      console.error('ログインに失敗しました:', error);
      throw error;
    }
  }

  /**
   * トークルームを開く
   */
  async openChat(targetName: string): Promise<boolean> {
    if (!this.page || !this.isLoggedIn) {
      throw new Error('ログインしていません');
    }

    try {
      console.log(`「${targetName}」のトークルームを探しています...`);

      // 検索ボックスを探してクリック
      const searchSelector = 'input[placeholder*="検索"], input[type="search"]';
      await this.page.waitForSelector(searchSelector, { timeout: 10000 });
      await this.page.click(searchSelector);

      // 検索キーワードを入力
      await this.page.type(searchSelector, targetName);
      await new Promise(resolve => setTimeout(resolve, 2000));

      // 検索結果の最初のアイテムをクリック
      const resultSelector = '[role="listitem"], .MdRGT03Item';
      await this.page.waitForSelector(resultSelector, { timeout: 5000 });
      await this.page.click(resultSelector);

      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log(`「${targetName}」のトークルームを開きました`);
      return true;
    } catch (error) {
      console.error(`トークルームを開けませんでした: ${error}`);
      return false;
    }
  }

  /**
   * メッセージを送信
   */
  async sendMessage(message: string): Promise<boolean> {
    if (!this.page || !this.isLoggedIn) {
      throw new Error('ログインしていません');
    }

    try {
      console.log(`メッセージを送信中: ${message}`);

      // メッセージ入力欄を探す
      const inputSelector = '[contenteditable="true"], textarea[placeholder*="メッセージ"]';
      await this.page.waitForSelector(inputSelector, { timeout: 10000 });

      // メッセージを入力
      await this.page.click(inputSelector);
      await this.page.type(inputSelector, message);
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 送信ボタンを探してクリック
      const sendButtonSelector = 'button[type="submit"], button[aria-label*="送信"]';
      await this.page.click(sendButtonSelector);

      console.log('メッセージを送信しました');
      return true;
    } catch (error) {
      console.error(`メッセージ送信に失敗しました: ${error}`);
      return false;
    }
  }

  /**
   * 特定の宛先にメッセージを送信
   */
  async sendMessageToTarget(target: MessageTarget): Promise<boolean> {
    const opened = await this.openChat(target.name);
    if (!opened) {
      return false;
    }

    return await this.sendMessage(target.message);
  }

  /**
   * 複数の宛先にメッセージを送信
   */
  async sendMessageToMultipleTargets(targets: MessageTarget[]): Promise<void> {
    console.log(`${targets.length}件の宛先にメッセージを送信します`);

    for (const target of targets) {
      await this.sendMessageToTarget(target);
      await new Promise(resolve => setTimeout(resolve, 2000)); // 各送信の間に少し待機
    }

    console.log('すべてのメッセージ送信が完了しました');
  }

  /**
   * メッセージ受信を監視して自動応答
   */
  async startAutoReply(): Promise<void> {
    if (!this.page || !this.isLoggedIn) {
      throw new Error('ログインしていません');
    }

    if (!this.options.autoReply || !this.options.autoReplyRules) {
      console.log('自動応答が無効です');
      return;
    }

    console.log('自動応答モードを開始します...');

    // メッセージの監視ロジック（実装は環境により調整が必要）
    // ここでは基本的な構造のみ提供
    console.log('自動応答ルール:');
    this.options.autoReplyRules.forEach(rule => {
      console.log(`  - キーワード: "${rule.keyword}" → 応答: "${rule.response}"`);
    });
  }

  /**
   * ブラウザを終了
   */
  async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      console.log('ブラウザを終了しました');
    }
  }
}
