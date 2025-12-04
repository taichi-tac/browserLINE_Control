# ブラウザ版LINE制御アプリ

個人版LINEをブラウザ経由で自動制御するアプリケーションです。

## 機能

- **メッセージ送信**: 特定の相手やグループにメッセージを送信
- **個別配信**: 複数の宛先に異なるメッセージを一括送信
- **スケジュール配信**: CRON形式で指定した時刻に自動送信
- **自動応答**: キーワードベースの自動返信（基本実装）

## 前提条件

- Node.js 18以上
- npm または yarn
- LINEアカウント

## インストール

```bash
# リポジトリをクローン
git clone https://github.com/taichi-tac/browserLINE_Control.git
cd browserLINE_Control

# 依存関係をインストール
npm install

# 環境変数ファイルを作成
cp .env.example .env
```

## 環境設定

`.env` ファイルを編集して設定をカスタマイズできます:

```env
# ブラウザ設定
HEADLESS=false          # true: ヘッドレスモード、false: ブラウザを表示
BROWSER_WIDTH=1280
BROWSER_HEIGHT=800

# 自動応答設定
AUTO_REPLY_ENABLED=false
```

## 使い方

### 1. ビルド

```bash
npm run build
```

### 2. 起動

```bash
npm start
# または開発モード
npm run dev
```

### 3. ログイン

アプリを起動すると、ブラウザが開いてLINE Web版が表示されます。
QRコードが表示されたら、スマートフォンのLINEアプリでスキャンしてログインしてください。

### 4. 機能の使用

`src/index.ts` ファイルを編集して、使いたい機能のコメントを解除してください。

#### メッセージ送信の例

```typescript
await controller.sendMessageToTarget({
  name: '送信先の名前',
  message: 'こんにちは！'
});
```

#### 複数宛先への個別配信

```typescript
const targets: MessageTarget[] = [
  { name: '友達1', message: 'こんにちは、友達1さん！' },
  { name: '友達2', message: 'お元気ですか、友達2さん？' }
];
await controller.sendMessageToMultipleTargets(targets);
```

#### スケジュール配信

```typescript
const scheduler = new Scheduler(controller);

// 毎日9時に送信
scheduler.addScheduledMessage('morning', {
  cronExpression: '0 9 * * *',
  target: '送信先の名前',
  message: 'おはようございます！'
});
```

## CRON式の例

- `0 9 * * *` - 毎日9時
- `0 10 * * 1` - 毎週月曜日10時
- `*/30 * * * *` - 30分ごと
- `0 0 1 * *` - 毎月1日の0時

詳細: [crontab.guru](https://crontab.guru/)

## プロジェクト構造

```
browserLINE_Control/
├── src/
│   ├── config/          # 設定ファイル
│   ├── services/        # ビジネスロジック
│   │   ├── LineController.ts  # LINE操作のメインクラス
│   │   └── Scheduler.ts       # スケジュール管理
│   ├── types/           # TypeScript型定義
│   └── index.ts         # エントリーポイント
├── dist/                # ビルド出力
├── package.json
└── tsconfig.json
```

## 注意事項

⚠️ **重要な警告**

- このアプリは教育・個人学習目的で作成されています
- LINE公式の利用規約に違反する可能性があります
- 自動化ツールの使用によりアカウント停止のリスクがあります
- 商用利用や大量送信には使用しないでください
- 使用は自己責任でお願いします

## ライセンス

MIT

## 貢献

プルリクエストやイシューの報告を歓迎します。

## 開発

```bash
# TypeScriptのwatchモード
npm run watch

# 型チェック
npm run build
```
