import type { CheckContext, Step, StepResult } from "@/types/lesson";

/**
 * 判定用にコードをならす。
 *
 * コメントを落とすのが重要。初期コードには「ここに <h1> で Hello World と
 * 表示しよう」のような指示がコメントで入っているので、そのまま含有判定すると
 * 何も書かなくてもクリア扱いになってしまう。
 */
export function normalizeCode(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, " ") // ブロックコメント（JSX の {/* */} も含む）
    .replace(/(^|[^:])\/\/.*$/gm, "$1 ") // 行コメント（URL の // は除く）
    .replace(/\s+/g, " ")
    .trim();
}

/** 正規表現にいくつマッチするかを数える。 */
export function countMatches(code: string, pattern: RegExp): number {
  const global = new RegExp(
    pattern.source,
    pattern.flags.includes("g") ? pattern.flags : `${pattern.flags}g`,
  );
  return Array.from(code.matchAll(global)).length;
}

/**
 * ステップのクリア条件をすべて実行する。
 * `codes` は「ファイルパス -> 現在のコード」。
 */
export function runChecks(
  step: Step,
  codes: Record<string, string>,
): StepResult {
  const defaultFile = step.activeFile ?? Object.keys(step.files)[0];
  const normalized: Record<string, string> = {};
  for (const [path, code] of Object.entries(codes)) {
    normalized[path] = normalizeCode(code);
  }

  const results = step.checks.map((check) => {
    const targetFile = check.file ?? defaultFile;
    const context: CheckContext = {
      code: normalized[targetFile] ?? "",
      codes: normalized,
    };

    let passed = false;
    try {
      passed = check.test(context);
    } catch {
      // 判定側の不具合で画面が落ちないようにする（未達扱い）
      passed = false;
    }

    return {
      id: check.id,
      label: check.label,
      advice: check.advice,
      passed,
    };
  });

  return {
    passed: results.every((result) => result.passed),
    checks: results,
  };
}

/**
 * `fnName(` の直後から span 文字ぶんを、呼び出しごとに切り出す。
 * 「setCount に足し算を渡しているか」のように、引数の中身をざっくり見たいとき用。
 * ボタンのラベル（+1 / -1）を誤って拾わないよう、呼び出しの内側だけを対象にする。
 */
export function callArgWindows(
  code: string,
  fnName: string,
  span = 40,
): string[] {
  const pattern = new RegExp(`${fnName}\\s*\\(`, "g");
  return Array.from(code.matchAll(pattern)).map((match) => {
    const start = (match.index ?? 0) + match[0].length;
    return code.slice(start, start + span);
  });
}
