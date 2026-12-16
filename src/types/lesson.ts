/** Sandpack に渡す1ファイル分の定義。 */
export type LessonFile = {
  code: string;
  /** エディタで編集させない（雛形として見せるだけの）ファイル */
  readOnly?: boolean;
  /** ファイルツリーに出さない（裏で動いているだけの）ファイル */
  hidden?: boolean;
};

/** ガイドに載せる参考コード。課題の答えそのものではなく、同じ書き方の見本。 */
export type CodeExample = {
  /** コードブロックの上に出す短い説明 */
  caption: string;
  code: string;
};

/**
 * 判定関数に渡される情報。
 * いまは編集中のコードだけだが、将来レンダリング結果を見る判定を足すときは
 * ここにフィールドを増やせば既存の Check はそのまま使える。
 */
export type CheckContext = {
  /** 判定対象ファイルのコード（Check.file 未指定なら activeFile のもの） */
  code: string;
  /** ステップ内の全ファイル（パス -> コード） */
  codes: Record<string, string>;
};

/** 課題のクリア条件1つぶん。 */
export type Check = {
  id: string;
  /** 「〜できているか」を表す短いラベル */
  label: string;
  /** 判定対象ファイル。省略時は activeFile */
  file?: string;
  /** 満たせていないときに出す具体的なアドバイス（マークダウン） */
  advice: string;
  test: (context: CheckContext) => boolean;
};

/** 1つの Check の判定結果。 */
export type CheckResult = {
  id: string;
  label: string;
  advice: string;
  passed: boolean;
};

/** ステップ全体の判定結果。 */
export type StepResult = {
  passed: boolean;
  checks: CheckResult[];
};

/** レッスン内の1ステップ。ガイド本文と初期コードを持つ。 */
export type Step = {
  id: string;
  title: string;
  /**
   * ガイド冒頭の解説（マークダウン）。
   *
   * 生の HTML は描画されないので、`<h1>` のようなタグを本文に出すときは
   * 必ずバッククォートで囲んでインラインコードにすること。
   * description / points / task / hint / Check.advice すべて同じ。
   */
  description: string;
  /** 「覚えること」の箇条書き（各項目がマークダウン） */
  points: string[];
  /** 課題文（マークダウン） */
  task: string;
  /** 「ヒントを見る」で開く文（マークダウン） */
  hint: string;
  /** 「書き方の例」として表示する参考コード */
  example: CodeExample;
  /** 「判定する」で確認するクリア条件。上から順に表示される */
  checks: Check[];
  /** エディタに読み込む初期ファイル群。キーはパス（例: "/App.js"） */
  files: Record<string, LessonFile>;
  /** 最初に開くファイル。未指定なら files の先頭 */
  activeFile?: string;
  /**
   * プレビューの実行方法。
   * - "react"（既定）: Sandpack の react テンプレートをそのまま使う
   * - "next": `app/` フォルダの構成からページを組み立てる簡易 Next.js ランタイムを裏で足す
   *   （src/lib/next-runtime.ts）
   */
  runtime?: "react" | "next";
  /**
   * 中央のペインに何を置くか。
   * - "editor"（既定）: コードエディタ
   * - "terminal": 疑似ターミナル（src/components/layout/terminal-panel.tsx）。状態は
   *   隠しファイル `/terminal-state.js`（src/lib/terminal/state.ts）に保存し、判定もそれを読む
   */
  workspace?: "editor" | "terminal";
};

/** サイドバーで見出しを分ける「編」。 */
export type Track = "react" | "next";

/** サイドバーに並ぶレッスン1件。 */
export type Lesson = {
  id: string;
  title: string;
  summary: string;
  /** どの編に属するか。未指定なら "react" */
  track?: Track;
  steps: Step[];
};

/** 「どのレッスンの何ステップ目か」を指すカーソル。 */
export type LessonCursor = {
  lessonId: string;
  stepIndex: number;
};
