# React Tutorial Studio

Next.js / React の初学者向け、インタラクティブなチュートリアルコーディングアプリです。
左のガイドを読み、中央のエディタでコードを編集すると、右のプレビューが即座に更新され、
課題を満たしているかを「判定する」で確認できます。

## 開発環境

**Node.js 20.9 以上が必要です**（Next.js 16 の要件）。`.nvmrc` に検証済みのバージョンを置いています。

```bash
nvm use
npm install
cp .env.example .env
```

`.env` に値を入れてから（次節「Google ログインの設定」を参照）、データベースを作成して起動します。

```bash
npx prisma migrate dev
npm run dev
```

http://localhost:3000 を開きます。**ログインしないとアプリは使えません**（`/login` に転送されます）。

### Google ログインの設定

Google の OAuth クライアントは各自で作成する必要があります。

1. [Google Cloud Console の認証情報](https://console.cloud.google.com/apis/credentials) で
   「OAuth クライアント ID を作成」→ 種類は **ウェブ アプリケーション**
2. **承認済みのリダイレクト URI** に次を追加
   - `http://localhost:3000/api/auth/callback/google`
   - 本番環境があれば `https://<ドメイン>/api/auth/callback/google` も
3. 発行された値を `.env` の `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET` に設定
4. `AUTH_SECRET` を生成して設定（`openssl rand -base64 33`）

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド（型チェックを含む） |
| `npm run lint` | ESLint |
| `npm run verify:checks` | 全ステップの判定条件を、初期コードと模範解答の両方で検証 |

## 技術スタック

- **Next.js 16**（App Router, TypeScript）
- **Tailwind CSS v4** / **shadcn/ui** / **lucide-react**
- **@codesandbox/sandpack-react** — ブラウザ内で完結する React 実行環境
- **Zustand**（`persist`）— 進捗と編集中コードを LocalStorage に保存
- **react-markdown** — ガイド文の描画
- **Auth.js (NextAuth v5)** — Google ログイン（JWT セッション）
- **Prisma + SQLite** — アカウントごとの進捗の保存

## ディレクトリ構成

```
src/
├── app/                     … App Router のエントリ
├── components/
│   ├── layout/              … 画面のシェルと各パネル
│   ├── sandbox/             … Sandpack の組み込み
│   └── ui/                  … shadcn/ui
├── lib/
│   ├── lessons.ts           … カリキュラムのデータ（全レッスン）
│   ├── validation.ts        … 課題の判定ロジック
│   ├── progress-store.ts    … 進捗の保持（LocalStorage + サーバー同期）
│   ├── workspace-store.ts   … 現在のステップの一時状態
│   └── prisma.ts            … Prisma Client のシングルトン
├── auth.ts                  … Auth.js（Google ログイン）の設定
├── app/
│   ├── login/               … ログイン画面
│   ├── api/auth/…           … Auth.js のエンドポイント
│   └── api/progress/        … 進捗の取得・保存
└── types/                   … Lesson / Step / Check などの型
```

## 認証と進捗の保存

- ログインは **Google のみ**。セッションは JWT 方式で、セッション用のテーブルは持ちません
- 未ログインで `/` を開くと `/login` に転送されます（`src/app/page.tsx` のサーバー側で判定）
- **アカウントに保存するのは「現在のレッスン/ステップ」と「クリア済みステップ」だけ**です。
  編集中のコードはサーバーに送らず、これまでどおりブラウザの LocalStorage に置いています
- 別のアカウントでログインし直すと、この端末に残っていた進捗は破棄されます
  （`progress-store` の `ownerId` で判定。前の人の進捗を新しいアカウントに
  引き継いでしまうのを防ぐため）
- サーバーに記録がない初回ログイン時は、その端末の進捗をそのまま登録します

### データベースを差し替えるには

既定は開発用の SQLite（プロジェクト直下の `dev.db`）です。
**サーバーレス環境にデプロイする場合はファイル DB が使えない**ので、Postgres などへの
差し替えが必要です。変更点は3か所だけです。

1. `prisma/schema.prisma` の `datasource db { provider }`
2. `src/lib/prisma.ts` のドライバアダプタ（`@prisma/adapter-better-sqlite3` → `@prisma/adapter-pg` など）
3. `.env` の `DATABASE_URL`

## 設計上の注意

### React Strict Mode を無効にしている

`next.config.ts` で `reactStrictMode: false` にしています。Strict Mode の二重マウントで
Sandpack のバンドラークライアントと iframe のハンドシェイクが成立せず、
**初回のバンドル以降プレビューが更新されなくなる**ためです。詳細は同ファイルのコメントを参照。

### ガイド文に生の HTML は書けない

`react-markdown` は既定で生の HTML を描画しません。ガイド本文に `<h1>` のようなタグを
出したいときは、必ずバッククォートで囲んでインラインコードとして書いてください。
素で書くと画面から消えます。

### Sandpack に渡す値の参照は固定する

`SandpackProvider` の `files` / `options` を毎レンダリング作り直すと、内部状態がリセットされたり
再バンドルのデバウンスが永久にリセットされたりします。`useMemo` で参照を固定してください。

## レッスンを追加・編集するには

1. `src/lib/lessons.ts` にステップを足す（`description` / `points` / `task` / `hint` はマークダウン）
2. `checks` にクリア条件を書く。**判定前にコメントは除去される**ので、
   初期コード内の指示文（例:「ここに `<h1>` で Hello World と表示しよう」）で
   誤クリアする心配はありません
3. `scripts/verify-checks.ts` に模範解答を追加し、`npm run verify:checks` を通す

---

## 既知の課題 / 今後の検討事項

### 判定ロジックの B 案（レンダリング結果による判定）— 保留

現在の判定は **A 案（文字列検証）** です。`checks` の `test` に正規表現などを書き、
編集中のコードを検査しています。実装が軽く、未達の理由を具体的に示せる一方で、
**書き方の自由度に弱い**という弱点があります（意図どおり動いていても、
想定と違う書き方だと未達になりうる）。

**B 案**は Sandpack のプレビュー（iframe）の DOM を読み、
「実際に画面に Hello World が表示されているか」で判定する方式です。
書き方に縛られない代わりに、以下のコストがあります。

- プレビューは別オリジンの iframe なので、DOM を直接読めない。
  バンドル対象のコードに検査用スクリプトを注入し、`postMessage` で結果を返す仕組みが要る
- バンドル完了を待つ必要があり、判定が非同期になる
- 描画されていれば通ってしまうため、「`useState` を使うこと」のような
  **書き方を問う課題**には使えない（A 案との併用が前提）

判定の入り口は `CheckContext` を経由する形にしてあるため、
**B 案を足すときも既存の `checks` は書き換え不要**です。
`CheckContext` に DOM 由来の情報を足し、`runChecks` を非同期化すれば載せられます。

### 進捗データの互換性 — 保留

進捗は `clearedStepKeys`（`lessonId/stepId` の配列）で LocalStorage に保存しています。
ステップ ID で保存しているため既存のクリア状況は残りますが、
**カリキュラムの構成を変えると「全 N ステップ中◯」の分母が変わり、
既存ユーザーには進捗率が下がって見えます**。

`normalizeCursor()` があるので壊れはしません（範囲外のカーソルは丸められます）が、
正式にリリースする段階では `progress-store.ts` の `persist` の `version` を上げ、
`migrate` でデータを移行する対応が必要です。現状は開発中のため保留しています。
