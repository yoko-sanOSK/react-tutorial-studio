/**
 * 保存済みの進捗データを整える処理（src/lib/progress-sanitize.ts）の確認スクリプト。
 *
 * カリキュラムを改名・削除したあとに、古い LocalStorage のデータを読んでも
 * 「○ / N ステップ」の数がずれず、下書きやカーソルが壊れないことを確かめる。
 */
import { FIRST_CURSOR, LESSONS, STEP_KEY_RENAMES, TOTAL_STEPS } from "../src/lib/lessons";
import { INITIAL_PROGRESS, sanitizeProgress } from "../src/lib/progress-sanitize";

let failures = 0;
function expect(label: string, actual: unknown, expected: unknown) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures += 1;
  console.log(`${ok ? "OK " : "NG "} ${label}`);
  if (!ok) {
    console.log("     期待:", JSON.stringify(expected));
    console.log("     実際:", JSON.stringify(actual));
  }
}

const last = LESSONS[LESSONS.length - 1];

// テスト用に「改名」を1件だけ登録する（本番の改名表は空）
(STEP_KEY_RENAMES as Record<string, string>)["old-lesson/old-step"] = "jsx-basics/hello-world";

const result = sanitizeProgress({
  cursor: { lessonId: last.id, stepIndex: 99 },
  layoutMode: "two",
  sidebarOpen: false,
  clearedStepKeys: [
    "jsx-basics/jsx-expression", // 有効
    "jsx-basics/jsx-expression", // 重複
    "removed-lesson/removed-step", // 削除されたステップ
    "old-lesson/old-step", // 改名されたステップ
    42, // 壊れた値
  ],
  drafts: {
    "props/pass-props": { "/App.js": "// 編集中", "/Removed.js": "// 消えたファイル", "/styles.css": 1 },
    "removed-lesson/removed-step": { "/App.js": "// 削除されたステップ" },
    "old-lesson/old-step": { "/App.js": "// 改名前の下書き" },
    "use-state/counter-state": { "/Removed.js": "// 有効なファイルが残らない" },
  },
});

expect("存在するクリア記録は残り、重複・削除済み・壊れた値は消え、改名は付け替わる", result.clearedStepKeys, [
  "jsx-basics/jsx-expression",
  "jsx-basics/hello-world",
]);
expect("下書きは、存在するステップ・存在するファイル・文字列のものだけ残る", result.drafts, {
  "props/pass-props": { "/App.js": "// 編集中" },
  "jsx-basics/hello-world": { "/App.js": "// 改名前の下書き" },
});
expect("範囲外のカーソルは、そのレッスンの最後のステップに丸められる", result.cursor, {
  lessonId: last.id,
  stepIndex: last.steps.length - 1,
});
expect("レイアウトとサイドバーの設定は保たれる", [result.layoutMode, result.sidebarOpen], ["two", false]);

expect(
  "存在しないレッスンを指すカーソルは最初のステップに戻る",
  sanitizeProgress({ cursor: { lessonId: "removed-lesson", stepIndex: 0 } }).cursor,
  FIRST_CURSOR,
);
expect(
  "形の壊れたカーソルは最初のステップに戻る",
  sanitizeProgress({ cursor: { lessonId: 1, stepIndex: "x" } }).cursor,
  FIRST_CURSOR,
);
expect("知らないレイアウトの値は 3 カラムに戻る", sanitizeProgress({ layoutMode: "four" }).layoutMode, "three");
expect("配列でないクリア記録は空になる", sanitizeProgress({ clearedStepKeys: "abc" }).clearedStepKeys, []);
expect("オブジェクトでない保存データは初期値になる", sanitizeProgress(null), INITIAL_PROGRESS);
expect("初期値はそのまま変わらない", sanitizeProgress(INITIAL_PROGRESS), INITIAL_PROGRESS);

const allKeys = LESSONS.flatMap((lesson) => lesson.steps.map((step) => `${lesson.id}/${step.id}`));
expect(
  `全ステップをクリアしたデータは ${TOTAL_STEPS} 件のまま残る`,
  sanitizeProgress({ clearedStepKeys: allKeys }).clearedStepKeys.length,
  TOTAL_STEPS,
);

console.log(failures === 0 ? "\nすべて期待どおり" : `\n${failures} 件に問題`);
process.exit(failures === 0 ? 0 : 1);
