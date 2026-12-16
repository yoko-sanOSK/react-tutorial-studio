/**
 * 疑似ターミナルの状態。
 *
 * Sandpack の隠しファイル `/terminal-state.js`（`export default {...};`）として保存する。
 * こうすると既存の仕組みがそのまま使える:
 * - 判定（runChecks）… ほかのファイルと同じく「コード」として渡る
 * - 下書きの自動保存 … 再読み込みしても続きから
 * - エディタのリセット … 初期状態に戻る
 * - プレビュー … Sandpack 内のコードが import して表示を切り替える
 */
import type { CreateAnswers, ProjectDescription, Question } from "@/lib/terminal/create-next-app";

export const TERMINAL_STATE_PATH = "/terminal-state.js";

export type Tone = "default" | "dim" | "bold" | "cyan" | "green" | "red" | "yellow";

/** 1行の中の、色や太さが同じ部分。 */
export type Segment = { text: string; tone?: Tone; underline?: boolean };

/** 作成途中の create-next-app（質問に答えている最中）。 */
export type Wizard = {
  /** 引数で渡された（または質問で答えた）プロジェクト名。まだなら null */
  name: string | null;
  /** 今答えている質問 */
  question: Question;
  /** ここまでの答え（customizeAlias は importAlias を聞くかどうかの判定用） */
  answers: Partial<CreateAnswers> & { customizeAlias?: boolean };
  /** オプション（--js など）で一部を指定して起動したか。名前を聞いたあと、残りは既定値で作る */
  fromFlags: boolean;
};

export type TerminalState = {
  version: 1;
  /** 今いるフォルダ（`~` か `~/プロジェクト名`） */
  cwd: string;
  /** これまでの表示（入力したコマンドの行も含む） */
  lines: Segment[][];
  /** 作ったプロジェクトと、そのときの答え */
  projects: Record<string, CreateAnswers>;
  /** 最後に作ったプロジェクトのフォルダ（`~/my-app`） */
  lastProject: string | null;
  /** 最後に作ったプロジェクトの生成物（11-② のプレビューが表示に使う） */
  lastDescription: ProjectDescription | null;
  /** 開発サーバーを起動しているプロジェクト（止まっていれば null） */
  devServer: string | null;
  /** 質問に答えている最中なら、その状態 */
  wizard: Wizard | null;
  /** 入力したコマンドの履歴（↑キー用） */
  history: string[];
};

/** 画面に残す最大の行数（保存データが大きくなりすぎないように） */
const MAX_LINES = 500;

export const INITIAL_TERMINAL_STATE: TerminalState = {
  version: 1,
  cwd: "~",
  lines: [],
  projects: {},
  lastProject: null,
  lastDescription: null,
  devServer: null,
  wizard: null,
  history: [],
};

export function serializeTerminalState(state: TerminalState): string {
  const trimmed = state.lines.length > MAX_LINES ? { ...state, lines: state.lines.slice(-MAX_LINES) } : state;
  // "/" は JSON のエスケープ "\/" にしておく。判定はコメントを取り除いたコードを読むため、
  // 文字列中の "@/*" や "//" がコメントの始まりと誤解されて中身が消えるのを防ぐ（値は変わらない）
  const json = JSON.stringify(trimmed).replace(/\//g, "\\/");
  return `// 疑似ターミナルの状態（自動で書き換わります）\nexport default ${json};\n`;
}

/** 保存されたファイルの中身から状態を読む。読めなければ初期状態。 */
export function parseTerminalState(code: string | undefined): TerminalState {
  if (!code) return INITIAL_TERMINAL_STATE;
  const start = code.indexOf("{");
  const end = code.lastIndexOf("}");
  if (start < 0 || end < start) return INITIAL_TERMINAL_STATE;
  try {
    const value = JSON.parse(code.slice(start, end + 1));
    if (value && value.version === 1 && Array.isArray(value.lines)) {
      return { ...INITIAL_TERMINAL_STATE, ...value };
    }
  } catch {
    // 壊れていたら初期状態から
  }
  return INITIAL_TERMINAL_STATE;
}

/** 表示中のプロンプト（`~/my-app $ `）。 */
export const promptSegments = (cwd: string): Segment[] => [
  { text: cwd, tone: "cyan" },
  { text: " $ ", tone: "dim" },
];
