import { callArgWindows, countMatches } from "@/lib/validation";
import type { Lesson, LessonCursor, Step } from "@/types/lesson";

const BASE_CSS = `body {
  margin: 0;
  font-family: system-ui, sans-serif;
  background: #f8fafc;
  color: #0f172a;
}

.card {
  margin: 24px;
  padding: 24px;
  border-radius: 12px;
  background: #ffffff;
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.12);
}

button {
  font: inherit;
  padding: 6px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: #ffffff;
  cursor: pointer;
}

button:hover {
  background: #f1f5f9;
}
`;

export const LESSONS: Lesson[] = [
  {
    id: "jsx-basics",
    title: "JSXの基本",
    summary: "画面に文字を出すところから始めます",
    steps: [
      {
        id: "hello-world",
        title: "Hello World を表示する",
        description:
          "JSX は JavaScript の中に HTML のような見た目のコードを書ける記法です。React のコンポーネントは、この JSX を return することで画面を作ります。",
        points: [
          "return できる要素は常に1つ（複数並べるときは囲む）",
          "属性は class ではなく className と書く",
          "波かっこ { } の中には JavaScript の式が書ける",
        ],
        task: "App.js の return の中に <h1> タグを追加して、「Hello World」と表示してください。",
        hint: "<div className=\"card\"> の中に <h1>Hello World</h1> と書きます。",
        example: {
          caption: "例: <p> タグで文字を表示する",
          code: `export default function App() {
  return <p>はじめての JSX</p>;
}
`,
        },
        checks: [
          {
            id: "h1",
            label: "<h1> タグを使っている",
            advice: "return の中に <h1> ... </h1> を書きましょう。",
            test: ({ code }) => /<h1[\s>]/.test(code),
          },
          {
            id: "text",
            label: "「Hello World」と表示している",
            advice:
              "<h1> の中身を Hello World にします（大文字・小文字も同じにしてください）。",
            test: ({ code }) => /<h1[^>]*>\s*Hello World\s*<\/h1>/.test(code),
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `export default function App() {
  return (
    <div className="card">
      {/* ここに <h1> で Hello World と表示しよう */}
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
      {
        id: "jsx-expression",
        title: "JSXの中でJavaScriptを使う",
        description:
          "波かっこ { } を使うと、JSX の中に変数や計算結果を差し込めます。文字列を直接書く代わりに、変数の中身を表示してみましょう。",
        points: [
          "{ } の中に書けるのは「式」（if文などの文は書けない）",
          "変数・計算・関数の呼び出し結果を埋め込める",
          "複数の要素を並べるときは <> </> で囲む",
        ],
        task: "name 変数を作り、<h1> の中で { } を使って「Hello, ○○さん」と表示してください。",
        hint: "const name = \"React\"; と定義して、<h1>Hello, {name}さん</h1> と書きます。",
        example: {
          caption: "例: 変数を { } で埋め込む",
          code: `const price = 120;

export default function App() {
  return <p>りんごは {price} 円です</p>;
}
`,
        },
        checks: [
          {
            id: "variable",
            label: "変数を定義している",
            advice:
              'return より前で const name = "React"; のように変数を作ります。',
            test: ({ code }) => /\b(const|let)\s+[A-Za-z_$][\w$]*\s*=/.test(code),
          },
          {
            id: "interpolation",
            label: "JSX の中で { } を使って変数を表示している",
            advice:
              "<h1>Hello, {name}さん</h1> のように、変数を波かっこで囲んで差し込みます。",
            test: ({ code }) => /\{\s*[A-Za-z_$][\w$]*\s*\}/.test(code),
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `export default function App() {
  // ここで name 変数を作ろう

  return (
    <div className="card">
      <h1>Hello World</h1>
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
    ],
  },
  {
    id: "props",
    title: "Propsの受け渡し",
    summary: "コンポーネントを分けて再利用する",
    steps: [
      {
        id: "first-component",
        title: "コンポーネントに分ける",
        description:
          "画面の一部を関数として切り出したものがコンポーネントです。名前は必ず大文字で始めます。切り出すと、同じ見た目を何度でも使い回せます。",
        points: [
          "コンポーネント名は大文字始まり（greeting ではなく Greeting）",
          "使うときは <Greeting /> のようにタグとして書く",
          "1つのファイルに複数のコンポーネントを書いてもよい",
        ],
        task: "Greeting コンポーネントを作り、App の中で <Greeting /> として呼び出してください。",
        hint: "function Greeting() { return <h1>こんにちは</h1>; } を定義し、App の return の中で <Greeting /> と書きます。",
        example: {
          caption: "例: コンポーネントを定義して2回使う",
          code: `function Title() {
  return <h2>お知らせ</h2>;
}

export default function App() {
  return (
    <div>
      <Title />
      <Title />
    </div>
  );
}
`,
        },
        checks: [
          {
            id: "define",
            label: "Greeting コンポーネントを作っている",
            advice:
              "function Greeting() { return <h1>こんにちは</h1>; } のように定義します。",
            test: ({ code }) =>
              /\b(function\s+Greeting\s*\(|const\s+Greeting\s*=)/.test(code),
          },
          {
            id: "use",
            label: "App の中で <Greeting /> を呼び出している",
            advice: "App の return の中に <Greeting /> と書きます。",
            test: ({ code }) => /<Greeting[\s/>]/.test(code),
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `// ここに Greeting コンポーネントを作ろう

export default function App() {
  return (
    <div className="card">
      {/* ここで <Greeting /> を呼び出そう */}
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
      {
        id: "pass-props",
        title: "propsで値を渡す",
        description:
          "コンポーネントに値を渡す仕組みが props です。タグの属性のように書いて渡し、受け取る側は引数として受け取ります。",
        points: [
          "渡す側: <Greeting name=\"太郎\" />",
          "受け取る側: function Greeting({ name }) { ... }",
          "同じコンポーネントを違う props で何度でも使える",
        ],
        task: "Greeting に name という props を渡し、3人分の挨拶を表示してください。",
        hint: "function Greeting({ name }) { return <p>こんにちは、{name}さん</p>; } として、<Greeting name=\"太郎\" /> を3つ並べます。",
        example: {
          caption: "例: props を2つ渡す",
          code: `function Item({ label, price }) {
  return <li>{label}: {price}円</li>;
}

export default function App() {
  return (
    <ul>
      <Item label="りんご" price={120} />
      <Item label="みかん" price={80} />
    </ul>
  );
}
`,
        },
        checks: [
          {
            id: "receive",
            label: "Greeting が name を受け取っている",
            advice:
              "function Greeting({ name }) { ... } のように、引数で props を受け取ります。",
            test: ({ code }) => /Greeting\s*[=(][^)]*\{[^}]*\bname\b/.test(code),
          },
          {
            id: "display",
            label: "受け取った name を表示している",
            advice:
              "<p>こんにちは、{name}さん</p> のように、波かっこで差し込みます。",
            test: ({ code }) => /\{\s*name\s*\}/.test(code),
          },
          {
            id: "three",
            label: "<Greeting /> を3つ並べて name を渡している",
            advice:
              '<Greeting name="太郎" /> を3つ書きます。名前はそれぞれ変えてみましょう。',
            test: ({ code }) => countMatches(code, /<Greeting[^>]*\bname\s*=/) >= 3,
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `function Greeting() {
  return <p>こんにちは、ゲストさん</p>;
}

export default function App() {
  return (
    <div className="card">
      <Greeting />
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
    ],
  },
  {
    id: "use-state",
    title: "useStateによる状態管理",
    summary: "カウンターアプリを作る",
    steps: [
      {
        id: "counter-state",
        title: "状態を持たせる",
        description:
          "useState は「変化する値」をコンポーネントに持たせるための Hook です。値と、その値を更新する関数がセットで返ってきます。",
        points: [
          "const [count, setCount] = useState(0) と書く",
          "import { useState } from \"react\" が必要",
          "値を変えるときは必ず setCount を使う（直接代入しない）",
        ],
        task: "useState で count という状態を作り、画面に現在の数を表示してください。",
        hint: "useState を import し、const [count, setCount] = useState(0); と書いて <p>{count}</p> で表示します。",
        example: {
          caption: "例: 文字列の状態を持つ",
          code: `import { useState } from "react";

export default function App() {
  const [text, setText] = useState("こんにちは");

  return <p>{text}</p>;
}
`,
        },
        checks: [
          {
            id: "import",
            label: "react から useState を import している",
            advice:
              'ファイルの先頭に import { useState } from "react"; を書きます。',
            test: ({ code }) =>
              /import\s*\{[^}]*\buseState\b[^}]*\}\s*from\s*["']react["']/.test(code),
          },
          {
            id: "state",
            label: "useState で count を作っている",
            advice: "const [count, setCount] = useState(0); と書きます。",
            test: ({ code }) =>
              /\[\s*count\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState\s*\(/.test(
                code,
              ),
          },
          {
            id: "display",
            label: "画面に count を表示している",
            advice: "<p>現在の数: {count}</p> のように波かっこで表示します。",
            test: ({ code }) => /\{\s*count\s*\}/.test(code),
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `// react から useState を import しよう

export default function App() {
  return (
    <div className="card">
      <h1>カウンター</h1>
      {/* ここに現在の数を表示しよう */}
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
      {
        id: "counter-buttons",
        title: "ボタンで数を増やす",
        description:
          "onClick に関数を渡すと、クリックされたときに実行されます。setCount を呼ぶと画面が自動で描き直されます。",
        points: [
          "onClick={() => setCount(count + 1)} のように関数を渡す",
          "onClick={setCount(count + 1)} と書くと即実行されてしまうので注意",
          "状態が変わると React が自動で再描画する",
        ],
        task: "「+1」と「-1」のボタンを追加して、カウントを増減できるようにしてください。",
        hint: "<button onClick={() => setCount(count + 1)}>+1</button> を追加します。",
        example: {
          caption: "例: クリックで状態を書き換える",
          code: `<button onClick={() => setText("さようなら")}>
  切り替える
</button>
`,
        },
        checks: [
          {
            id: "buttons",
            label: "ボタンを2つ置いている",
            advice: "<button>+1</button> と <button>-1</button> を追加します。",
            test: ({ code }) => countMatches(code, /<button[\s>]/) >= 2,
          },
          {
            id: "onclick",
            label: "onClick に関数を渡している",
            advice:
              "onClick={() => setCount(count + 1)} のように、関数そのものを渡します。",
            test: ({ code }) => /onClick\s*=\s*\{/.test(code),
          },
          {
            id: "both",
            label: "数を増やす処理と減らす処理の両方がある",
            advice:
              "setCount(count + 1) と setCount(count - 1) の両方を書きます。",
            test: ({ code }) => {
              const args = callArgWindows(code, "setCount");
              return (
                args.some((arg) => arg.includes("+")) &&
                args.some((arg) => arg.includes("-"))
              );
            },
          },
        ],
        activeFile: "/App.js",
        files: {
          "/App.js": {
            code: `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h1>カウンター</h1>
      <p>現在の数: {count}</p>
      {/* ここに +1 / -1 のボタンを追加しよう */}
    </div>
  );
}
`,
          },
          "/styles.css": { code: BASE_CSS },
        },
      },
    ],
  },
];

export const FIRST_CURSOR: LessonCursor = {
  lessonId: LESSONS[0].id,
  stepIndex: 0,
};

export function findLesson(lessonId: string): Lesson {
  return LESSONS.find((lesson) => lesson.id === lessonId) ?? LESSONS[0];
}

export function findStep(cursor: LessonCursor): Step {
  const lesson = findLesson(cursor.lessonId);
  return lesson.steps[cursor.stepIndex] ?? lesson.steps[0];
}

/** カリキュラム全体を1本の並びとして見たときの、前/次のカーソルを返す。 */
export function stepNeighbours(cursor: LessonCursor): {
  prev: LessonCursor | null;
  next: LessonCursor | null;
} {
  const flat = LESSONS.flatMap((lesson, lessonIndex) =>
    lesson.steps.map((_, stepIndex) => ({
      lessonId: lesson.id,
      stepIndex,
      lessonIndex,
    })),
  );
  const current = flat.findIndex(
    (item) =>
      item.lessonId === cursor.lessonId && item.stepIndex === cursor.stepIndex,
  );

  const at = (index: number): LessonCursor | null => {
    const item = flat[index];
    return item ? { lessonId: item.lessonId, stepIndex: item.stepIndex } : null;
  };

  return { prev: at(current - 1), next: at(current + 1) };
}

export const TOTAL_STEPS = LESSONS.reduce(
  (total, lesson) => total + lesson.steps.length,
  0,
);

/** 進捗やコード下書きを保存するときのキー。 */
export const stepKey = (lessonId: string, stepId: string) =>
  `${lessonId}/${stepId}`;

/** カーソルの指すステップの保存キー。 */
export function cursorKey(cursor: LessonCursor): string {
  const lesson = findLesson(cursor.lessonId);
  const step = lesson.steps[cursor.stepIndex] ?? lesson.steps[0];
  return stepKey(lesson.id, step.id);
}

/**
 * 保存されていたカーソルを、今のカリキュラムで有効な値に丸める。
 * レッスン内容を編集したあとに LocalStorage の古い値で壊れるのを防ぐ。
 */
export function normalizeCursor(cursor: LessonCursor): LessonCursor {
  const lesson = LESSONS.find((item) => item.id === cursor.lessonId);
  if (!lesson) return FIRST_CURSOR;

  const stepIndex = Math.min(
    Math.max(cursor.stepIndex, 0),
    lesson.steps.length - 1,
  );
  return { lessonId: lesson.id, stepIndex };
}
