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

/** レッスン内の1ステップ。ガイド本文と初期コードを持つ。 */
export type Step = {
  id: string;
  title: string;
  /** ガイド冒頭の解説 */
  description: string;
  /** 「覚えること」の箇条書き */
  points: string[];
  /** 課題文 */
  task: string;
  /** 「ヒントを見る」で開く文 */
  hint: string;
  /** 「書き方の例」として表示する参考コード */
  example: CodeExample;
  /** エディタに読み込む初期ファイル群。キーはパス（例: "/App.js"） */
  files: Record<string, LessonFile>;
  /** 最初に開くファイル。未指定なら files の先頭 */
  activeFile?: string;
};

/** サイドバーに並ぶレッスン1件。 */
export type Lesson = {
  id: string;
  title: string;
  summary: string;
  steps: Step[];
};

/** 「どのレッスンの何ステップ目か」を指すカーソル。 */
export type LessonCursor = {
  lessonId: string;
  stepIndex: number;
};
