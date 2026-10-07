# ログイン機能の削除

Google ログイン（Auth.js）とアカウント別の進捗保存（Prisma + SQLite）を削除し、
ログイン追加前（`143a10c`）の状態に戻す。

## 方針

ログイン機能は 1 コミット（`b7159fc`）に閉じていて、それが HEAD なので `git revert` で打ち消す。

## チェックリスト

- [x] `b7159fc` を revert（Conventional Commits 形式のメッセージ）
- [x] git 管理外の残骸を削除（`dev.db` / `src/generated/` / `.env` / `.env.example` / `skills-lock.json` / `.claude/skills/`）
- [x] `npm ci` で node_modules を lock どおりに戻す
- [x] 開発サーバーを再起動
- [x] 検証: `143a10c` との差分が `tasks/` 以外に無い
- [x] 検証: next-auth / prisma の参照が残っていない
- [x] 検証: lint / build（`/` が Static に戻る、`/login`・`/api/*` が消える）
- [x] 検証: `npm run verify:checks` が全 OK
- [x] 検証: ブラウザで `/` が直接開ける・`/login` が 404・LocalStorage 永続化と判定が動く

## レビュー

- revert コミット `8eeb428` を作成。`git diff 143a10c HEAD` は空で、ログイン追加前と完全に一致
- `src/` / `package.json` / `next.config.ts` / `.gitignore` に next-auth・prisma の参照は残っていない
- `npm ci` 後、`next-auth` / `prisma` / `@prisma/*` / `@auth/*` は node_modules から消えている
- build: ルートは `○ /` と `○ /_not-found` のみ（`/` が Static に戻った）
- `/login` と `/api/progress` は 404
- ブラウザ: `/` が直接開く・ヘッダーにアカウント表示/ログアウトが無い・判定→クリア→次へ→リロードで
  現在地（Step 2）とクリア状況（1/13）が LocalStorage から復元される
- `verify:checks`: 13 ステップすべて OK

### 範囲外で見つかったこと（未対応）

- `npm audit` で **next 16.3.5 に critical**（GHSA-vcvr-r3jv-pc5j: `next/og` の ImageResponse の RCE、
  影響範囲 `>=16.2.0 <16.3.6`）。本アプリは `next/og` を使っていないが、直接依存なので更新が望ましい。
  修正版は 16.3.6 以降（最新 16.4.0）。ほか high 11 件は eslint-config-next / shadcn / sharp などの
  開発用・推移的依存。いずれもログイン削除とは無関係で、`143a10c` の lock にも存在する
