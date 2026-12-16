/**
 * 疑似ターミナルで再現する create-next-app（Next.js 16.5）の質問と出力。
 *
 * 文言・質問の順番・既定値・生成されるファイルは、create-next-app 16.5.1 を擬似端末で実際に
 * 動かして確かめたもの（答え方を変えた複数のプロジェクトを生成して比較した）。
 * 本物と違うのは、実際には何もインストールしないことだけ。
 */
import type { Segment } from "@/lib/terminal/state";

/** `npx create-next-app@latest` がインストールする版（2026-12 時点の latest） */
export const NEXT_VERSION = "16.5.2";

/** ターミナル上のホームディレクトリ（作成メッセージの絶対パスに使う） */
export const HOME_DIR = "/home/you";

export type Linter = "eslint" | "biome" | "none";

/** 作成時の答え。 */
export type CreateAnswers = {
  /** 最初の質問で推奨構成を選んだか */
  recommended: boolean;
  typescript: boolean;
  linter: Linter;
  reactCompiler: boolean;
  tailwind: boolean;
  srcDir: boolean;
  cacheComponents: boolean;
  importAlias: string;
  agentsMd: boolean;
  agentFeedback: boolean;
};

/** 「Yes, use recommended defaults」の中身（実機の表示どおり）。 */
export const RECOMMENDED: Omit<CreateAnswers, "recommended"> = {
  typescript: true,
  linter: "eslint",
  reactCompiler: false,
  tailwind: true,
  srcDir: false,
  cacheComponents: true,
  importAlias: "@/*",
  agentsMd: true,
  agentFeedback: true,
};

// ---------------------------------------------------------------------------
// 質問
// ---------------------------------------------------------------------------

export type ToggleKey =
  | "typescript"
  | "reactCompiler"
  | "tailwind"
  | "srcDir"
  | "cacheComponents"
  | "customizeAlias"
  | "agentsMd"
  | "agentFeedback";

export type SelectOption = { label: string; description: string; value: string };

export type Question =
  | { kind: "text"; id: "name" | "importAlias"; message: string; initial: string }
  | { kind: "select"; id: "defaults" | "linter"; message: string; options: SelectOption[]; initial: number }
  | { kind: "toggle"; id: ToggleKey; message: string; initial: boolean };

export const NAME_QUESTION: Question = {
  kind: "text",
  id: "name",
  message: "What is your project named?",
  initial: "my-app",
};

/** 最初の質問。前回の設定があるときだけ「reuse previous settings」が増える（実機と同じ）。 */
export function defaultsQuestion(hasPrevious: boolean): Question {
  const options: SelectOption[] = [
    {
      label: "Yes, use recommended defaults",
      description:
        "TypeScript, ESLint, No React Compiler, Tailwind CSS, No src/ directory, Cache Components, AGENTS.md, Agent feedback",
      value: "recommended",
    },
  ];
  if (hasPrevious) {
    options.push({
      label: "No, reuse previous settings",
      description: "Use the settings from your last project",
      value: "previous",
    });
  }
  options.push({
    label: "No, customize settings",
    description: "Choose your own preferences",
    value: "customize",
  });
  return {
    kind: "select",
    id: "defaults",
    message: "Would you like to use the recommended Next.js defaults?",
    options,
    initial: 0,
  };
}

/** 「No, customize settings」を選んだあとの質問（順番と既定値は実機どおり）。 */
export const CUSTOMIZE_QUESTIONS: Question[] = [
  { kind: "toggle", id: "typescript", message: "Would you like to use TypeScript?", initial: true },
  {
    kind: "select",
    id: "linter",
    message: "Which linter would you like to use?",
    options: [
      { label: "ESLint", description: "More comprehensive lint rules", value: "eslint" },
      { label: "Biome", description: "Fast formatter and linter (fewer rules)", value: "biome" },
      { label: "None", description: "Skip linter configuration", value: "none" },
    ],
    initial: 0,
  },
  { kind: "toggle", id: "reactCompiler", message: "Would you like to use React Compiler?", initial: false },
  { kind: "toggle", id: "tailwind", message: "Would you like to use Tailwind CSS?", initial: true },
  { kind: "toggle", id: "srcDir", message: "Would you like your code inside a `src/` directory?", initial: false },
  { kind: "toggle", id: "cacheComponents", message: "Would you like to use Cache Components?", initial: true },
  {
    kind: "toggle",
    id: "customizeAlias",
    message: "Would you like to customize the import alias (`@/*` by default)?",
    initial: false,
  },
  // customizeAlias が Yes のときだけ聞かれる（shell.ts で飛ばす）
  { kind: "text", id: "importAlias", message: "What import alias would you like configured?", initial: "@/*" },
  {
    kind: "toggle",
    id: "agentsMd",
    message: "Would you like to include AGENTS.md to guide coding agents to write up-to-date Next.js code?",
    initial: true,
  },
  {
    kind: "toggle",
    id: "agentFeedback",
    message:
      "Would you like to help improve Next.js by letting agents prepare anonymized feedback for your review as you code? (Disable anytime with `experimental.agentFeedback: false`.)",
    initial: true,
  },
];

/** npm のパッケージ名として使えるか（create-next-app と同じく、使えない理由を返す）。 */
export function validateProjectName(name: string): string | null {
  if (name.trim() === "") return "name length must be greater than zero";
  if (/[A-Z]/.test(name)) return "name can no longer contain capital letters";
  if (/\s/.test(name)) return "name cannot contain spaces";
  if (/^[._]/.test(name)) return "name cannot start with a period or underscore";
  if (!/^[a-z0-9-~][a-z0-9-._~]*$/.test(name)) return "name can only contain URL-friendly characters";
  return null;
}

// ---------------------------------------------------------------------------
// 生成されるもの（11-② のプレビューにも使う）
// ---------------------------------------------------------------------------

export type ProjectDescription = {
  files: string[];
  configFile: string;
  configText: string;
  pathsFile: string;
  aliasTarget: string;
  scripts: string[];
  dependencies: string[];
  devDependencies: string[];
};

export function describeProject(a: CreateAnswers): ProjectDescription {
  const ext = a.typescript ? "tsx" : "js";
  const app = a.srcDir ? "src/app" : "app";
  const configFile = a.typescript ? "next.config.ts" : "next.config.mjs";
  const pathsFile = a.typescript ? "tsconfig.json" : "jsconfig.json";

  const files = [".gitignore", "README.md", "package.json", pathsFile, configFile];
  if (a.agentsMd) files.push("AGENTS.md");
  if (a.typescript) files.push("next-env.d.ts");
  if (a.linter === "eslint") files.push("eslint.config.mjs");
  if (a.linter === "biome") files.push("biome.json");
  files.push(`${app}/favicon.ico`, `${app}/globals.css`, `${app}/layout.${ext}`, `${app}/page.${ext}`);
  if (!a.tailwind) files.push(`${app}/page.module.css`);
  for (const svg of ["file", "globe", "next", "vercel", "window"]) files.push(`public/${svg}.svg`);

  const options: string[] = [];
  if (a.cacheComponents) options.push("  cacheComponents: true,", "  partialPrefetching: true,");
  if (a.reactCompiler) options.push("  reactCompiler: true,");
  if (a.tailwind) {
    options.push(
      "  turbopack: {",
      "    rules: {",
      '      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },',
      "    },",
      "  },",
    );
  }
  const configText = [
    ...(a.typescript
      ? ['import type { NextConfig } from "next";', "", "const nextConfig: NextConfig = {"]
      : ["/** @type {import('next').NextConfig} */", "const nextConfig = {"]),
    "  /* config options here */",
    ...options,
    "};",
    "",
    "export default nextConfig;",
  ].join("\n");

  const devDependencies: string[] = [];
  if (a.tailwind) devDependencies.push("@tailwindcss/turbopack", "tailwindcss");
  if (a.typescript) devDependencies.push("@types/node", "@types/react", "@types/react-dom", "typescript");
  if (a.linter === "eslint") devDependencies.push("eslint", "eslint-config-next");
  if (a.linter === "biome") devDependencies.push("@biomejs/biome");
  if (a.reactCompiler) devDependencies.push("babel-plugin-react-compiler");
  devDependencies.sort();

  const scripts = ['"dev": "next dev"', '"build": "next build"', '"start": "next start"'];
  if (a.linter === "eslint") scripts.push('"lint": "eslint"');
  if (a.linter === "biome") scripts.push('"lint": "biome check"', '"format": "biome format --write"');

  return {
    files,
    configFile,
    configText,
    pathsFile,
    aliasTarget: a.srcDir ? "./src/*" : "./*",
    scripts,
    dependencies: ["next", "react", "react-dom"],
    devDependencies,
  };
}

// ---------------------------------------------------------------------------
// 出力
// ---------------------------------------------------------------------------

const plain = (text: string): Segment[] => [{ text }];

/** 作成が終わるまでのログ（実機の順番どおり）。 */
export function creationLog(name: string, a: CreateAnswers): Segment[][] {
  const d = describeProject(a);
  const path = `${HOME_DIR}/${name}`;
  const packages = 300 + d.devDependencies.length * 6 + (a.tailwind ? 4 : 0);
  return [
    plain(`Creating a new Next.js app in ${path}.`),
    plain(""),
    plain("Using npm."),
    plain(""),
    plain(`Initializing project with template: ${a.tailwind ? "app-tw" : "app"} `),
    plain(""),
    plain(""),
    plain("Installing dependencies:"),
    ...d.dependencies.map((dep) => plain(`- ${dep}`)),
    plain(""),
    ...(d.devDependencies.length > 0
      ? [plain("Installing devDependencies:"), ...d.devDependencies.map((dep) => plain(`- ${dep}`)), plain("")]
      : []),
    plain(`added ${packages} packages, and audited ${packages + 1} packages in 32s`),
    plain(""),
    plain(`${Math.round(packages * 0.39)} packages are looking for funding`),
    plain("  run `npm fund` for details"),
    plain(""),
    plain("found 0 vulnerabilities"),
    plain(""),
    ...(a.typescript
      ? [plain("Generating route types..."), [{ text: "✓", tone: "green" as const }, { text: " Types generated successfully" }], plain("")]
      : []),
    plain("Initialized a git repository."),
    plain(""),
    [{ text: "Success!", tone: "green" }, { text: ` Created ${name} at ${path}` }],
    plain("Inside that directory, you can run several commands:"),
    plain(""),
    [{ text: "  npm run dev", tone: "cyan" }],
    plain("    Starts the development server."),
    plain(""),
    [{ text: "  npm run build", tone: "cyan" }],
    plain("    Builds the app for production."),
    plain(""),
    [{ text: "  npm start", tone: "cyan" }],
    plain("    Runs the built app in production mode."),
    plain(""),
    plain("We suggest that you begin by typing:"),
    plain(""),
    [{ text: "  cd", tone: "cyan" }, { text: ` ${name}` }],
    [{ text: "  npm run dev", tone: "cyan" }],
    plain(""),
  ];
}

/** `npm run dev` の起動ログ。 */
export function devServerLog(name: string, a: CreateAnswers): Segment[][] {
  return [
    plain(""),
    plain(`> ${name}@0.1.0 dev`),
    plain("> next dev"),
    plain(""),
    [{ text: `▲ Next.js ${NEXT_VERSION}`, tone: "bold" }, { text: " (Turbopack)" }],
    plain("- Local:         http://localhost:3000"),
    plain("- Network:       http://192.168.1.10:3000"),
    [{ text: "✓", tone: "green" }, { text: " Ready in 290ms" }],
    ...(a.cacheComponents ? [plain("- Cache Components enabled"), plain("- Partial Prefetching enabled")] : []),
    plain(""),
  ];
}
