/**
 * 疑似ターミナル（src/lib/terminal/）の確認スクリプト。
 *
 * 学習者がやりそうな打ち方（正しい流れ・cd 忘れ・綴り間違い・Ctrl+C・同じ名前・質問への回答など）を
 * コマンド解釈に流し、表示と状態が本物どおりになるかを確かめる。
 */
import { CUSTOMIZE_QUESTIONS, NEXT_VERSION } from "../src/lib/terminal/create-next-app";
import { answerQuestion, interrupt, submitCommand } from "../src/lib/terminal/shell";
import {
  INITIAL_TERMINAL_STATE,
  TERMINAL_STATE_PATH,
  parseTerminalState,
  serializeTerminalState,
  type TerminalState,
} from "../src/lib/terminal/state";
import { findStepByKey } from "../src/lib/lessons";
import { normalizeCode, runChecks } from "../src/lib/validation";

type Step = string | { answer: string | boolean } | "^C";

function run(steps: Step[], from: TerminalState = INITIAL_TERMINAL_STATE): TerminalState {
  let state = from;
  for (const step of steps) {
    if (step === "^C") state = interrupt(state);
    else if (typeof step === "string") state = submitCommand(state, step);
    else state = answerQuestion(state, step.answer);
  }
  return state;
}

const text = (state: TerminalState) =>
  state.lines.map((line) => line.map((segment) => segment.text).join("")).join("\n");

let failures = 0;
function check(label: string, ok: boolean, detail?: unknown) {
  if (!ok) failures += 1;
  console.log(`${ok ? "OK " : "NG "} ${label}`);
  if (!ok && detail !== undefined) console.log("     ", typeof detail === "string" ? detail.slice(-600) : JSON.stringify(detail));
}

// 1. 11-① の正しい流れ
{
  const s = run(["npx create-next-app@latest my-app", { answer: "recommended" }, "cd my-app", "npm run dev"]);
  const t = text(s);
  check("推奨構成で作成 → cd → npm run dev で起動する", s.devServer === "~/my-app" && s.cwd === "~/my-app" && "~/my-app" in s.projects, s);
  check("作成ログに Success! と次のコマンドの案内が出る", t.includes("Success! Created my-app at /home/you/my-app") && t.includes("  cd my-app"), t);
  check("最初の質問の答えが ✔ 付きで残る", t.includes("✔ Would you like to use the recommended Next.js defaults? › Yes, use recommended defaults"), t);
  check(`起動ログに Next.js ${NEXT_VERSION} と localhost:3000 と Ready が出る`, t.includes(`▲ Next.js ${NEXT_VERSION} (Turbopack)`) && t.includes("http://localhost:3000") && t.includes("✓ Ready"), t);
  check("推奨構成なので TypeScript と Tailwind のファイルになる", s.lastDescription?.files.includes("app/page.tsx") === true && s.lastDescription.configText.includes("@tailwindcss/turbopack"), s.lastDescription);
  const stopped = run(["^C"], s);
  check("Ctrl+C で開発サーバーが止まる", stopped.devServer === null && text(stopped).endsWith("^C"), text(stopped));
}

// 2. 名前を省略して、質問で答える（空 Enter で既定の my-app）
{
  const s = run(["npx create-next-app@latest", { answer: "" }, { answer: "recommended" }]);
  check("名前を省略すると質問され、空のままなら my-app になる", "~/my-app" in s.projects && text(s).includes("✔ What is your project named? … my-app"), text(s));
}

// 3. よくある間違い
{
  const s = run(["npx create-next-app@latest my-app", { answer: "recommended" }, "npm run dev"]);
  check("cd せずに npm run dev すると package.json がないエラーになり、起動しない",
    s.devServer === null && text(s).includes("npm error enoent Could not read package.json"), text(s));
  check("綴り間違いは command not found", text(run(["nmp run dev"])).includes("bash: nmp: command not found"));
  check("npm のサブコマンドの間違いは Unknown command", text(run(["npm rn dev"])).includes('Unknown command: "rn"'));
  check("存在しないフォルダへの cd はエラー", text(run(["cd my-app"])).includes("bash: cd: my-app: No such file or directory"));
  const dup = run(["npx create-next-app@latest my-app", { answer: "recommended" }, "npx create-next-app@latest my-app", { answer: "recommended" }]);
  check("同じ名前でもう一度作ると、ファイルが衝突するエラーになる", text(dup).includes("The directory my-app contains files that could conflict:"), text(dup));
  check("大文字を含む名前は npm の命名規則で拒否される",
    text(run(["npx create-next-app@latest MyApp"])).includes("name can no longer contain capital letters"));
  const badPrompt = run(["npx create-next-app@latest", { answer: "My App" }]);
  check("質問で不正な名前を答えると、同じ質問にとどまる", badPrompt.wizard?.question.id === "name" && text(badPrompt).includes("✖ Invalid project name"), text(badPrompt));
  const aborted = run(["npx create-next-app@latest", "^C"]);
  check("質問中の Ctrl+C で中断する", aborted.wizard === null && text(aborted).includes("Exiting."), text(aborted));
}

// 4. 11-② の流れ（1つずつ答える）
{
  const s = run([
    "npx create-next-app@latest my-app",
    { answer: "customize" },
    { answer: false }, // TypeScript
    { answer: "eslint" }, // Linter
    { answer: false }, // React Compiler
    { answer: false }, // Tailwind
    { answer: false }, // src/
    { answer: true }, // Cache Components
    { answer: false }, // alias を変えるか
    { answer: true }, // AGENTS.md
    { answer: false }, // Agent feedback
  ]);
  const a = s.projects["~/my-app"];
  check("1つずつ答えた内容でプロジェクトが作られる", a !== undefined && !a.recommended && !a.typescript && a.linter === "eslint" &&
    !a.tailwind && !a.srcDir && a.cacheComponents && a.importAlias === "@/*" && a.agentsMd && !a.agentFeedback, a);
  const files = s.lastDescription?.files ?? [];
  check("JavaScript・Tailwind なしのファイル構成になる", files.includes("jsconfig.json") && files.includes("next.config.mjs") &&
    files.includes("app/page.module.css") && !files.includes("tsconfig.json"), files);
  check("alias を変えない場合、alias の入力欄は聞かれない", !text(s).includes("What import alias"), text(s));
  check(`質問は ${CUSTOMIZE_QUESTIONS.length - 1} 個に答えて完了する`, s.wizard === null, s.wizard);

  const alias = run(["npx create-next-app@latest alias-app", { answer: "customize" }, { answer: true }, { answer: "biome" },
    { answer: false }, { answer: true }, { answer: true }, { answer: false }, { answer: true }, { answer: "~/*" }, { answer: false }, { answer: true }]);
  const b = alias.projects["~/alias-app"];
  check("alias を変えると入力欄が出て、その値になる（src/・Biome も反映）",
    b?.importAlias === "~/*" && b.linter === "biome" && b.srcDir && alias.lastDescription?.aliasTarget === "./src/*" &&
    alias.lastDescription.files.includes("biome.json"), b);

  const reuse = run(["npx create-next-app@latest second"], s);
  const options = reuse.wizard?.question.kind === "select" ? reuse.wizard.question.options.map((o) => o.value) : [];
  check("2つ目からは「reuse previous settings」が選べる", options.join(",") === "recommended,previous,customize", options);
  const reused = run([{ answer: "previous" }], reuse);
  check("前回の設定を選ぶと同じ答えで作られる", reused.projects["~/second"]?.typescript === false && reused.projects["~/second"]?.tailwind === false, reused.projects);
}

// 5. オプション指定
{
  const s = run(["npx create-next-app@latest flags-app --js --no-tailwind"]);
  const a = s.projects["~/flags-app"];
  check("--js --no-tailwind は質問なしで作られ、残りは既定値", a?.typescript === false && a.tailwind === false && a.cacheComponents === true &&
    text(s).includes("Using defaults for unprovided options:"), text(s));
  check("--yes だけなら my-app を推奨構成で作る", run(["npx create-next-app@latest --yes"]).projects["~/my-app"]?.recommended === true);
  check("知らないオプションはエラー", text(run(["npx create-next-app@latest x --foo"])).includes("error: unknown option '--foo'"));
}

// 6. 移動と一覧
{
  const s = run(["npx create-next-app@latest my-app", { answer: "recommended" }, "ls", "cd my-app", "pwd", "ls", "cd ..", "pwd"]);
  const t = text(s);
  check("ls・cd・pwd が動く", t.includes("/home/you/my-app") && t.includes("app  eslint.config.mjs") && s.cwd === "~" && t.endsWith("/home/you"), t);
  check("clear で画面が消える", run(["help", "clear"]).lines.length === 0);
}

// 7. 保存と読み込み（判定はコメントを除いて空白をならしたコードを読む）
{
  const s = run(["npx create-next-app@latest my-app", { answer: "recommended" }, "cd my-app", "npm run dev"]);
  const code = serializeTerminalState(s);
  const back = parseTerminalState(code);
  check("保存した状態を読み直すと同じになる", JSON.stringify(back) === JSON.stringify(s));
  const normalized = parseTerminalState(normalizeCode(code));
  check("判定用にならしたコードからも状態が読める", normalized.devServer === "~/my-app" && normalized.cwd === "~/my-app", normalized.devServer);
  check("壊れたファイルは初期状態になる", parseTerminalState("export default {oops").cwd === "~");
}

// 8. 判定（途中までの操作や、条件と違う答えではクリアにならない）
{
  const judge = (key: string, steps: Step[]) => {
    const step = findStepByKey(key)!;
    const result = runChecks(step, { [TERMINAL_STATE_PATH]: serializeTerminalState(run(steps)) });
    return Object.fromEntries(result.checks.map((c) => [c.id, c.passed]));
  };
  const created = judge("next-setup/create-app", ["npx create-next-app@latest my-app", { answer: "recommended" }]);
  check("11-①: 作っただけでは cd と起動が未達", created.create && !created.cd && !created.dev, created);
  const noCd = judge("next-setup/create-app", ["npx create-next-app@latest my-app", { answer: "recommended" }, "npm run dev"]);
  check("11-①: cd せずに npm run dev しても起動は未達", noCd.create && !noCd.cd && !noCd.dev, noCd);
  const stopped = judge("next-setup/create-app", ["npx create-next-app@latest my-app", { answer: "recommended" }, "cd my-app", "npm run dev", "^C"]);
  check("11-①: Ctrl+C で止めたあとは起動が未達", stopped.cd && !stopped.dev, stopped);
  const recommended = judge("next-setup/setup-questions", ["npx create-next-app@latest", { answer: "" }, { answer: "recommended" }]);
  check("11-②: 推奨構成で作ると未達", !recommended.created && !recommended.javascript, recommended);
  const tsYes = judge("next-setup/setup-questions", ["npx create-next-app@latest", { answer: "" }, { answer: "customize" },
    { answer: true }, { answer: "eslint" }, { answer: false }, { answer: false }, { answer: false }, { answer: true }, { answer: false }, { answer: true }, { answer: false }]);
  check("11-②: TypeScript を Yes にすると、その条件だけ未達", tsYes.created && !tsYes.javascript && tsYes.tailwind && tsYes.feedback && tsYes.others, tsYes);
}

console.log(failures === 0 ? "\nすべて期待どおり" : `\n${failures} 件に問題`);
process.exit(failures === 0 ? 0 : 1);
