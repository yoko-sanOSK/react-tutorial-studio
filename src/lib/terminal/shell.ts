/**
 * 疑似ターミナルのコマンド解釈（React に依存しない純粋関数）。
 *
 * 状態を受け取り、新しい状態を返す。画面（terminal-panel.tsx）はこれを呼ぶだけ。
 * scripts/verify-terminal.ts から、いろいろな打ち方で検証している。
 *
 * 再現するコマンド: npx create-next-app@latest / cd / ls / pwd / npm run dev / clear / help と Ctrl+C。
 * エラーの文言は実機（bash・npm・create-next-app）の出力に合わせている。
 */
import {
  CUSTOMIZE_QUESTIONS,
  HOME_DIR,
  NAME_QUESTION,
  RECOMMENDED,
  creationLog,
  defaultsQuestion,
  describeProject,
  devServerLog,
  validateProjectName,
  type CreateAnswers,
  type Linter,
  type Question,
} from "@/lib/terminal/create-next-app";
import {
  promptSegments,
  type Segment,
  type TerminalState,
  type Wizard,
} from "@/lib/terminal/state";

const plain = (text: string): Segment[] => [{ text }];
const red = (text: string): Segment[] => [{ text, tone: "red" }];

function append(state: TerminalState, lines: Segment[][]): TerminalState {
  return { ...state, lines: [...state.lines, ...lines] };
}

/** `~/my-app` → `my-app` */
const baseName = (path: string) => path.split("/").pop() ?? path;
/** `~/my-app` → `/home/you/my-app` */
const absolute = (path: string) => path.replace(/^~/, HOME_DIR);

// ---------------------------------------------------------------------------
// 入力行
// ---------------------------------------------------------------------------

/** Enter で確定したコマンド行を実行する（質問に答えている最中は呼ばない）。 */
export function submitCommand(state: TerminalState, rawInput: string): TerminalState {
  const input = rawInput.trim();
  let next = append(state, [[...promptSegments(state.cwd), { text: rawInput }]]);
  if (input === "") return next;
  next = { ...next, history: [...next.history, input].slice(-50) };

  const [command, ...args] = input.split(/\s+/);

  switch (command) {
    case "clear":
      return { ...next, lines: [] };
    case "help":
      return append(next, HELP);
    case "pwd":
      return append(next, [plain(absolute(next.cwd))]);
    case "ls":
      return append(next, listDirectory(next, args));
    case "cd":
      return changeDirectory(next, args[0]);
    case "npx":
      return runNpx(next, args);
    case "npm":
      return runNpm(next, args);
    default:
      return append(next, [plain(`bash: ${command}: command not found`)]);
  }
}

const HELP: Segment[][] = [
  [{ text: "このターミナルで使えるコマンド（練習用に再現したものです）", tone: "dim" }],
  plain("  npx create-next-app@latest [名前]   Next.js のプロジェクトを作る"),
  plain("  cd <フォルダ名>                      フォルダに移動する（cd .. で1つ上へ）"),
  plain("  ls                                  今いるフォルダの中身を見る"),
  plain("  pwd                                 今いるフォルダの場所を表示する"),
  plain("  npm run dev                         開発サーバーを起動する（Ctrl+C で止める）"),
  plain("  clear                               画面を消す"),
];

// ---------------------------------------------------------------------------
// ls / cd
// ---------------------------------------------------------------------------

function listDirectory(state: TerminalState, args: string[]): Segment[][] {
  if (args.some((arg) => !arg.startsWith("-"))) {
    return [plain("（このターミナルでは、引数なしの ls だけを再現しています）")];
  }
  if (state.cwd === "~") {
    const dirs = Object.keys(state.projects).map(baseName).sort();
    return dirs.length === 0 ? [] : [dirs.map((dir) => ({ text: dir, tone: "cyan" as const }))
      .flatMap((segment, i) => (i === 0 ? [segment] : [{ text: "  " }, segment]))];
  }
  const answers = state.projects[state.cwd];
  if (!answers) return [];
  const top = new Set<string>(["node_modules"]);
  for (const file of describeProject(answers).files) top.add(file.split("/")[0]);
  const entries = [...top].filter((entry) => !entry.startsWith(".")).sort();
  const isDir = (entry: string) => ["app", "src", "public", "node_modules"].includes(entry);
  return [entries.flatMap((entry, i) => [
    ...(i === 0 ? [] : [{ text: "  " }]),
    { text: entry, tone: isDir(entry) ? ("cyan" as const) : ("default" as const) },
  ])];
}

function changeDirectory(state: TerminalState, target: string | undefined): TerminalState {
  if (target === undefined || target === "~" || target === "~/") return { ...state, cwd: "~" };

  let path: string;
  if (target === "..") {
    path = state.cwd === "~" ? "~" : state.cwd.slice(0, state.cwd.lastIndexOf("/")) || "~";
  } else if (target === ".") {
    path = state.cwd;
  } else if (target.startsWith("~/")) {
    path = target.replace(/\/+$/, "");
  } else {
    path = `${state.cwd}/${target.replace(/^\.\//, "").replace(/\/+$/, "")}`;
  }

  if (path === "~" || path in state.projects) return { ...state, cwd: path };
  return append(state, [plain(`bash: cd: ${target}: No such file or directory`)]);
}

// ---------------------------------------------------------------------------
// npm
// ---------------------------------------------------------------------------

function npmNoPackageJson(state: TerminalState): Segment[][] {
  const file = `${absolute(state.cwd)}/package.json`;
  return [
    red("npm error code ENOENT"),
    red("npm error syscall open"),
    red(`npm error path ${file}`),
    red("npm error errno -2"),
    red(`npm error enoent Could not read package.json: Error: ENOENT: no such file or directory, open '${file}'`),
    red("npm error enoent This is related to npm not being able to find a file."),
    red("npm error enoent"),
    [{ text: "（package.json があるプロジェクトのフォルダに cd してから実行します）", tone: "yellow" }],
  ];
}

function runNpm(state: TerminalState, args: string[]): TerminalState {
  const [sub, script] = args;
  if (!sub) {
    return append(state, [plain("npm <command>"), plain(""), plain("Usage:"), plain(""), plain("npm run <script>"), plain("npm install")]);
  }

  const answers = state.projects[state.cwd];

  if (sub === "run" || sub === "run-script" || sub === "start" || sub === "test") {
    const name = sub === "start" || sub === "test" ? sub : script;
    if (!answers) return append(state, npmNoPackageJson(state));
    if (!name) {
      return append(state, [
        plain(`Scripts available in ${baseName(state.cwd)}@0.1.0 via \`npm run-script\`:`),
        ...describeProject(answers).scripts.flatMap((line) => {
          const [script, body] = line.replace(/"/g, "").split(": ");
          return [plain(`  ${script}`), plain(`    ${body}`)];
        }),
      ]);
    }
    if (name === "dev") {
      return {
        ...append(state, devServerLog(baseName(state.cwd), answers)),
        devServer: state.cwd,
      };
    }
    const known = describeProject(answers).scripts.some((line) => line.startsWith(`"${name}"`));
    if (!known) {
      return append(state, [red(`npm error Missing script: "${name}"`), red("npm error"),
        red("npm error To see a list of scripts, run:"), red("npm error   npm run")]);
    }
    return append(state, [plain(""), plain(`> ${baseName(state.cwd)}@0.1.0 ${name}`), plain(""),
      [{ text: "（このチュートリアルでは npm run dev だけを再現しています）", tone: "yellow" }]]);
  }

  if (sub === "install" || sub === "i") {
    if (!answers) return append(state, npmNoPackageJson(state));
    return append(state, [plain(""), plain("up to date, audited 353 packages in 1s"), plain(""), plain("found 0 vulnerabilities")]);
  }

  return append(state, [plain(`Unknown command: "${sub}"`), plain(""), plain("To see a list of supported npm commands, run:"), plain("  npm help")]);
}

// ---------------------------------------------------------------------------
// npx create-next-app
// ---------------------------------------------------------------------------

/** フラグ → 答えの対応（create-next-app --help の内容） */
const FLAG_ANSWERS: Record<string, Partial<CreateAnswers>> = {
  "--ts": { typescript: true },
  "--typescript": { typescript: true },
  "--js": { typescript: false },
  "--javascript": { typescript: false },
  "--tailwind": { tailwind: true },
  "--no-tailwind": { tailwind: false },
  "--eslint": { linter: "eslint" },
  "--biome": { linter: "biome" },
  "--no-linter": { linter: "none" },
  "--react-compiler": { reactCompiler: true },
  "--no-react-compiler": { reactCompiler: false },
  "--src-dir": { srcDir: true },
  "--no-src-dir": { srcDir: false },
  "--cache-components": { cacheComponents: true },
  "--no-cache-components": { cacheComponents: false },
  "--agents-md": { agentsMd: true },
  "--no-agents-md": { agentsMd: false },
  "--agent-feedback": { agentFeedback: true },
  "--no-agent-feedback": { agentFeedback: false },
};
/** 結果に影響しないので受け付けるだけのフラグ */
const IGNORED_FLAGS = new Set(["--app", "--use-npm", "--turbopack", "--skip-install", "--disable-git"]);

function runNpx(state: TerminalState, args: string[]): TerminalState {
  const [pkg, ...rest] = args;
  if (!pkg) {
    return append(state, [red("npm error could not determine executable to run")]);
  }
  if (!/^create-next-app(@latest|@[\d.]+)?$/.test(pkg)) {
    return append(state, [red(`npm error 404 Not Found - GET https://registry.npmjs.org/${pkg.replace(/@.*$/, "")} - Not found`),
      [{ text: "（パッケージ名を確かめましょう。例: npx create-next-app@latest my-app）", tone: "yellow" }]]);
  }

  let name: string | null = null;
  let yes = false;
  const flags: Partial<CreateAnswers> = {};
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === "--yes" || arg === "-y") yes = true;
    else if (arg === "--import-alias") {
      flags.importAlias = rest[i + 1] ?? "@/*";
      i += 1;
    } else if (arg in FLAG_ANSWERS) Object.assign(flags, FLAG_ANSWERS[arg]);
    else if (IGNORED_FLAGS.has(arg)) continue;
    else if (arg.startsWith("-")) return append(state, [red(`error: unknown option '${arg}'`)]);
    else if (name === null) name = arg;
  }

  if (name !== null) {
    const invalid = validateProjectName(name);
    if (invalid) {
      return append(state, [
        red(`Could not create a project called "${name}" because of npm naming restrictions:`),
        red(`    * ${invalid}`),
      ]);
    }
  }

  const hasFlags = Object.keys(flags).length > 0;
  if (name !== null && (yes || hasFlags)) {
    return createProject(state, name, buildAnswers(flags, yes), hasFlags ? flags : null);
  }
  if (name === null && yes) {
    return createProject(state, "my-app", buildAnswers(flags, true), null);
  }

  const wizard: Wizard =
    name === null
      ? { name: null, question: NAME_QUESTION, answers: flags, fromFlags: hasFlags }
      : { name, question: defaultsQuestion(state.lastProject !== null), answers: flags, fromFlags: hasFlags };
  return { ...state, wizard };
}

function buildAnswers(flags: Partial<CreateAnswers>, recommended: boolean): CreateAnswers {
  return { ...RECOMMENDED, ...flags, recommended: recommended && Object.keys(flags).length === 0 };
}

/** フラグで一部だけ指定したときに表示される一覧（実機の文言どおり） */
function unprovidedDefaultsLines(flags: Partial<CreateAnswers>): Segment[][] {
  const rows: [keyof CreateAnswers, string][] = [
    ["typescript", "  --ts                    TypeScript (use --js for JavaScript)"],
    ["linter", "  --eslint                ESLint (use --biome for Biome, --no-eslint for None)"],
    ["reactCompiler", "  --no-react-compiler     No React Compiler (use --react-compiler for React Compiler)"],
    ["tailwind", "  --tailwind              Tailwind CSS (use --no-tailwind for No Tailwind CSS)"],
    ["srcDir", "  --no-src-dir            No src/ directory (use --src-dir for src/ directory)"],
    ["cacheComponents", "  --cache-components      Cache Components (use --no-cache-components for No Cache Components)"],
    ["agentsMd", "  --agents-md             AGENTS.md (use --no-agents-md for No AGENTS.md)"],
    ["agentFeedback", "  --no-agent-feedback     No agent feedback (use --agent-feedback for Agent feedback)"],
    ["importAlias", '  --import-alias          "@/*"'],
  ];
  const missing = rows.filter(([key]) => !(key in flags));
  if (missing.length === 0) return [];
  return [plain(""), plain("Using defaults for unprovided options:"), plain(""), ...missing.map(([, line]) => plain(line)), plain("")];
}

function createProject(
  state: TerminalState,
  name: string,
  answers: CreateAnswers,
  partialFlags: Partial<CreateAnswers> | null,
): TerminalState {
  const path = state.cwd === "~" ? `~/${name}` : `${state.cwd}/${name}`;
  const existing = state.projects[path];
  if (existing) {
    const conflicts = ["AGENTS.md", "README.md", ...describeProject(existing).files.filter((f) => !f.includes("/") && !f.startsWith("."))];
    return {
      ...append(state, [
        plain(`The directory ${name} contains files that could conflict:`),
        plain(""),
        ...[...new Set([...conflicts, "app/", "node_modules/", "public/"])].sort().map((f) => plain(`  ${f}`)),
        plain(""),
        plain("Either try using a new directory name, or remove the files listed above."),
      ]),
      wizard: null,
    };
  }

  // 「Using defaults for unprovided options」は、フラグで一部だけ指定した場合（--yes なし）に出る。
  // （実機は --yes なしのフラグ指定時、表示ののち未指定分を既定値で埋める）
  const defaultsNote = partialFlags ? unprovidedDefaultsLines(partialFlags) : [];

  return {
    ...append(state, [...defaultsNote, ...creationLog(name, answers)]),
    projects: { ...state.projects, [path]: answers },
    lastProject: path,
    lastDescription: describeProject(answers),
    wizard: null,
  };
}

// ---------------------------------------------------------------------------
// 質問への回答
// ---------------------------------------------------------------------------

/** 質問の答えが確定したときの行（✔ ...）。 */
function confirmedLine(question: Question, value: string | boolean): Segment[] {
  const head: Segment[] = [{ text: "✔", tone: "green" }, { text: " " }, { text: question.message, tone: "bold" }];
  if (question.kind === "toggle") {
    const yes = value === true;
    return [
      ...head,
      { text: " … ", tone: "dim" },
      yes ? { text: "No" } : { text: "No", tone: "cyan", underline: true },
      { text: " / ", tone: "dim" },
      yes ? { text: "Yes", tone: "cyan", underline: true } : { text: "Yes" },
    ];
  }
  if (question.kind === "select") {
    const option = question.options.find((o) => o.value === value);
    return [...head, { text: " › ", tone: "dim" }, { text: option?.label ?? String(value) }];
  }
  return [...head, { text: " … ", tone: "dim" }, { text: String(value) }];
}

/**
 * 今の質問に答える。
 * - text: 入力した文字列（空なら既定値）
 * - select: 選んだ選択肢の value
 * - toggle: true / false
 */
export function answerQuestion(state: TerminalState, value: string | boolean): TerminalState {
  const wizard = state.wizard;
  if (!wizard) return state;
  const q = wizard.question;

  // プロジェクト名
  if (q.id === "name") {
    const name = typeof value === "string" && value.trim() !== "" ? value.trim() : q.initial;
    const invalid = validateProjectName(name);
    if (invalid) {
      return append(state, [red(`✖ Invalid project name: ${invalid}`)]);
    }
    const next = append(state, [confirmedLine(q, name)]);
    if (wizard.fromFlags) {
      const flags = { ...wizard.answers };
      delete flags.customizeAlias;
      return createProject(next, name, buildAnswers(flags, false), flags);
    }
    return { ...next, wizard: { ...wizard, name, question: defaultsQuestion(state.lastProject !== null) } };
  }

  // 最初の質問（推奨構成 / 前回の設定 / 1つずつ）
  if (q.id === "defaults") {
    const next = append(state, [confirmedLine(q, value)]);
    const name = wizard.name ?? "my-app";
    if (value === "recommended") return createProject(next, name, { ...RECOMMENDED, recommended: true }, null);
    if (value === "previous" && state.lastProject) {
      const previous = state.projects[state.lastProject];
      return createProject(next, name, { ...previous, recommended: false }, null);
    }
    return { ...next, wizard: { ...wizard, question: CUSTOMIZE_QUESTIONS[0] } };
  }

  // 1つずつの質問
  const answers = { ...wizard.answers };
  if (q.kind === "toggle") (answers as Record<string, unknown>)[q.id] = value === true;
  else if (q.id === "linter") answers.linter = value as Linter;
  else if (q.id === "importAlias") answers.importAlias = typeof value === "string" && value.trim() !== "" ? value.trim() : q.initial;

  const shown = q.id === "importAlias" ? answers.importAlias! : value;
  const next = append(state, [confirmedLine(q, shown)]);

  let index = CUSTOMIZE_QUESTIONS.findIndex((item) => item.id === q.id) + 1;
  // alias を変えない（No）なら、alias の入力欄は飛ばす
  if (CUSTOMIZE_QUESTIONS[index]?.id === "importAlias" && !answers.customizeAlias) index += 1;

  const following = CUSTOMIZE_QUESTIONS[index];
  if (following) return { ...next, wizard: { ...wizard, answers, question: following } };

  const final: CreateAnswers = {
    recommended: false,
    typescript: answers.typescript ?? RECOMMENDED.typescript,
    linter: answers.linter ?? RECOMMENDED.linter,
    reactCompiler: answers.reactCompiler ?? RECOMMENDED.reactCompiler,
    tailwind: answers.tailwind ?? RECOMMENDED.tailwind,
    srcDir: answers.srcDir ?? RECOMMENDED.srcDir,
    cacheComponents: answers.cacheComponents ?? RECOMMENDED.cacheComponents,
    importAlias: answers.customizeAlias ? (answers.importAlias ?? "@/*") : "@/*",
    agentsMd: answers.agentsMd ?? RECOMMENDED.agentsMd,
    agentFeedback: answers.agentFeedback ?? RECOMMENDED.agentFeedback,
  };
  return createProject(next, wizard.name ?? "my-app", final, null);
}

// ---------------------------------------------------------------------------
// Ctrl+C
// ---------------------------------------------------------------------------

/** Ctrl+C。サーバーを止める／質問を中断する／入力中の行を捨てる。 */
export function interrupt(state: TerminalState, currentInput = ""): TerminalState {
  if (state.devServer) {
    return { ...append(state, [plain("^C")]), devServer: null };
  }
  if (state.wizard) {
    const q = state.wizard.question;
    return {
      ...append(state, [[{ text: "✖", tone: "red" }, { text: " " }, { text: q.message, tone: "bold" }, { text: " › ", tone: "dim" }],
        plain(""), plain("Exiting.")]),
      wizard: null,
    };
  }
  return append(state, [[...promptSegments(state.cwd), { text: currentInput }, { text: "^C" }]]);
}
