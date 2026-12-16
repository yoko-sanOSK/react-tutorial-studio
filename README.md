# React Tutorial Studio

Next.js / React の初学者向け、インタラクティブなチュートリアルコーディングアプリです。
左のガイドを読み、中央のエディタでコードを編集すると、右のプレビューが即座に更新され、
課題を満たしているかを「判定する」で確認できます。

**公開版: https://react-tutorial-studio.vercel.app**

![React Tutorial Studio の画面。左にカリキュラムとガイド、中央にコードエディタ、右にプレビューが並ぶ](docs/screenshot.png)

## 主な機能

- **3 ペインの学習画面** — ガイド・エディタ・プレビューを並べて表示。2 カラムへの切り替えや、スマートフォン幅でのタブ切り替えにも対応
- **リアルタイムプレビュー** — ブラウザ内で React を実行する [Sandpack](https://sandpack.codesandbox.io/) を使い、入力をやめると自動で再描画
- **課題の判定とヒント** — 「判定する」でクリア条件を確認し、足りない点を具体的に表示。クリアするとお祝いのモーダルが出る
- **40 ステップのカリキュラム（15 レッスン）**
  - **React 編**（Lesson 1〜10）… JSX → Props → useState → リストと条件分岐 → ファイル分割 → フォーム → 配列の状態 → 状態のリフトアップ → useEffect → 総まとめの TODO アプリ
  - **Next.js 編**（Lesson 11〜15）… プロジェクトの立ち上げ（練習用ターミナルで `npx create-next-app` → `cd` → `npm run dev` を実際に打つ）→ App Router の基本 → ページ遷移と動的ルート → Server / Client Components → データ取得とメタデータ
- **進捗の自動保存** — 現在地・クリア状況・編集中のコードをブラウザに保存し、再読み込みしても続きから再開できる

サーバー・データベース・ログイン・環境変数は**不要**です。アプリはブラウザだけで完結し、
進捗はそのブラウザの LocalStorage に保存されます（端末やブラウザをまたいだ同期はしません）。

## はじめかた

**Node.js 20.9 以上が必要です**（Next.js 16 の要件）。`.nvmrc` に検証済みのバージョンを置いています。

```bash
git clone https://github.com/yoko-sanOSK/react-tutorial-studio.git
cd react-tutorial-studio
nvm use
npm install
npm run dev
```

http://localhost:3000 を開きます。

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド（型チェックを含む） |
| `npm run lint` | ESLint |
| `npm run verify:checks` | 全ステップの判定条件を、初期コードと模範解答の両方で検証 |
| `npm run verify:progress` | 保存済みの進捗データを今のカリキュラムに合わせて整える処理を検証 |
| `npm run verify:terminal` | 練習用ターミナルのコマンド解釈（正しい流れ・よくある間違い・質問への回答）と、その判定を検証 |

## 技術スタック

- **Next.js 16**（App Router, TypeScript）
- **Tailwind CSS v4** / **shadcn/ui** / **lucide-react**
- **@codesandbox/sandpack-react** — ブラウザ内で完結する React 実行環境
- **Zustand**（`persist`）— 進捗と編集中コードを LocalStorage に保存
- **react-markdown** — ガイド文の描画

## ディレクトリ構成

```
src/
├── app/                     … App Router のエントリ
├── components/
│   ├── layout/              … 画面のシェルと各パネル
│   ├── sandbox/             … Sandpack の組み込み
│   └── ui/                  … shadcn/ui
├── lib/
│   ├── lessons.ts           … カリキュラムのデータ（React 編の基礎 Lesson 1〜5）と全体の並び
│   ├── lessons-practice.ts  … React 編の応用 Lesson 6〜10
│   ├── lessons-next.ts      … Next.js 編 Lesson 11〜15
│   ├── next-runtime.ts      … Next.js 編のプレビューを動かす簡易ランタイム
│   ├── lesson-styles.ts     … 各ステップの styles.css に入れる共通スタイル
│   ├── validation.ts        … 課題の判定ロジック
│   ├── progress-store.ts    … 進捗の永続化（LocalStorage）
│   ├── progress-sanitize.ts … 保存済みの進捗を今のカリキュラムに合わせて整える
│   ├── terminal/            … 練習用ターミナル（状態・コマンド解釈・create-next-app の再現）
│   └── workspace-store.ts   … 現在のステップの一時状態
└── types/                   … Lesson / Step / Check などの型
```

## デプロイ

[Vercel](https://vercel.com/) にデプロイしています（https://react-tutorial-studio.vercel.app ）。
GitHub の `main` に push すると本番に、それ以外のブランチはプレビューとして自動でデプロイされます。

ビルド結果は静的に配信されるページだけで構成されています（API ルートや環境変数はありません）。
Vercel の設定は既定のまま（Framework: Next.js、環境変数なし）で動きます。
プレビュー（コードの実行）は学習者のブラウザが CodeSandbox の Sandpack に直接つなぐため、
サーバー側の設定は不要です。

```bash
npm run build
npm run start
```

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

### Lesson 11 の練習用ターミナル

Lesson 11-①・② は中央がエディタではなく **練習用ターミナル** です（ステップに `workspace: "terminal"`）。
本物の npm は動かさず、`src/lib/terminal/` がコマンドを解釈して本物そっくりの出力を返します。

- 対応するコマンド: `npx create-next-app@latest [名前] [--yes ほか主なオプション]`・`cd`・`ls`・`pwd`・`npm run dev`・`clear`・`help`、Ctrl+C
- 質問の文言・順番・既定値、作成ログ、`npm run dev` の起動ログ、よくある間違い（cd 忘れ・綴り間違い・同じ名前）の
  エラー文は、create-next-app 16.5 と npm を実際に動かして採取したものに合わせている
- 状態は隠しファイル `/terminal-state.js` に保存する。判定・下書きの保存・リセット・プレビューはこのファイルを通して
  既存の仕組みに乗る（判定はコメントを除いたコードを読むため、保存時に `/` を `\/` にしてコメントと誤解されないようにしている）
- 11-① のプレビューは、`npm run dev` するまで「接続できません」を表示する（簡易ランタイムが `/terminal-state.js` を読む）
- 出力が流れている間に打った行は予約され、流れ終わってから順に実行される（本物の端末と同じ）

### Next.js 編のプレビューは簡易ランタイムで動かしている

Sandpack には本物の Next.js（App Router）を動かすテンプレートがない（組み込みの `nextjs` は
Next.js 12 の Pages Router）ため、ステップに `runtime: "next"` を指定すると、
`src/lib/next-runtime.ts` が react テンプレートの上に次の隠しファイルを足します。

- `/node_modules/next/link.js` などの代わりの部品 … 学習者は本物どおり `import Link from "next/link"` と書ける。
  **node_modules 配下は古い JSX 変換で扱われるため、ここには JSX を書かない**（`createElement` を使う）
- `/__runtime.js` … `app/` のファイル構成からルーティングし、レイアウトの入れ子・`loading.js`・
  `notFound()`・`metadata.title`・async な Server Component（`use()` で待つ）を再現。疑似ブラウザのバー（戻る・タブ・URL 欄）付き
- `/index.js` … ステップのファイル一覧から作るルート表

**Next.js のステップでは、コードを編集するたびにプレビューを読み込み直します**
（`src/components/sandbox/next-preview-refresher.tsx`）。Sandpack は編集したファイルだけを差し替える
ホットリロードを行いますが、ランタイムのルート表が古いページ関数を握ったままになり、
編集が画面に反映されないためです。表示中の URL と戻る履歴はランタイムが sessionStorage に
ステップごとに保存しているので、読み込み直しても元のページに戻りません。

本物との違い: サーバーでは動かないため、Route Handler・Server Actions・キャッシュ・`redirect` は再現しません。
Server Component で Hooks を使ってもエラーにならないので、`"use client"` の有無は判定で確認しています。

## レッスンを追加・編集するには

1. `src/lib/lessons.ts`（React 編の基礎）・`src/lib/lessons-practice.ts`（React 編の応用）・`src/lib/lessons-next.ts`（Next.js 編）にステップを足す（`description` / `points` / `task` / `hint` はマークダウン）。Next.js のステップには `runtime: "next"` を付け、`app/` 以下にファイルを置く
2. `checks` にクリア条件を書く。**判定前にコメントは除去される**ので、
   初期コード内の指示文（例:「ここに `<h1>` で Hello World と表示しよう」）で
   誤クリアする心配はありません
3. `scripts/verify-checks.ts` に模範解答を追加し、`npm run verify:checks` を通す
4. 既存のレッスンやステップの id を変えたときは、`src/lib/lessons.ts` の `STEP_KEY_RENAMES` に旧キー → 新キーを足す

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

### 進捗データの互換性 — 対応済み

進捗は `clearedStepKeys`（`lessonId/stepId` の配列）と下書きを LocalStorage に保存しています
（キー `react-tutorial-studio/progress`。**キー名は変えないこと**。変えると全員の進捗が消えます）。
読み込むたびに `src/lib/progress-sanitize.ts` の `sanitizeProgress()` を通し、今のカリキュラムに合わせて整えます。

- 存在しないステップのクリア記録・下書き、存在しないファイルの下書きは取り除く（「○ / N ステップ」の数がずれない）
- 範囲外のカーソルは丸め、壊れた値は初期値に戻す

カリキュラムを変えるときは次のとおりです。

- **ステップを追加・削除する** … 何もしなくてよい（削除したステップの記録は自動で取り除かれる）
- **レッスンやステップの id を変える（改名）** … `src/lib/lessons.ts` の `STEP_KEY_RENAMES` に
  `"旧lessonId/旧stepId": "新lessonId/新stepId"` を1行足す。クリア記録と下書きが引き継がれる
- 確認は `npm run verify:progress`

---

## ライセンス

このリポジトリにはオープンソースライセンスを付与していません（All rights reserved）。
コードの閲覧は自由ですが、複製・改変・再配布には作者の許可が必要です。
