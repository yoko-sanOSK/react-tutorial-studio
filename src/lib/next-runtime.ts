/**
 * Sandpack の react テンプレートの上で動く、学習用の簡易 Next.js（App Router）ランタイム。
 *
 * 学習者は本物と同じく `app/.../page.js` / `layout.js` / `loading.js` を書き、
 * `next/link` / `next/navigation` を import する。裏では次の隠しファイルを足す:
 *
 * - `/node_modules/next/*` … `next/link` などの代わりの部品（JSX は使わない。
 *   Sandpack は node_modules 配下を古い JSX 変換で扱うため `React is not defined` になる）
 * - `/__runtime.js`        … ルーティングと描画の本体（疑似ブラウザのバー付き）
 * - `/index.js`            … ステップのファイル一覧から作るルート表とエントリ
 *
 * 再現するもの: ファイルベースのルーティング、レイアウトの入れ子、Link での遷移、
 * 動的ルート（`await params`）、async なページ、loading.js、notFound()、metadata.title、
 * "use client" の部品での Hooks。
 * 再現しないもの: 本物のサーバー（Route Handler / Server Actions / キャッシュ / redirect）。
 * Server Component で Hooks を使ったときのエラーも出ないので、判定側で指摘する。
 */
import { TERMINAL_STATE_PATH } from "@/lib/terminal/state";
import type { LessonFile } from "@/types/lesson";

const ROUTER_CONTEXT = String.raw`import { createContext } from "react";

export const RouterContext = createContext({
  pathname: "/",
  push() {},
  back() {},
});
`;

const LINK = String.raw`import { createElement, useContext } from "react";
import { RouterContext } from "./router-context";

export default function Link({ href, children, onClick, ...rest }) {
  const router = useContext(RouterContext);
  return createElement(
    "a",
    {
      ...rest,
      href,
      onClick: (event) => {
        if (onClick) onClick(event);
        event.preventDefault();
        router.push(href);
      },
    },
    children,
  );
}
`;

const NAVIGATION = String.raw`import { useContext } from "react";
import { RouterContext } from "./router-context";

export function usePathname() {
  return useContext(RouterContext).pathname;
}

export function useRouter() {
  const router = useContext(RouterContext);
  return { push: router.push, back: router.back };
}

export function notFound() {
  const error = new Error("NEXT_NOT_FOUND");
  error.digest = "NEXT_NOT_FOUND";
  throw error;
}
`;

const RUNTIME = String.raw`import { Component, Suspense, cloneElement, createElement, use, useEffect, useState } from "react";
import { RouterContext } from "next/router-context";

function matchRoute(routes, pathname) {
  const parts = pathname.split("/").filter(Boolean);
  for (const route of routes) {
    if (route.segments.length !== parts.length) continue;
    const params = {};
    const ok = route.segments.every((segment, i) => {
      const dynamic = /^\[(.+)\]$/.exec(segment);
      if (dynamic) {
        params[dynamic[1]] = decodeURIComponent(parts[i]);
        return true;
      }
      return segment === parts[i];
    });
    if (ok) return { route, params };
  }
  return null;
}

// ルートレイアウトが返す <html><body>...</body></html> をはがして中身だけ描く
function unwrapDocument(element) {
  if (Array.isArray(element)) {
    const body = element.find((child) => child && child.type === "body");
    return body ? body.props.children : element;
  }
  if (element && element.type === "html") return unwrapDocument(element.props.children);
  if (element && element.type === "body") return element.props.children;
  return element;
}

function Missing({ file }) {
  return (
    <div className="__hint">
      <strong>{file}</strong> にはまだ <code>export default</code> された
      コンポーネントがありません。
    </div>
  );
}

// ---- async な Server Component の扱い ----
// ブラウザの React は async なコンポーネントを描けないので、本物の Next.js がサーバーで
// 先に解決するのを真似て、「Promise を use() で待つ部品」に差し替えてから描く。
// 結果はページ遷移するまでキャッシュする（遷移したら作り直す＝毎回データを取り直す）。
let pending = new Map();
let asyncResults = new WeakMap();

export function resetServerCache() {
  pending = new Map();
  asyncResults = new WeakMap();
}

const isAsyncComponent = (type) =>
  typeof type === "function" && type.constructor && type.constructor.name === "AsyncFunction";

function propsKey(props) {
  try {
    return JSON.stringify(props, (key, value) =>
      key === "children" || typeof value === "function" ? undefined : value,
    );
  } catch {
    return "";
  }
}

function AsyncServer({ type, props }) {
  let byProps = asyncResults.get(type);
  if (!byProps) {
    byProps = new Map();
    asyncResults.set(type, byProps);
  }
  const key = propsKey(props);
  if (!byProps.has(key)) {
    const promise = type(props);
    promise.catch(() => {}); // reject は use() 経由で Boundary が受け取る
    byProps.set(key, promise);
  }
  return resolveServer(use(byProps.get(key)));
}

/** 要素ツリーを辿り、async なコンポーネントを AsyncServer に置き換える。 */
function resolveServer(node) {
  if (Array.isArray(node)) return node.map(resolveServer);
  if (!node || typeof node !== "object" || !("props" in node)) return node;
  const children =
    node.props.children === undefined ? undefined : resolveServer(node.props.children);
  if (isAsyncComponent(node.type)) {
    const props = children === undefined ? node.props : { ...node.props, children };
    return createElement(AsyncServer, { key: node.key, type: node.type, props });
  }
  return children === undefined ? node : cloneElement(node, { children });
}

// ページ自身が async（Promise を返す）なら use() で待ってから描く
// 注意: 待っている間に再描画されても、ページ関数を呼び直してはいけない。
// 呼び直すと誰も待たない Promise ができ、notFound() などで reject されたときに
// 「未処理の reject」として Sandpack のエラー画面が出てしまう。
function Page({ route, params, cacheKey }) {
  const render = route.mod.default;
  if (typeof render !== "function") return <Missing file={route.file} />;
  if (pending.has(cacheKey)) return resolveServer(use(pending.get(cacheKey)));
  const output = render({ params: Promise.resolve(params) });
  if (output && typeof output.then === "function") {
    output.catch(() => {}); // reject は use() 経由で Boundary が受け取る
    pending.set(cacheKey, output);
    return resolveServer(use(output));
  }
  return resolveServer(output);
}

function NotFound() {
  return (
    <div className="__notfound">
      <h1>404</h1>
      <p>This page could not be found.</p>
    </div>
  );
}

class Boundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (error.digest === "NEXT_NOT_FOUND") return <NotFound />;
    return <pre className="__error">{String(error && error.message)}</pre>;
  }
}

// コードを編集するとプレビューは読み込み直される（アプリ側で refresh する）。
// そのたびに "/" に戻らないよう、表示中の URL と戻る履歴を sessionStorage に残す。
function loadHistory(storageKey) {
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch {
    // 読めなければ最初から
  }
  return ["/"];
}

// 疑似ターミナルのステップで、まだ npm run dev していないときの画面（Chrome の接続エラー風）
function ServerDown() {
  return (
    <div className="__down">
      <div className="__down-icon">☹</div>
      <h1>このサイトにアクセスできません</h1>
      <p>
        <strong>localhost</strong> で接続が拒否されました。
      </p>
      <p className="__down-code">ERR_CONNECTION_REFUSED</p>
      <p className="__down-hint">
        ターミナルでプロジェクトのフォルダに移動し、<code>npm run dev</code> を実行すると、
        ここに作ったアプリが表示されます。
      </p>
    </div>
  );
}

export function App({ routes, layouts, storageKey, serverRunning = true }) {
  const [history, setHistory] = useState(() => loadHistory(storageKey));
  const pathname = history[history.length - 1];
  useEffect(() => {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(history));
    } catch {
      // 保存できなくても動作は続ける
    }
  }, [history, storageKey]);
  const router = {
    pathname,
    push: (href) => {
      resetServerCache();
      setHistory((h) => [...h, href]);
    },
    back: () => {
      resetServerCache();
      setHistory((h) => (h.length > 1 ? h.slice(0, -1) : h));
    },
  };

  const hit = matchRoute(routes, pathname);
  const chain = layouts.filter((layout) =>
    layout.segments.every((segment, i) => hit && hit.route.segments[i] === segment),
  );
  const rootOnly = layouts.filter((layout) => layout.segments.length === 0);
  const activeLayouts = hit ? chain : rootOnly;

  // タイトル: ページの metadata → 近いレイアウトの metadata の順で探す
  const titled = [hit && hit.route.mod, ...[...activeLayouts].reverse().map((l) => l.mod)].find(
    (mod) => mod && mod.metadata && mod.metadata.title,
  );
  const title = !serverRunning ? "localhost" : titled ? titled.metadata.title : "";
  useEffect(() => {
    document.title = title;
  }, [title]);

  let tree = <NotFound />;
  if (hit) {
    const Loading = hit.route.loading && hit.route.loading.default;
    tree = (
      <Suspense fallback={typeof Loading === "function" ? <Loading /> : null}>
        <Page route={hit.route} params={hit.params} cacheKey={pathname} />
      </Suspense>
    );
  }
  tree = <Boundary resetKey={pathname}>{tree}</Boundary>;

  for (const layout of [...activeLayouts].reverse()) {
    const render = layout.mod.default;
    if (typeof render !== "function") continue;
    const output = resolveServer(render({ children: tree }));
    tree = layout.segments.length === 0 ? unwrapDocument(output) : output;
  }

  return (
    <RouterContext.Provider value={router}>
      <div className="__browser">
        <div className="__bar">
          <button type="button" onClick={router.back} disabled={history.length < 2} aria-label="戻る">
            ←
          </button>
          <span className="__tab">{title || "（タイトルなし）"}</span>
          <form
            className="__url"
            onSubmit={(event) => {
              event.preventDefault();
              const value = new FormData(event.currentTarget).get("path") || "/";
              const path = "/" + String(value).replace(/^(https?:\/\/)?localhost:3000/, "").replace(/^\/+/, "");
              router.push(path);
            }}
          >
            <span>localhost:3000</span>
            <input key={pathname} name="path" defaultValue={pathname} aria-label="URL" />
          </form>
        </div>
        <div className="__page">{serverRunning ? tree : <ServerDown />}</div>
      </div>
    </RouterContext.Provider>
  );
}
`;

const RUNTIME_CSS = `.__browser {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}

.__bar {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px;
  background: #e2e8f0;
  font: 12px system-ui, sans-serif;
  color: #334155;
}

.__bar button {
  margin: 0;
  padding: 0 8px;
  border: 0;
  border-radius: 6px;
  background: #ffffff;
  font: inherit;
  cursor: pointer;
}

.__bar button:disabled {
  opacity: 0.4;
  cursor: default;
}

.__tab {
  flex-shrink: 0;
  max-width: 40%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 2px 10px;
  border-radius: 6px 6px 0 0;
  background: #f8fafc;
  font-weight: 600;
}

.__url {
  flex: 1;
  display: flex;
  align-items: center;
  margin: 0;
  padding: 2px 10px;
  border-radius: 999px;
  background: #ffffff;
  color: #64748b;
}

.__url input {
  flex: 1;
  min-width: 0;
  padding: 0;
  border: 0;
  outline: none;
  background: transparent;
  font: inherit;
  color: #0f172a;
}

.__page {
  flex: 1;
}

.__notfound {
  padding: 48px 16px;
  text-align: center;
  font-family: system-ui, sans-serif;
  color: #475569;
}

.__hint {
  margin: 16px;
  padding: 12px;
  border: 1px dashed #94a3b8;
  border-radius: 8px;
  font: 14px system-ui, sans-serif;
  color: #475569;
}

.__down {
  max-width: 520px;
  margin: 48px auto;
  padding: 0 24px;
  font: 14px/1.6 system-ui, sans-serif;
  color: #3c4043;
}

.__down-icon {
  font-size: 40px;
  color: #9aa0a6;
}

.__down h1 {
  margin: 8px 0 12px;
  font-size: 22px;
  font-weight: 500;
  color: #202124;
}

.__down-code {
  font-size: 12px;
  color: #5f6368;
}

.__down-hint {
  margin-top: 24px;
  padding: 12px 14px;
  border-radius: 8px;
  background: #eef6ff;
  color: #1e3a5f;
}

.__error {
  margin: 16px;
  padding: 12px;
  border-radius: 8px;
  background: #fef2f2;
  color: #b91c1c;
  white-space: pre-wrap;
}
`;

/** `/app/posts/[id]/page.js` → `["posts", "[id]"]` */
function segmentsOf(path: string, fileName: string): string[] {
  return path
    .replace(/^\/app\//, "")
    .replace(new RegExp(`(^|/)${fileName}\\.js$`), "")
    .split("/")
    .filter(Boolean);
}

/** ステップのファイル一覧から、ルート表を埋め込んだエントリ（/index.js）を作る。 */
export function buildNextEntry(paths: string[], storageKey: string): string {
  // 疑似ターミナルのステップでは、開発サーバーを起動するまで「接続できません」を表示する
  const hasTerminal = paths.includes(TERMINAL_STATE_PATH);
  const pages = paths.filter((path) => /^\/app\/(.+\/)?page\.js$/.test(path));
  const layouts = paths
    .filter((path) => /^\/app\/(.+\/)?layout\.js$/.test(path))
    .sort((a, b) => a.length - b.length);

  const imports: string[] = [];
  const routes: string[] = [];
  const layoutEntries: string[] = [];
  const modulePath = (path: string) => `.${path.replace(/\.js$/, "")}`;

  pages.forEach((path, i) => {
    imports.push(`import * as Page${i} from ${JSON.stringify(modulePath(path))};`);
    const loadingPath = path.replace(/page\.js$/, "loading.js");
    let loading = "null";
    if (paths.includes(loadingPath)) {
      imports.push(`import * as Loading${i} from ${JSON.stringify(modulePath(loadingPath))};`);
      loading = `Loading${i}`;
    }
    routes.push(
      `{ file: ${JSON.stringify(path.slice(1))}, segments: ${JSON.stringify(segmentsOf(path, "page"))}, mod: Page${i}, loading: ${loading} }`,
    );
  });

  layouts.forEach((path, i) => {
    imports.push(`import * as Layout${i} from ${JSON.stringify(modulePath(path))};`);
    layoutEntries.push(
      `{ segments: ${JSON.stringify(segmentsOf(path, "layout"))}, mod: Layout${i} }`,
    );
  });

  return `import { createRoot } from "react-dom/client";
import "./__runtime.css";
import { App } from "./__runtime";
${hasTerminal ? `import terminal from ".${TERMINAL_STATE_PATH.replace(/\.js$/, "")}";` : ""}
${imports.join("\n")}

const routes = [
  ${routes.join(",\n  ")}
];
const layouts = [
  ${layoutEntries.join(",\n  ")}
];

// notFound() は 404 を出すための意図的な throw なので、エラーとして報告しない
// （報告すると Sandpack のエラー画面がプレビューを覆ってしまう）
createRoot(document.getElementById("root"), {
  onCaughtError(error, info) {
    if (error && error.digest === "NEXT_NOT_FOUND") return;
    console.error(error, info && info.componentStack);
  },
}).render(
  <App
    routes={routes}
    layouts={layouts}
    storageKey={${JSON.stringify(`tutorial-next-path:${storageKey}`)}}
    serverRunning={${hasTerminal ? "Boolean(terminal && terminal.devServer)" : "true"}}
  />,
);
`;
}

/** Next.js 用のステップのファイルに、隠しランタイム一式を足して返す。 */
export function withNextRuntime(
  files: Record<string, LessonFile>,
  /** ステップの保存キー（プレビューの URL をステップごとに覚えておくのに使う） */
  storageKey: string,
): Record<string, LessonFile> {
  const hidden = (code: string): LessonFile => ({ code, hidden: true });

  return {
    ...files,
    "/node_modules/next/package.json": hidden(
      JSON.stringify({ name: "next", version: "0.0.0-tutorial", main: "index.js" }),
    ),
    "/node_modules/next/index.js": hidden("export {};\n"),
    "/node_modules/next/router-context.js": hidden(ROUTER_CONTEXT),
    "/node_modules/next/link.js": hidden(LINK),
    "/node_modules/next/navigation.js": hidden(NAVIGATION),
    "/__runtime.js": hidden(RUNTIME),
    "/__runtime.css": hidden(RUNTIME_CSS),
    // react テンプレートの既定の App.js / styles.css がファイル一覧に出ないよう、空で上書きする
    "/App.js": hidden("export default function App() {\n  return null;\n}\n"),
    "/styles.css": hidden(""),
    "/index.js": hidden(buildNextEntry(Object.keys(files), storageKey)),
  };
}
