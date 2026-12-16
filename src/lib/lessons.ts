import { callArgWindows, countMatches } from "@/lib/validation";
import { BASE_CSS } from "@/lib/lesson-styles";
import { PRACTICE_LESSONS } from "@/lib/lessons-practice";
import { NEXT_LESSONS } from "@/lib/lessons-next";
import type { Lesson, LessonCursor, Step, Track } from "@/types/lesson";


const JSX_BASICS: Lesson = {
  id: "jsx-basics",
  title: "JSXの基本",
  summary: "画面に文字を出すところから始めます",
  steps: [
    {
      id: "hello-world",
      title: "Hello World を表示する",
      description:
        "JSX は JavaScript の中に HTML のような見た目のコードを書ける記法です。React のコンポーネントは、この JSX を `return` することで画面を作ります。",
      points: [
        "`return` できる要素は常に1つ（複数並べるときは1つで囲む）",
        "属性は `class` ではなく `className` と書く",
        "波かっこ `{ }` の中には JavaScript の式が書ける",
      ],
      task: "`App.js` の `return` の中に `<h1>` タグを追加して、**Hello World** と表示してください。",
      hint: '`<div className="card">` の中に `<h1>Hello World</h1>` と書きます。',
      example: {
        caption: "例: p タグで文字を表示する",
        code: `export default function App() {
  return <p>はじめての JSX</p>;
}
`,
      },
      checks: [
        {
          id: "h1",
          label: "<h1> タグを使っている",
          advice: "`return` の中に `<h1>` ... `</h1>` を書きましょう。",
          test: ({ code }) => /<h1[\s>]/.test(code),
        },
        {
          id: "text",
          label: "「Hello World」と表示している",
          advice:
            "`<h1>` の中身を `Hello World` にします（大文字・小文字も同じにしてください）。",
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
        "波かっこ `{ }` を使うと、JSX の中に変数や計算結果を差し込めます。文字列を直接書く代わりに、変数の中身を表示してみましょう。",
      points: [
        "`{ }` の中に書けるのは「式」（`if` 文などの文は書けない）",
        "変数・計算・関数の呼び出し結果を埋め込める",
        "複数の要素を並べるときは `<>` `</>` で囲む",
      ],
      task: "`name` 変数を作り、`<h1>` の中で `{ }` を使って「Hello, ○○さん」と表示してください。",
      hint: '`const name = "React";` と定義して、`<h1>Hello, {name}さん</h1>` と書きます。',
      example: {
        caption: "例: 変数を波かっこで埋め込む",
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
          advice: '`return` より前で `const name = "React";` のように変数を作ります。',
          test: ({ code }) => /\b(const|let)\s+[A-Za-z_$][\w$]*\s*=/.test(code),
        },
        {
          id: "interpolation",
          label: "JSX の中で { } を使って変数を表示している",
          advice:
            "`<h1>Hello, {name}さん</h1>` のように、変数を波かっこで囲んで差し込みます。",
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
    {
      id: "jsx-styling",
      title: "CSSでスタイルを当てる",
      description:
        "見た目は CSS で整えます。JSX では `class` ではなく `className` で CSS のクラスを指定します。左のファイル一覧から `styles.css` を開いて編集してみましょう。",
      points: [
        'CSS クラスの指定は `className="クラス名"`',
        "`styles.css` はあらかじめ読み込まれているので、書けばすぐ反映される",
        '複数のクラスを当てるときは `className="card title"` のように空白区切り',
      ],
      task: "`styles.css` に `.title` クラスを追加し、`<h1>` に `className=\"title\"` を付けて文字色を変えてください。",
      hint: '`styles.css` に `.title { color: #2563eb; }` を書き、`App.js` を `<h1 className="title">Hello World</h1>` にします。',
      example: {
        caption: "例: note クラスを作って段落に当てる",
        code: `/* styles.css */
.note {
  color: #64748b;
  font-size: 14px;
}

/* App.js */
<p className="note">補足の文章</p>
`,
      },
      checks: [
        {
          id: "css-class",
          label: "styles.css に .title クラスを追加している",
          file: "/styles.css",
          advice: "`styles.css` の一番下に `.title { color: #2563eb; }` を足します。",
          test: ({ code }) => /\.title\s*\{[^}]*\S[^}]*\}/.test(code),
        },
        {
          id: "class-name",
          label: "<h1> に className=\"title\" を付けている",
          file: "/App.js",
          advice: '`<h1>` を `<h1 className="title">` に書き換えます。',
          test: ({ code }) =>
            /<h1[^>]*className\s*=\s*["'][^"']*\btitle\b/.test(code),
        },
      ],
      activeFile: "/styles.css",
      files: {
        "/App.js": {
          code: `export default function App() {
  return (
    <div className="card">
      <h1>Hello World</h1>
    </div>
  );
}
`,
        },
        "/styles.css": {
          code: `${BASE_CSS}
/* ここに .title クラスを追加しよう */
`,
        },
      },
    },
  ],
};

const COMPONENTS_AND_PROPS: Lesson = {
  id: "props",
  title: "コンポーネントとProps",
  summary: "部品に分けて再利用する",
  steps: [
    {
      id: "first-component",
      title: "コンポーネントに分ける",
      description:
        "画面の一部を関数として切り出したものがコンポーネントです。名前は必ず大文字で始めます。切り出すと、同じ見た目を何度でも使い回せます。",
      points: [
        "コンポーネント名は大文字始まり（`greeting` ではなく `Greeting`）",
        "使うときは `<Greeting />` のようにタグとして書く",
        "1つのファイルに複数のコンポーネントを書いてもよい",
      ],
      task: "`Greeting` コンポーネントを作り、`App` の中で `<Greeting />` として呼び出してください。",
      hint: "`function Greeting() { return <h1>こんにちは</h1>; }` を定義し、`App` の `return` の中で `<Greeting />` と書きます。",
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
            "`function Greeting() { return <h1>こんにちは</h1>; }` のように定義します。",
          test: ({ code }) =>
            /\b(function\s+Greeting\s*\(|const\s+Greeting\s*=)/.test(code),
        },
        {
          id: "use",
          label: "App の中で <Greeting /> を呼び出している",
          advice: "`App` の `return` の中に `<Greeting />` と書きます。",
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
        '渡す側: `<Greeting name="太郎" />`',
        "受け取る側: `function Greeting({ name }) { ... }`",
        "同じコンポーネントを違う props で何度でも使える",
      ],
      task: "`Greeting` に `name` という props を渡し、**3人分**の挨拶を表示してください。",
      hint: '`function Greeting({ name }) { return <p>こんにちは、{name}さん</p>; }` として、`<Greeting name="太郎" />` を3つ並べます。',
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
            "`function Greeting({ name }) { ... }` のように、引数で props を受け取ります。",
          test: ({ code }) => /Greeting\s*[=(][^)]*\{[^}]*\bname\b/.test(code),
        },
        {
          id: "display",
          label: "受け取った name を表示している",
          advice: "`<p>こんにちは、{name}さん</p>` のように、波かっこで差し込みます。",
          test: ({ code }) => /\{\s*name\s*\}/.test(code),
        },
        {
          id: "three",
          label: "<Greeting /> を3つ並べて name を渡している",
          advice:
            '`<Greeting name="太郎" />` を3つ書きます。名前はそれぞれ変えてみましょう。',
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
    {
      id: "children-prop",
      title: "childrenで中身を渡す",
      description:
        "タグで囲んだ中身は `children` という特別な props として渡されます。枠やカードのような「入れ物」を作るときに使います。",
      points: [
        "`<Box>中身</Box>` の「中身」が `children` になる",
        "受け取るときは `function Box({ children })`",
        "`children` には文字列だけでなく JSX も渡せる",
      ],
      task: "`Panel` コンポーネントを作り、`children` を受け取って表示してください。`App` からは `<Panel>おしらせ</Panel>` のように使います。",
      hint: '`function Panel({ children }) { return <div className="panel">{children}</div>; }` と書き、`App` で `<Panel>おしらせ</Panel>` と囲みます。',
      example: {
        caption: "例: children で囲んだ中身を表示する",
        code: `function Box({ children }) {
  return <div className="panel">{children}</div>;
}

export default function App() {
  return <Box>ここが children</Box>;
}
`,
      },
      checks: [
        {
          id: "define",
          label: "Panel コンポーネントを作っている",
          advice: "`function Panel({ children }) { ... }` を定義します。",
          test: ({ code }) =>
            /\b(function\s+Panel\s*\(|const\s+Panel\s*=)/.test(code),
        },
        {
          id: "receive",
          label: "children を受け取っている",
          advice: "引数を `{ children }` にして受け取ります。",
          test: ({ code }) => /Panel\s*[=(][^)]*\{[^}]*\bchildren\b/.test(code),
        },
        {
          id: "render",
          label: "受け取った children を表示している",
          advice: "`<div className=\"panel\">{children}</div>` のように差し込みます。",
          test: ({ code }) => /\{\s*children\s*\}/.test(code),
        },
        {
          id: "use",
          label: "<Panel> ... </Panel> で中身を囲んで使っている",
          advice:
            "`<Panel />` ではなく `<Panel>おしらせ</Panel>` のように、開始タグと終了タグで囲みます。",
          test: ({ code }) =>
            /<Panel[^/>]*>/.test(code) && /<\/Panel>/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `// ここに Panel コンポーネントを作ろう

export default function App() {
  return (
    <div className="card">
      <h1>おしらせ</h1>
      {/* ここで <Panel> ... </Panel> を使おう */}
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
  ],
};

const USE_STATE: Lesson = {
  id: "use-state",
  title: "useStateによる状態管理",
  summary: "変化する値を画面に反映する",
  steps: [
    {
      id: "counter-state",
      title: "状態を持たせる",
      description:
        "`useState` は「変化する値」をコンポーネントに持たせるための Hook です。値と、その値を更新する関数がセットで返ってきます。",
      points: [
        "`const [count, setCount] = useState(0)` と書く",
        '`import { useState } from "react"` が必要',
        "値を変えるときは必ず `setCount` を使う（直接代入しない）",
      ],
      task: "`useState` で `count` という状態を作り、画面に現在の数を表示してください。",
      hint: "`useState` を import し、`const [count, setCount] = useState(0);` と書いて `<p>{count}</p>` で表示します。",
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
          advice: 'ファイルの先頭に `import { useState } from "react";` を書きます。',
          test: ({ code }) =>
            /import\s*\{[^}]*\buseState\b[^}]*\}\s*from\s*["']react["']/.test(code),
        },
        {
          id: "state",
          label: "useState で count を作っている",
          advice: "`const [count, setCount] = useState(0);` と書きます。",
          test: ({ code }) =>
            /\[\s*count\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState\s*\(/.test(code),
        },
        {
          id: "display",
          label: "画面に count を表示している",
          advice: "`<p>現在の数: {count}</p>` のように波かっこで表示します。",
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
        "`onClick` に関数を渡すと、クリックされたときに実行されます。`setCount` を呼ぶと画面が自動で描き直されます。",
      points: [
        "`onClick={() => setCount(count + 1)}` のように**関数を**渡す",
        "`onClick={setCount(count + 1)}` と書くと即実行されてしまうので注意",
        "状態が変わると React が自動で再描画する",
      ],
      task: "**+1** と **-1** のボタンを追加して、カウントを増減できるようにしてください。",
      hint: "`<button onClick={() => setCount(count + 1)}>+1</button>` を追加します。減らす方は `count - 1` です。",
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
          advice: "`<button>+1</button>` と `<button>-1</button>` を追加します。",
          test: ({ code }) => countMatches(code, /<button[\s>]/) >= 2,
        },
        {
          id: "onclick",
          label: "onClick に関数を渡している",
          advice:
            "`onClick={() => setCount(count + 1)}` のように、関数そのものを渡します。",
          test: ({ code }) => /onClick\s*=\s*\{/.test(code),
        },
        {
          id: "both",
          label: "数を増やす処理と減らす処理の両方がある",
          advice: "`setCount(count + 1)` と `setCount(count - 1)` の両方を書きます。",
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
    {
      id: "input-state",
      title: "入力欄と状態をつなぐ",
      description:
        "入力欄の値も状態で持ちます。`value` に状態を渡し、`onChange` で状態を更新すると、入力と画面の表示がぴったり一致します。",
      points: [
        "`<input value={text} onChange={...} />` の形にする",
        "入力された文字は `event.target.value` で取り出す",
        "`value` だけ渡して `onChange` を書かないと、入力できなくなる",
      ],
      task: "`text` という状態を作り、`<input>` の `value` と `onChange` につないで、入力した文字をそのまま下に表示してください。",
      hint: '`const [text, setText] = useState("");` を作り、`<input value={text} onChange={(e) => setText(e.target.value)} />` と書きます。',
      example: {
        caption: "例: 入力した文字をそのまま表示する",
        code: `const [name, setName] = useState("");

<input value={name} onChange={(e) => setName(e.target.value)} />
<p>こんにちは、{name}さん</p>
`,
      },
      checks: [
        {
          id: "state",
          label: "useState で text を作っている",
          advice: '`const [text, setText] = useState("");` と書きます。',
          test: ({ code }) =>
            /\[\s*text\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState\s*\(/.test(code),
        },
        {
          id: "value",
          label: "input の value に状態を渡している",
          advice: "`<input value={text} ... />` のように `value` を渡します。",
          test: ({ code }) => /<input[^>]*\bvalue\s*=\s*\{/.test(code),
        },
        {
          id: "onchange",
          label: "input の onChange で状態を更新している",
          advice: "`onChange={(e) => setText(e.target.value)}` を追加します。",
          test: ({ code }) =>
            /<input[^>]*\bonChange\s*=\s*\{/.test(code) &&
            /setText\s*\(/.test(code),
        },
        {
          id: "display",
          label: "入力した文字を画面に表示している",
          advice: "`<p>入力中: {text}</p>` のように、タグの中身として表示します。",
          test: ({ code }) =>
            /<(p|span|h1|h2|h3|div|li)[^>]*>[^<]*\{\s*text\s*\}/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  // ここで text の状態を作ろう

  return (
    <div className="card">
      <h1>入力フォーム</h1>
      {/* ここに input と、入力した文字の表示を追加しよう */}
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
  ],
};

const LIST_AND_CONDITION: Lesson = {
  id: "list-and-condition",
  title: "リストと条件分岐",
  summary: "配列を並べる・条件で出し分ける",
  steps: [
    {
      id: "render-list",
      title: "配列をmapで表示する",
      description:
        "配列から要素のリストを作るときは `map` を使います。`map` が返した JSX の配列は、そのまま JSX の中に置けます。それぞれの要素には `key` を付けます。",
      points: [
        "`{items.map((item) => <li key={item}>{item}</li>)}`",
        "`key` は React が要素を見分けるための目印",
        "`key` には、配列の中で重複しない値を使う",
      ],
      task: "`fruits` 配列を `map` で回して、`<li>` のリストとして表示してください。`key` も忘れずに付けます。",
      hint: "`<ul>{fruits.map((fruit) => <li key={fruit}>{fruit}</li>)}</ul>` と書きます。",
      example: {
        caption: "例: 配列を li のリストにする",
        code: `const colors = ["赤", "青", "緑"];

<ul>
  {colors.map((color) => (
    <li key={color}>{color}</li>
  ))}
</ul>
`,
      },
      checks: [
        {
          id: "map",
          label: "fruits を map で回している",
          advice: "`fruits.map((fruit) => ...)` と書きます。",
          test: ({ code }) => /\bfruits\s*\.\s*map\s*\(/.test(code),
        },
        {
          id: "li",
          label: "<li> で1件ずつ表示している",
          advice: "`map` の中で `<li>{fruit}</li>` を返します。",
          test: ({ code }) => /<li[\s>]/.test(code),
        },
        {
          id: "key",
          label: "<li> に key を付けている",
          advice: "`<li key={fruit}>` のように、重複しない値を `key` に渡します。",
          test: ({ code }) => /<li[^>]*\bkey\s*=\s*\{/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `const fruits = ["りんご", "みかん", "ぶどう"];

export default function App() {
  return (
    <div className="card">
      <h1>くだもの</h1>
      <ul>
        {/* ここで fruits を map して表示しよう */}
      </ul>
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
    {
      id: "conditional",
      title: "条件によって表示を変える",
      description:
        "条件で表示を切り替えるときは `&&` や三項演算子 `? :` を使います。`if` 文は JSX の中には書けないので、式で書くのがポイントです。",
      points: [
        "`{isOpen && <p>開いています</p>}` … 条件を満たすときだけ表示",
        "`{isOpen ? <p>開</p> : <p>閉</p>}` … どちらかを表示",
        "JSX の中に書けるのは「式」だけ（`if` 文はコンポーネントの上の方に書く）",
      ],
      task: "`isOpen` の状態を `useState` で作り、ボタンで切り替えて、`isOpen` が `true` のときだけメッセージを表示してください。",
      hint: "`const [isOpen, setIsOpen] = useState(false);` を作り、`<button onClick={() => setIsOpen(!isOpen)}>切り替える</button>` と `{isOpen && <p>開いています</p>}` を書きます。",
      example: {
        caption: "例: 条件を満たしたときだけ表示する",
        code: `{items.length === 0 && <p>まだありません</p>}

{isLoggedIn ? <p>ようこそ</p> : <p>ログインしてください</p>}
`,
      },
      checks: [
        {
          id: "state",
          label: "useState で isOpen を作っている",
          advice: "`const [isOpen, setIsOpen] = useState(false);` と書きます。",
          test: ({ code }) =>
            /\[\s*isOpen\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState\s*\(/.test(code),
        },
        {
          id: "toggle",
          label: "ボタンで isOpen を切り替えている",
          advice: "`<button onClick={() => setIsOpen(!isOpen)}>切り替える</button>` を追加します。",
          test: ({ code }) =>
            /<button[^>]*\bonClick\s*=\s*\{/.test(code) &&
            /setIsOpen\s*\(/.test(code),
        },
        {
          id: "conditional",
          label: "isOpen によって表示を出し分けている",
          advice:
            "`{isOpen && <p>開いています</p>}` か `{isOpen ? ... : ...}` を JSX の中に書きます。",
          test: ({ code }) => /\{\s*isOpen\s*(&&|\?)/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  // ここで isOpen の状態を作ろう

  return (
    <div className="card">
      <h1>開閉パネル</h1>
      {/* ここに切り替えボタンと、条件付きの表示を追加しよう */}
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
  ],
};

const MULTI_FILE: Lesson = {
  id: "multi-file",
  title: "ファイルを分ける",
  summary: "import / export で組み立てる",
  steps: [
    {
      id: "split-component",
      title: "コンポーネントを別ファイルにする",
      description:
        "コンポーネントが増えてきたら、ファイルを分けます。`export default` で書き出し、使う側で `import` します。左のファイル一覧に `Greeting.js` を用意してあります。",
      points: [
        "書き出す側: `export default function Greeting() { ... }`",
        '読み込む側: `import Greeting from "./Greeting";`',
        "`./` は「同じフォルダの」という意味。拡張子 `.js` は省略できる",
      ],
      task: "`Greeting.js` に `Greeting` コンポーネントを作り、`App.js` から `import` して使ってください。",
      hint: '`Greeting.js` に `export default function Greeting() { return <h2>こんにちは</h2>; }` を書き、`App.js` の先頭で `import Greeting from "./Greeting";` します。',
      example: {
        caption: "例: 別ファイルのコンポーネントを読み込む",
        code: `// Title.js
export default function Title() {
  return <h1>タイトル</h1>;
}

// App.js
import Title from "./Title";
`,
      },
      checks: [
        {
          id: "export",
          label: "Greeting.js から Greeting を export している",
          file: "/Greeting.js",
          advice: "`export default function Greeting() { ... }` と書きます。",
          test: ({ code }) =>
            /export\s+default\s+(function\s+Greeting\s*\(|Greeting\b)/.test(code),
        },
        {
          id: "import",
          label: "App.js で Greeting を import している",
          file: "/App.js",
          advice: 'ファイルの先頭に `import Greeting from "./Greeting";` を書きます。',
          test: ({ code }) =>
            /import\s+Greeting\s+from\s*["']\.\/Greeting(\.js)?["']/.test(code),
        },
        {
          id: "use",
          label: "App の中で <Greeting /> を使っている",
          file: "/App.js",
          advice: "`App` の `return` の中に `<Greeting />` と書きます。",
          test: ({ code }) => /<Greeting[\s/>]/.test(code),
        },
      ],
      activeFile: "/Greeting.js",
      files: {
        "/App.js": {
          code: `// ここで Greeting を import しよう

export default function App() {
  return (
    <div className="card">
      <h1>あいさつ</h1>
      {/* ここで <Greeting /> を使おう */}
    </div>
  );
}
`,
        },
        "/Greeting.js": {
          code: `// ここに Greeting コンポーネントを作り、export default しよう
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
    {
      id: "compose-all",
      title: "総まとめ: 分けた部品をmapで並べる",
      description:
        "ここまでの内容を組み合わせます。別ファイルのコンポーネントに props を渡し、`map` で並べて表示してみましょう。`FruitItem.js` は完成した状態で用意してあります（編集不可）。",
      points: [
        "`import` → `map` → props を渡す、の3つを組み合わせる",
        "`key` は `map` で作る一番外側の要素に付ける",
        "`<FruitItem key={fruit} name={fruit} />` のように両方渡してよい",
      ],
      task: "`FruitItem` を import し、`fruits` 配列を `map` して `<FruitItem />` を並べてください。`name` props と `key` も渡します。",
      hint: '`import FruitItem from "./FruitItem";` を書き、`{fruits.map((fruit) => <FruitItem key={fruit} name={fruit} />)}` と並べます。',
      example: {
        caption: "例: 別ファイルの部品を map で並べる",
        code: `import Row from "./Row";

const users = ["田中", "鈴木"];

<ul>
  {users.map((user) => (
    <Row key={user} name={user} />
  ))}
</ul>
`,
      },
      checks: [
        {
          id: "import",
          label: "FruitItem を import している",
          file: "/App.js",
          advice: '`import FruitItem from "./FruitItem";` を書きます。',
          test: ({ code }) =>
            /import\s+FruitItem\s+from\s*["']\.\/FruitItem(\.js)?["']/.test(code),
        },
        {
          id: "map",
          label: "fruits を map で回している",
          file: "/App.js",
          advice: "`fruits.map((fruit) => ...)` と書きます。",
          test: ({ code }) => /\bfruits\s*\.\s*map\s*\(/.test(code),
        },
        {
          id: "prop",
          label: "FruitItem に name を渡している",
          file: "/App.js",
          advice: "`<FruitItem name={fruit} />` のように props を渡します。",
          test: ({ code }) => /<FruitItem[^>]*\bname\s*=\s*\{/.test(code),
        },
        {
          id: "key",
          label: "FruitItem に key を付けている",
          file: "/App.js",
          advice: "`<FruitItem key={fruit} name={fruit} />` のように `key` も渡します。",
          test: ({ code }) => /<FruitItem[^>]*\bkey\s*=\s*\{/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `// ここで FruitItem を import しよう

const fruits = ["りんご", "みかん", "ぶどう"];

export default function App() {
  return (
    <div className="card">
      <h1>くだもの</h1>
      <ul>
        {/* ここで fruits を map して <FruitItem /> を並べよう */}
      </ul>
    </div>
  );
}
`,
        },
        "/FruitItem.js": {
          readOnly: true,
          code: `export default function FruitItem({ name }) {
  return <li>{name}</li>;
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
  ],
};

export const LESSONS: Lesson[] = [
  JSX_BASICS,
  COMPONENTS_AND_PROPS,
  USE_STATE,
  LIST_AND_CONDITION,
  MULTI_FILE,
  ...PRACTICE_LESSONS,
  ...NEXT_LESSONS,
];

/** サイドバーに出す「編」の見出し。 */
export const TRACK_LABELS: Record<Track, string> = {
  react: "React 編",
  next: "Next.js 編",
};

/** レッスンの属する編（未指定は React 編）。 */
export const trackOf = (lesson: Lesson | undefined): Track | undefined =>
  lesson ? (lesson.track ?? "react") : undefined;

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
  const flat = LESSONS.flatMap((lesson) =>
    lesson.steps.map((_, stepIndex) => ({ lessonId: lesson.id, stepIndex })),
  );
  const current = flat.findIndex(
    (item) =>
      item.lessonId === cursor.lessonId && item.stepIndex === cursor.stepIndex,
  );

  const at = (index: number): LessonCursor | null => flat[index] ?? null;

  return { prev: at(current - 1), next: at(current + 1) };
}

export const TOTAL_STEPS = LESSONS.reduce(
  (total, lesson) => total + lesson.steps.length,
  0,
);

/** 進捗やコード下書きを保存するときのキー。 */
export const stepKey = (lessonId: string, stepId: string) =>
  `${lessonId}/${stepId}`;

/** 今のカリキュラムに存在する全ステップの保存キー。保存データの整理と、クリア数の計算に使う。 */
export const ALL_STEP_KEYS: ReadonlySet<string> = new Set(
  LESSONS.flatMap((lesson) => lesson.steps.map((step) => stepKey(lesson.id, step.id))),
);

/**
 * ステップを改名したときの「旧キー → 新キー」。
 *
 * レッスンやステップの id を変えたら、ここに1行足すこと。保存済みのクリア記録と
 * 下書きが新しいステップに引き継がれる（src/lib/progress-sanitize.ts）。
 * 削除したステップは何もしなくてよい（読み込み時に自動で取り除かれる）。
 */
export const STEP_KEY_RENAMES: Readonly<Record<string, string>> = {};

/** 保存キーからステップを探す（存在しなければ undefined）。 */
export function findStepByKey(key: string): Step | undefined {
  const [lessonId, stepId] = key.split("/");
  return LESSONS.find((lesson) => lesson.id === lessonId)?.steps.find(
    (step) => step.id === stepId,
  );
}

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
