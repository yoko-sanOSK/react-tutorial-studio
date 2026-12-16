/**
 * LocalStorage から読んだ進捗データを、今のカリキュラムに合わせて整える。
 *
 * カリキュラムは公開後も変わりうる（ステップの追加・改名・削除）。保存データは利用者の
 * ブラウザにしかないので、読み込みのたびにここを通して、次のずれを直す:
 *
 * - 改名したステップのクリア記録・下書きを、新しいキーに付け替える（STEP_KEY_RENAMES）
 * - 存在しないステップのクリア記録・下書きを取り除く（「○ / N ステップ」の数がずれない）
 * - 存在しないファイルの下書きを取り除く
 * - 範囲外のカーソルを丸め、壊れた値は初期値に戻す
 *
 * React やブラウザに依存しない純粋関数なので、scripts/verify-progress.ts から検証できる。
 */
import {
  ALL_STEP_KEYS,
  FIRST_CURSOR,
  STEP_KEY_RENAMES,
  findStepByKey,
  normalizeCursor,
} from "@/lib/lessons";
import type { LayoutMode } from "@/types/layout";
import type { LessonCursor } from "@/types/lesson";

/** ステップごとの「ファイルパス -> 編集後のコード」。初期コードと違うものだけ持つ。 */
export type StepDraft = Record<string, string>;

/** LocalStorage に保存する進捗データ。 */
export type PersistedProgress = {
  cursor: LessonCursor;
  layoutMode: LayoutMode;
  sidebarOpen: boolean;
  /** クリア済みステップの保存キー（`lessonId/stepId`） */
  clearedStepKeys: string[];
  drafts: Record<string, StepDraft>;
};

export const INITIAL_PROGRESS: PersistedProgress = {
  cursor: FIRST_CURSOR,
  layoutMode: "three",
  sidebarOpen: true,
  clearedStepKeys: [],
  drafts: {},
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const renamed = (key: string) => STEP_KEY_RENAMES[key] ?? key;

function sanitizeCleared(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const keys = value
    .filter((key): key is string => typeof key === "string")
    .map(renamed)
    .filter((key) => ALL_STEP_KEYS.has(key));
  return [...new Set(keys)];
}

function sanitizeDrafts(value: unknown): Record<string, StepDraft> {
  if (!isRecord(value)) return {};
  const drafts: Record<string, StepDraft> = {};

  for (const [rawKey, rawDraft] of Object.entries(value)) {
    const key = renamed(rawKey);
    const step = findStepByKey(key);
    if (!step || !isRecord(rawDraft)) continue;

    const draft: StepDraft = {};
    for (const [path, code] of Object.entries(rawDraft)) {
      if (typeof code === "string" && path in step.files) draft[path] = code;
    }
    // 改名で旧キーと新キーの両方が残っていた場合は、新キー側（後から来た方）を優先する
    if (Object.keys(draft).length > 0) drafts[key] = { ...drafts[key], ...draft };
  }
  return drafts;
}

function sanitizeCursor(value: unknown): LessonCursor {
  if (!isRecord(value)) return FIRST_CURSOR;
  const { lessonId, stepIndex } = value;
  if (typeof lessonId !== "string" || typeof stepIndex !== "number" || !Number.isFinite(stepIndex)) {
    return FIRST_CURSOR;
  }
  return normalizeCursor({ lessonId, stepIndex: Math.trunc(stepIndex) });
}

/** 保存データ（形が分からない値）を、今のカリキュラムで有効な進捗データにする。 */
export function sanitizeProgress(value: unknown): PersistedProgress {
  if (!isRecord(value)) return INITIAL_PROGRESS;
  return {
    cursor: sanitizeCursor(value.cursor),
    layoutMode: value.layoutMode === "two" ? "two" : "three",
    sidebarOpen: typeof value.sidebarOpen === "boolean" ? value.sidebarOpen : true,
    clearedStepKeys: sanitizeCleared(value.clearedStepKeys),
    drafts: sanitizeDrafts(value.drafts),
  };
}
