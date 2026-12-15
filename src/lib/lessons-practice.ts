/**
 * React 編の応用レッスン（Lesson 6〜10）。
 *
 * 基礎（lessons.ts の Lesson 1〜5）で学んだ JSX / props / useState / map を前提に、
 * 「小さなアプリを最後まで作れる」ところまでを扱う。
 * 判定は基礎と同じく文字列検証（コメントは除去・空白は1つにならされた後のコードを見る）。
 */
import { BASE_CSS } from "@/lib/lesson-styles";
import { callArgWindows, countMatches } from "@/lib/validation";
import type { Lesson } from "@/types/lesson";

/** TODO アプリ用の追加スタイル。 */
const TODO_CSS = `${BASE_CSS}
.todo-list {
  padding-left: 0;
}

.todo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  list-style: none;
  padding: 6px 0;
  border-bottom: 1px solid #e2e8f0;
}

.todo label {
  display: flex;
  align-items: center;
  gap: 8px;
}

.done label {
  color: #94a3b8;
  text-decoration: line-through;
}

form {
  display: flex;
  gap: 8px;
}
`;

/** `<Tag ... name={` の形で props / 属性が渡されているか（`=>` の `>` で途切れないよう `<` まで見る）。 */
const passesProp = (tag: string, name: string) =>
  new RegExp(`<${tag}\\b[^<]*?\\b${name}\\s*=\\s*\\{`);

/** 関数型の更新 `setX((prev) => ...)` の引数か。 */
const isUpdaterFn = (arg: string) => /^\s*\(?\s*[A-Za-z_$][\w$]*\s*\)?\s*=>/.test(arg);

const FORMS: Lesson = {
  id: "forms",
  title: "イベントとフォーム",
  summary: "送信を受け取り、複数の入力をまとめて扱う",
  steps: [
    {
      id: "form-submit",
      title: "フォームを送信する",
      description:
        "入力欄とボタンを `<form>` で囲むと、ボタンのクリックや Enter キーで **送信（submit）** できます。ブラウザは送信時にページを再読み込みしようとするので、`e.preventDefault()` で止めるのが React での定番です。",
      points: [
        "`<form onSubmit={handleSubmit}>` で送信を受け取る",
        "`handleSubmit(e)` の最初で `e.preventDefault()` を呼ぶ",
        '送信ボタンは `<button type="submit">`',
      ],
      task: "`input` と `button` を `<form>` で囲み、送信されたら `setSubmitted(name)` で登録内容を表示してください。ページの再読み込みは `e.preventDefault()` で止めます。",
      hint: "`function handleSubmit(e) { e.preventDefault(); setSubmitted(name); }` を作り、`<form onSubmit={handleSubmit}> ... </form>` で囲みます。",
      example: {
        caption: "例: 送信されたらアラートを出す",
        code: `function handleSubmit(e) {
  e.preventDefault();
  alert("送信しました");
}

<form onSubmit={handleSubmit}>
  <input />
  <button type="submit">送信</button>
</form>
`,
      },
      checks: [
        {
          id: "form",
          label: "<form> の onSubmit に関数を渡している",
          advice: "`<form onSubmit={handleSubmit}>` で `input` と `button` を囲みます。",
          test: ({ code }) => passesProp("form", "onSubmit").test(code),
        },
        {
          id: "prevent",
          label: "e.preventDefault() で再読み込みを止めている",
          advice: "送信を受け取る関数の最初で `e.preventDefault();` を呼びます。",
          test: ({ code }) => /\.preventDefault\s*\(\s*\)/.test(code),
        },
        {
          id: "submitted",
          label: "送信時に setSubmitted を呼んでいる",
          advice: "`setSubmitted(name);` で、入力中の名前を登録済みの値として保存します。",
          test: ({ code }) => /setSubmitted\s*\(/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState("");

  // ここに handleSubmit を作ろう（e.preventDefault() を忘れずに）

  return (
    <div className="card">
      <h1>名前の登録</h1>
      {/* input と button を form で囲み、onSubmit に handleSubmit を渡そう */}
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">登録</button>
      {submitted && <p className="panel">登録しました: {submitted}</p>}
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
    {
      id: "object-state",
      title: "複数の入力をオブジェクトで持つ",
      description:
        "入力欄が増えるたびに `useState` を増やす代わりに、1つのオブジェクトにまとめて持てます。更新するときは **スプレッド構文 `...`** で元の値をコピーし、変えたい項目だけ上書きします。",
      points: [
        "`setForm({ ...form, name: \"太郎\" })` … 他の項目はそのまま、`name` だけ変える",
        '`<input name="email" ... />` の `name` 属性は `e.target.name` で取り出せる',
        "`[e.target.name]: e.target.value` と書くと、1つの関数で全部の入力欄を扱える",
      ],
      task: '`name="name"` と `name="email"` の `input` を2つ置き、`value` を `form.name` / `form.email` につないでください。更新は1つの `handleChange` で、スプレッド構文を使って行います。',
      hint: "`function handleChange(e) { setForm({ ...form, [e.target.name]: e.target.value }); }` を作り、`<input name=\"name\" value={form.name} onChange={handleChange} />` のように2つ並べます。",
      example: {
        caption: "例: オブジェクトの一部だけを書き換える",
        code: `const [user, setUser] = useState({ name: "太郎", age: 20 });

// age だけ変える（name はそのまま残る）
setUser({ ...user, age: 21 });
`,
      },
      checks: [
        {
          id: "spread",
          label: "setForm でスプレッド構文を使っている",
          advice: "`setForm({ ...form, ... })` のように、元の値をコピーしてから上書きします。",
          test: ({ code }) =>
            callArgWindows(code, "setForm").some((arg) => /\.\.\./.test(arg)),
        },
        {
          id: "computed-key",
          label: "e.target.name で更新する項目を切り替えている",
          advice: "`[e.target.name]: e.target.value` と書くと、入力欄の `name` 属性の項目が更新されます。",
          test: ({ code }) =>
            /\[\s*(?:e|event|evt)\.target\.name\s*\]\s*:/.test(code) ||
            /\[\s*name\s*\]\s*:/.test(code),
        },
        {
          id: "inputs",
          label: "name 属性つきの input を2つ置いている",
          advice: '`<input name="name" ... />` と `<input name="email" ... />` を置きます。',
          test: ({ code }) => countMatches(code, /<input\b[^<]*?\bname\s*=\s*["']/) >= 2,
        },
        {
          id: "values",
          label: "value を form.name / form.email につないでいる",
          advice: "`value={form.name}` と `value={form.email}` をそれぞれの `input` に渡します。",
          test: ({ code }) =>
            /value\s*=\s*\{\s*form\.name\s*\}/.test(code) &&
            /value\s*=\s*\{\s*form\.email\s*\}/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", email: "" });

  // ここに handleChange を作ろう

  return (
    <div className="card">
      <h1>会員登録</h1>
      {/* name と email の input を2つ置き、form の値とつなごう */}
      <p className="panel">
        名前: {form.name} / メール: {form.email}
      </p>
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

const ARRAY_STATE: Lesson = {
  id: "array-state",
  title: "配列の状態を更新する",
  summary: "追加・削除と、関数型の更新",
  steps: [
    {
      id: "add-item",
      title: "配列に要素を追加する",
      description:
        "React の状態は **直接書き換えず、新しい値を作って渡す** のが決まりです。配列に追加するときも `push` ではなく、スプレッド構文で新しい配列を作ります。",
      points: [
        "`setTodos([...todos, text])` … 元の要素 + 新しい要素の **新しい配列**",
        "`todos.push(text)` は元の配列を書き換えるので、画面が更新されない",
        "追加したあとは `setText(\"\")` で入力欄を空にすると使いやすい",
      ],
      task: "`addTodo` の中で、`todos` の最後に `text` を追加してください。追加したら入力欄を空にします。",
      hint: '`setTodos([...todos, text]);` と `setText("");` の2行を書きます。',
      example: {
        caption: "例: 数字の配列に追加する",
        code: `const [numbers, setNumbers] = useState([1, 2]);

// [1, 2, 3] という新しい配列を渡す
setNumbers([...numbers, 3]);
`,
      },
      checks: [
        {
          id: "append",
          label: "スプレッド構文で text を最後に足した配列を渡している",
          advice: "`setTodos([...todos, text]);` と書きます。",
          test: ({ code }) =>
            callArgWindows(code, "setTodos").some((arg) =>
              /^\s*\[\s*\.\.\.\s*[A-Za-z_$][\w$]*\s*,\s*text\s*\]/.test(arg),
            ),
        },
        {
          id: "no-push",
          label: "push で配列を直接書き換えていない",
          advice: "`todos.push(...)` は使わず、新しい配列を `setTodos` に渡します。",
          test: ({ code }) => !/\btodos\s*\.\s*push\s*\(/.test(code),
        },
        {
          id: "clear",
          label: "追加したあと入力欄を空にしている",
          advice: '`setText("");` で `text` を空文字に戻します。',
          test: ({ code }) =>
            callArgWindows(code, "setText").some((arg) => /^\s*(""|'')\s*\)/.test(arg)),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  const [todos, setTodos] = useState(["牛乳を買う"]);
  const [text, setText] = useState("");

  function addTodo() {
    // ここで todos の最後に text を追加しよう（push は使わない）
  }

  return (
    <div className="card">
      <h1>やることリスト</h1>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button onClick={addTodo}>追加</button>
      <ul>
        {todos.map((todo) => (
          <li key={todo}>{todo}</li>
        ))}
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
      id: "remove-item",
      title: "filterで要素を削除する",
      description:
        "配列から要素を消すときは `filter` を使います。`filter` は「条件を満たす要素だけを残した **新しい配列**」を返すので、そのまま `setTodos` に渡せます。要素には `id` を持たせて、どれを消すかを見分けます。",
      points: [
        "`todos.filter((todo) => todo.id !== id)` … 指定した `id` 以外を残す",
        "`onClick={() => removeTodo(todo.id)}` … 引数を渡すときはアロー関数で包む",
        "`key` には、内容が同じでも重ならない `id` を使うのが安全",
      ],
      task: "`removeTodo` を `filter` で完成させ、各 `<li>` に削除ボタンを置いて `removeTodo(todo.id)` を呼んでください。",
      hint: "`setTodos(todos.filter((todo) => todo.id !== id));` と書き、`<button onClick={() => removeTodo(todo.id)}>削除</button>` を `<li>` の中に置きます。",
      example: {
        caption: "例: 偶数だけを残す",
        code: `const numbers = [1, 2, 3, 4];

const evens = numbers.filter((n) => n % 2 === 0);
// evens は [2, 4]（numbers は変わらない）
`,
      },
      checks: [
        {
          id: "filter",
          label: "setTodos に filter の結果を渡している",
          advice: "`setTodos(todos.filter(...))` と書きます。",
          test: ({ code }) =>
            callArgWindows(code, "setTodos").some((arg) => /\.filter\s*\(/.test(arg)),
        },
        {
          id: "compare",
          label: "id が一致しないものを残している",
          advice: "`filter` の条件は `todo.id !== id` です。",
          test: ({ code }) =>
            /\.id\s*!==?\s*id\b/.test(code) || /\bid\s*!==?\s*[A-Za-z_$][\w$]*\.id\b/.test(code),
        },
        {
          id: "button",
          label: "削除ボタンから removeTodo(todo.id) を呼んでいる",
          advice: "`<button onClick={() => removeTodo(todo.id)}>削除</button>` を `<li>` の中に置きます。",
          test: ({ code }) =>
            /<button\b[^<]*?onClick\s*=\s*\{\s*\(\s*\)\s*=>\s*removeTodo\s*\(\s*[A-Za-z_$][\w$]*\.id\s*\)/.test(
              code,
            ),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

const INITIAL = [
  { id: 1, text: "牛乳を買う" },
  { id: 2, text: "部屋を掃除する" },
  { id: 3, text: "本を返す" },
];

export default function App() {
  const [todos, setTodos] = useState(INITIAL);

  function removeTodo(id) {
    // ここで id が一致しない要素だけを残そう
  }

  return (
    <div className="card">
      <h1>やることリスト</h1>
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {todo.text}
            {/* ここに削除ボタンを置こう */}
          </li>
        ))}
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
      id: "updater-fn",
      title: "前の値をもとに更新する",
      description:
        "`setCount(count + 1)` を3回続けて呼んでも、3は増えません。`count` は **そのレンダリング時点の値のまま** だからです。前の値をもとに更新したいときは、値の代わりに **関数** を渡します。",
      points: [
        "`setCount((c) => c + 1)` … React が「最新の値」を `c` に入れて呼んでくれる",
        "続けて何度も更新するときや、タイマーの中で更新するときに使う",
        "引数の名前は自由（`prev` などもよく使われる）",
      ],
      task: "+3 ボタンを押したら本当に 3 増えるように、`addThree` の中の3つの `setCount` を関数型の更新に書き換えてください。",
      hint: "3行とも `setCount((c) => c + 1);` に書き換えます。",
      example: {
        caption: "例: 前の値を2倍にする",
        code: `setScore((prev) => prev * 2);
`,
      },
      checks: [
        {
          id: "updater",
          label: "setCount に関数を渡している（3回）",
          advice: "`setCount((c) => c + 1);` の形で3回呼びます。",
          test: ({ code }) =>
            callArgWindows(code, "setCount").filter(isUpdaterFn).length >= 3,
        },
        {
          id: "no-stale",
          label: "count + 1 を直接渡していない",
          advice: "`setCount(count + 1)` は残さず、すべて関数型の更新に置き換えます。",
          test: ({ code }) =>
            !callArgWindows(code, "setCount").some((arg) => /^\s*count\s*[+-]/.test(arg)),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  function addThree() {
    // 1回押すと3増えるはず…が、実際は1しか増えない
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
  }

  return (
    <div className="card">
      <h1>カウンター</h1>
      <p>現在の数: {count}</p>
      <button onClick={addThree}>+3</button>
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

const LIFTING_STATE: Lesson = {
  id: "lifting-state",
  title: "状態のリフトアップ",
  summary: "親が状態を持ち、子とやり取りする",
  steps: [
    {
      id: "callback-props",
      title: "子から親に知らせる",
      description:
        "props は親から子への一方通行です。子で起きたこと（クリックなど）を親に伝えたいときは、親が **関数を props で渡し**、子がそれを呼び出します。",
      points: [
        "親: `<LikeButton onLike={() => setLikes(likes + 1)} />`",
        "子: `function LikeButton({ onLike }) { ... }` で受け取る",
        "子: `<button onClick={onLike}>` … クリックで親の関数が呼ばれる",
        "イベント用の props は `onXxx` という名前にするのが慣習",
      ],
      task: "`App.js` から `LikeButton` に `onLike` を渡し、`LikeButton.js` でボタンがクリックされたら `onLike` を呼ぶようにしてください。いいねの数が増えれば成功です。",
      hint: "`App.js` は `<LikeButton onLike={() => setLikes(likes + 1)} />`、`LikeButton.js` は `function LikeButton({ onLike })` と `<button onClick={onLike}>` にします。",
      example: {
        caption: "例: 子のボタンで親の関数を呼ぶ",
        code: `// 子
function CloseButton({ onClose }) {
  return <button onClick={onClose}>閉じる</button>;
}

// 親
<CloseButton onClose={() => setOpen(false)} />
`,
      },
      checks: [
        {
          id: "pass",
          label: "App から LikeButton に onLike を渡している",
          file: "/App.js",
          advice: "`<LikeButton onLike={...} />` のように関数を渡します。",
          test: ({ code }) => passesProp("LikeButton", "onLike").test(code),
        },
        {
          id: "increment",
          label: "渡す関数の中で likes を増やしている",
          file: "/App.js",
          advice: "`onLike={() => setLikes(likes + 1)}` のように `setLikes` を呼びます。",
          test: ({ code }) =>
            callArgWindows(code, "setLikes").some((arg) => arg.includes("+")),
        },
        {
          id: "receive",
          label: "LikeButton で onLike を受け取っている",
          file: "/LikeButton.js",
          advice: "`function LikeButton({ onLike }) { ... }` と書きます。",
          test: ({ code }) =>
            /function\s+LikeButton\s*\(\s*\{[^}]*\bonLike\b/.test(code) ||
            /props\.onLike\b/.test(code),
        },
        {
          id: "call",
          label: "ボタンの onClick で onLike を呼んでいる",
          file: "/LikeButton.js",
          advice: "`<button onClick={onLike}>` と書きます。",
          test: ({ code }) => /onClick\s*=\s*\{[^}]*\bonLike\b/.test(code),
        },
      ],
      activeFile: "/LikeButton.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";
import LikeButton from "./LikeButton";

export default function App() {
  const [likes, setLikes] = useState(0);

  return (
    <div className="card">
      <h1>記事</h1>
      <p>いいね: {likes}</p>
      {/* LikeButton に onLike という名前で「いいねを1増やす関数」を渡そう */}
      <LikeButton />
    </div>
  );
}
`,
        },
        "/LikeButton.js": {
          code: `// props から onLike を受け取り、クリックされたら呼び出そう
export default function LikeButton() {
  return <button>👍 いいね</button>;
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
    {
      id: "shared-state",
      title: "兄弟コンポーネントで状態を共有する",
      description:
        "2つのコンポーネントが同じ値を使いたいときは、状態を **共通の親に持ち上げ（リフトアップ）**、両方に props で配ります。`SearchBox` と `ResultList` は完成した状態で用意してあります（編集不可）。",
      points: [
        "状態は「それを使うコンポーネントたちの一番近い共通の親」に置く",
        "入力側には値と更新関数を、表示側には値だけを渡す",
        "`onChange={setQuery}` のように、更新関数をそのまま渡してもよい",
      ],
      task: "`App` に `query` の状態を作り、`SearchBox` には `value` と `onChange` を、`ResultList` には `query` を渡してください。入力すると結果が絞り込まれれば成功です。",
      hint: '`const [query, setQuery] = useState("");` を作り、`<SearchBox value={query} onChange={setQuery} />` と `<ResultList query={query} />` にします。`useState` の import も必要です。',
      example: {
        caption: "例: 親の状態を2つの子に配る",
        code: `const [color, setColor] = useState("red");

<ColorPicker value={color} onChange={setColor} />
<ColorPreview color={color} />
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
          label: "App で query の状態を作っている",
          advice: '`const [query, setQuery] = useState("");` と書きます。',
          test: ({ code }) =>
            /\[\s*query\s*,\s*[A-Za-z_$][\w$]*\s*\]\s*=\s*useState\s*\(/.test(code),
        },
        {
          id: "searchbox",
          label: "SearchBox に value と onChange を渡している",
          advice: "`<SearchBox value={query} onChange={setQuery} />` と書きます。",
          test: ({ code }) =>
            /<SearchBox\b[^<]*?\bvalue\s*=\s*\{\s*query\s*\}/.test(code) &&
            passesProp("SearchBox", "onChange").test(code),
        },
        {
          id: "resultlist",
          label: "ResultList に query を渡している",
          advice: "`<ResultList query={query} />` と書きます。",
          test: ({ code }) => /<ResultList\b[^<]*?\bquery\s*=\s*\{\s*query\s*\}/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import SearchBox from "./SearchBox";
import ResultList from "./ResultList";

export default function App() {
  // ここで query の状態を作ろう（SearchBox と ResultList の共通の親が持つ）

  return (
    <div className="card">
      <h1>くだもの検索</h1>
      <SearchBox />
      <ResultList />
    </div>
  );
}
`,
        },
        "/SearchBox.js": {
          readOnly: true,
          code: `export default function SearchBox({ value, onChange }) {
  return (
    <input
      placeholder="くだものを検索"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
`,
        },
        "/ResultList.js": {
          readOnly: true,
          code: `const FRUITS = ["りんご", "みかん", "ぶどう", "もも", "メロン", "いちご"];

export default function ResultList({ query }) {
  const hits = FRUITS.filter((fruit) => fruit.includes(query));

  return (
    <ul>
      {hits.map((fruit) => (
        <li key={fruit}>{fruit}</li>
      ))}
    </ul>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
  ],
};

const USE_EFFECT: Lesson = {
  id: "use-effect",
  title: "useEffect",
  summary: "表示のあとに処理を走らせる",
  steps: [
    {
      id: "effect-once",
      title: "表示されたあとに1回だけ実行する",
      description:
        "`useEffect` は、コンポーネントが **画面に表示されたあと** に処理を実行するための Hook です。データの読み込みやタイマーなど、描画そのものとは別の処理（副作用）を書きます。第2引数の **依存配列** を `[]` にすると、最初の1回だけ実行されます。",
      points: [
        "`useEffect(() => { ... }, [])` … 最初の表示のあとに1回だけ",
        "`useEffect(() => { ... }, [count])` … `count` が変わるたびに実行",
        '`import { useEffect } from "react"` が必要',
      ],
      task: "`useEffect` を使い、表示されてから1秒後に `message` を「読み込み完了！」に変えてください。最初の1回だけ実行されるようにします。",
      hint: '`useEffect(() => { setTimeout(() => setMessage("読み込み完了！"), 1000); }, []);` と書きます。`useEffect` の import も忘れずに。',
      example: {
        caption: "例: 表示されたらコンソールに出す",
        code: `useEffect(() => {
  console.log("表示されました");
}, []);
`,
      },
      checks: [
        {
          id: "import",
          label: "react から useEffect を import している",
          advice: '`import { useEffect, useState } from "react";` のように `useEffect` を追加します。',
          test: ({ code }) =>
            /import\s*\{[^}]*\buseEffect\b[^}]*\}\s*from\s*["']react["']/.test(code),
        },
        {
          id: "effect",
          label: "useEffect を呼んでいる",
          advice: "`useEffect(() => { ... }, []);` をコンポーネントの中に書きます。",
          test: ({ code }) => /\buseEffect\s*\(\s*(\(\s*\)\s*=>|function\b)/.test(code),
        },
        {
          id: "timeout",
          label: "setTimeout で message を変えている",
          advice: '`setTimeout(() => setMessage("読み込み完了！"), 1000);` と書きます。',
          test: ({ code }) =>
            /setTimeout\s*\(/.test(code) && /setMessage\s*\(/.test(code),
        },
        {
          id: "deps",
          label: "依存配列を [] にしている",
          advice: "`useEffect` の第2引数に `[]` を渡します。",
          test: ({ code }) => /\}\s*,\s*\[\s*\]\s*\)/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";

export default function App() {
  const [message, setMessage] = useState("読み込み中...");

  // useEffect を使って、表示されてから1秒後に message を
  // 「読み込み完了！」に変えよう（最初の1回だけ実行する）

  return (
    <div className="card">
      <h1>お知らせ</h1>
      <p className="panel">{message}</p>
    </div>
  );
}
`,
        },
        "/styles.css": { code: BASE_CSS },
      },
    },
    {
      id: "timer-cleanup",
      title: "タイマーと後片付け",
      description:
        "`useEffect` の中で始めたタイマーは、コンポーネントが消えるときに止めないと動き続けます。`useEffect` から **関数を return** すると、React がそれを後片付け（クリーンアップ）として呼んでくれます。開発中は React がわざと「表示 → 後片付け → 再表示」を行うため、後片付けを書かないと **1秒に2ずつ** 増えてしまいます。",
      points: [
        "`const id = setInterval(..., 1000);` でタイマーを開始",
        "`return () => clearInterval(id);` で後片付け",
        "タイマーの中では `setSeconds((s) => s + 1)` のように関数型の更新を使う",
      ],
      task: "`useEffect` の中で1秒ごとに `seconds` を1増やすタイマーを動かし、後片付けでタイマーを止めてください。",
      hint: "`const id = setInterval(() => setSeconds((s) => s + 1), 1000);` と書き、最後に `return () => clearInterval(id);` を書きます。",
      example: {
        caption: "例: 後片付けつきの useEffect",
        code: `useEffect(() => {
  const id = setInterval(() => {
    console.log("tick");
  }, 1000);

  return () => clearInterval(id);
}, []);
`,
      },
      checks: [
        {
          id: "interval",
          label: "setInterval でタイマーを動かしている",
          advice: "`const id = setInterval(() => ..., 1000);` と書きます。",
          test: ({ code }) => /setInterval\s*\(/.test(code),
        },
        {
          id: "updater",
          label: "setSeconds に関数を渡している",
          advice: "タイマーの中では `setSeconds((s) => s + 1)` のように関数型の更新を使います。",
          test: ({ code }) => callArgWindows(code, "setSeconds").some(isUpdaterFn),
        },
        {
          id: "cleanup",
          label: "後片付けで clearInterval を呼んでいる",
          advice: "`useEffect` の最後に `return () => clearInterval(id);` を書きます。",
          test: ({ code }) =>
            /return\s*(\(\s*\)\s*=>|function\s*\(\s*\))\s*\{?\s*clearInterval\s*\(/.test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useEffect, useState } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // ここで1秒ごとに seconds を1増やすタイマーを動かそう
    // 最後に、タイマーを止める「後片付け」の関数を return しよう
  }, []);

  return (
    <div className="card">
      <h1>ストップウォッチ</h1>
      <p className="panel">経過: {seconds} 秒</p>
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

const TODO_ITEM_CODE = `export default function TodoItem({ todo, onToggle, onDelete }) {
  return (
    <li className={todo.done ? "todo done" : "todo"}>
      <label>
        <input
          type="checkbox"
          checked={todo.done}
          onChange={() => onToggle?.()}
        />
        {todo.text}
      </label>
      <button onClick={onDelete}>削除</button>
    </li>
  );
}
`;

const TODO_APP: Lesson = {
  id: "todo-app",
  title: "総まとめ: TODOアプリ",
  summary: "ここまでの内容で1つのアプリを作る",
  steps: [
    {
      id: "todo-toggle",
      title: "完了を切り替える",
      description:
        "配列の中の1つだけを書き換えるときは `map` を使います。目的の要素だけスプレッド構文で新しいオブジェクトに置き換え、それ以外はそのまま返します。`TodoItem.js` は完成した状態で用意してあります（編集不可）。",
      points: [
        "`todos.map((todo) => todo.id === id ? { ...todo, done: !todo.done } : todo)`",
        "変えない要素は、そのまま `todo` を返す",
        "子には `onToggle={() => toggleTodo(todo.id)}` のように渡す",
      ],
      task: "`toggleTodo` を `map` とスプレッド構文で完成させ、`TodoItem` に `onToggle` を渡してください。チェックを付けると取り消し線が付けば成功です。",
      hint: "`setTodos(todos.map((todo) => todo.id === id ? { ...todo, done: !todo.done } : todo));` と書き、`<TodoItem ... onToggle={() => toggleTodo(todo.id)} />` を追加します。",
      example: {
        caption: "例: id が 2 の商品だけ値段を変える",
        code: `const next = items.map((item) =>
  item.id === 2 ? { ...item, price: 300 } : item,
);
`,
      },
      checks: [
        {
          id: "map",
          label: "setTodos に map の結果を渡している",
          advice: "`setTodos(todos.map(...))` と書きます。",
          test: ({ code }) =>
            callArgWindows(code, "setTodos").some((arg) => /\.map\s*\(/.test(arg)),
        },
        {
          id: "flip",
          label: "スプレッド構文で done を反転させている",
          advice: "`{ ...todo, done: !todo.done }` という新しいオブジェクトを作ります。",
          test: ({ code }) =>
            /\.\.\.\s*[A-Za-z_$][\w$]*\s*,\s*done\s*:\s*!\s*[A-Za-z_$][\w$]*\.done\b/.test(code),
        },
        {
          id: "pass",
          label: "TodoItem に onToggle を渡している",
          advice: "`<TodoItem ... onToggle={() => toggleTodo(todo.id)} />` を追加します。",
          test: ({ code }) => passesProp("TodoItem", "onToggle").test(code),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";
import TodoItem from "./TodoItem";

const INITIAL = [
  { id: 1, text: "牛乳を買う", done: false },
  { id: 2, text: "部屋を掃除する", done: true },
  { id: 3, text: "本を返す", done: false },
];

export default function App() {
  const [todos, setTodos] = useState(INITIAL);

  function toggleTodo(id) {
    // map で配列を作り直し、id が一致する todo だけ done を反転させよう
  }

  function deleteTodo(id) {
    setTodos(todos.filter((todo) => todo.id !== id));
  }

  return (
    <div className="card">
      <h1>やることリスト</h1>
      <ul className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onDelete={() => deleteTodo(todo.id)}
          />
        ))}
      </ul>
    </div>
  );
}
`,
        },
        "/TodoItem.js": { readOnly: true, code: TODO_ITEM_CODE },
        "/styles.css": { code: TODO_CSS },
      },
    },
    {
      id: "todo-complete",
      title: "追加と残り件数で完成させる",
      description:
        "最後に、フォームから TODO を追加できるようにし、まだ終わっていない件数を表示して完成です。`TodoForm.js` は、送信されると入力された文字を `onAdd` に渡す完成品です（編集不可）。",
      points: [
        "新しい TODO は `{ id: Date.now(), text, done: false }` のような形にする",
        "`setTodos([...todos, newTodo])` で最後に追加",
        "残り件数は `todos.filter((todo) => !todo.done).length`",
      ],
      task: "`TodoForm` を import して `onAdd` に `addTodo` を渡し、`addTodo` で新しい TODO を追加してください。リストの下に「残り ○ 件」も表示します。",
      hint: '`import TodoForm from "./TodoForm";` を書き、`addTodo` は `setTodos([...todos, { id: Date.now(), text, done: false }]);` にします。件数は `<p>残り {todos.filter((todo) => !todo.done).length} 件</p>` です。',
      example: {
        caption: "例: 条件に合う要素の数を数える",
        code: `const scores = [80, 45, 92, 60];

const passed = scores.filter((s) => s >= 60).length;
// passed は 3
`,
      },
      checks: [
        {
          id: "import",
          label: "TodoForm を import している",
          advice: '`import TodoForm from "./TodoForm";` を書きます。',
          test: ({ code }) =>
            /import\s+TodoForm\s+from\s*["']\.\/TodoForm(\.js)?["']/.test(code),
        },
        {
          id: "form",
          label: "TodoForm の onAdd に関数を渡している",
          advice: "`<TodoForm onAdd={addTodo} />` と書きます。",
          test: ({ code }) => passesProp("TodoForm", "onAdd").test(code),
        },
        {
          id: "append",
          label: "スプレッド構文で新しい TODO を最後に追加している",
          advice: "`setTodos([...todos, newTodo]);` のように新しい配列を渡します。",
          test: ({ code }) =>
            callArgWindows(code, "setTodos").some((arg) =>
              /^\s*\[\s*\.\.\.\s*[A-Za-z_$][\w$]*\s*,/.test(arg),
            ),
        },
        {
          id: "shape",
          label: "新しい TODO に id と done: false を持たせている",
          advice: "`{ id: Date.now(), text, done: false }` の形にします。",
          test: ({ code }) => /\bid\s*:/.test(code) && /\bdone\s*:\s*false\b/.test(code),
        },
        {
          id: "remaining",
          label: "終わっていない件数を表示している",
          advice: "`todos.filter((todo) => !todo.done).length` で数えて表示します。",
          test: ({ code }) =>
            /filter\s*\([^;]*?(!\s*[A-Za-z_$][\w$]*\.done|\.done\s*===?\s*false)[^;]*?\)\s*\.length/.test(
              code,
            ),
        },
      ],
      activeFile: "/App.js",
      files: {
        "/App.js": {
          code: `import { useState } from "react";
import TodoItem from "./TodoItem";
// ここで TodoForm を import しよう

export default function App() {
  const [todos, setTodos] = useState([]);

  function addTodo(text) {
    // id・text・done（false）を持つ新しい todo を、配列の最後に追加しよう
  }

  function toggleTodo(id) {
    setTodos(
      todos.map((todo) =>
        todo.id === id ? { ...todo, done: !todo.done } : todo,
      ),
    );
  }

  function deleteTodo(id) {
    setTodos(todos.filter((todo) => todo.id !== id));
  }

  return (
    <div className="card">
      <h1>やることリスト</h1>
      {/* ここに TodoForm を置き、onAdd に addTodo を渡そう */}
      <ul className="todo-list">
        {todos.map((todo) => (
          <TodoItem
            key={todo.id}
            todo={todo}
            onToggle={() => toggleTodo(todo.id)}
            onDelete={() => deleteTodo(todo.id)}
          />
        ))}
      </ul>
      {/* ここに「残り ○ 件」を表示しよう（done が false のものを数える） */}
    </div>
  );
}
`,
        },
        "/TodoForm.js": {
          readOnly: true,
          code: `import { useState } from "react";

export default function TodoForm({ onAdd }) {
  const [text, setText] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    if (text.trim() === "") return;
    onAdd(text);
    setText("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="やることを入力"
      />
      <button type="submit">追加</button>
    </form>
  );
}
`,
        },
        "/TodoItem.js": { readOnly: true, code: TODO_ITEM_CODE },
        "/styles.css": { code: TODO_CSS },
      },
    },
  ],
};

/** Lesson 6〜10。lessons.ts の LESSONS の末尾に連結される。 */
export const PRACTICE_LESSONS: Lesson[] = [
  FORMS,
  ARRAY_STATE,
  LIFTING_STATE,
  USE_EFFECT,
  TODO_APP,
];
