/**
 * 各ステップの判定条件を、初期コードと模範解答の両方で走らせる確認スクリプト。
 *
 * - 初期コード: 必ず「未達」になること（コメント内の指示文で誤クリアしないこと）
 * - 模範解答:   必ず「クリア」になること
 *
 * 解答は「そのファイルの最終的な中身」を書く。判定はファイル単位の検査なので、
 * styles.css のように一部だけ見ているファイルは最小限の内容で足りる。
 */
import { LESSONS } from "../src/lib/lessons";
import { runChecks } from "../src/lib/validation";

/** ステップの保存キー -> 差し替えるファイルの中身 */
const SOLUTIONS: Record<string, Record<string, string>> = {
  "jsx-basics/hello-world": {
    "/App.js": `export default function App() {
  return (
    <div className="card">
      <h1>Hello World</h1>
    </div>
  );
}
`,
  },

  "jsx-basics/jsx-expression": {
    "/App.js": `const name = "React";

export default function App() {
  return (
    <div className="card">
      <h1>Hello, {name}さん</h1>
    </div>
  );
}
`,
  },

  "jsx-basics/jsx-styling": {
    "/App.js": `export default function App() {
  return (
    <div className="card">
      <h1 className="title">Hello World</h1>
    </div>
  );
}
`,
    "/styles.css": `.card {
  margin: 24px;
}

.title {
  color: #2563eb;
}
`,
  },

  "props/first-component": {
    "/App.js": `function Greeting() {
  return <h1>こんにちは</h1>;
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

  "props/pass-props": {
    "/App.js": `function Greeting({ name }) {
  return <p>こんにちは、{name}さん</p>;
}

export default function App() {
  return (
    <div className="card">
      <Greeting name="太郎" />
      <Greeting name="花子" />
      <Greeting name="次郎" />
    </div>
  );
}
`,
  },

  "props/children-prop": {
    "/App.js": `function Panel({ children }) {
  return <div className="panel">{children}</div>;
}

export default function App() {
  return (
    <div className="card">
      <h1>おしらせ</h1>
      <Panel>本日は休業します</Panel>
    </div>
  );
}
`,
  },

  "use-state/counter-state": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h1>カウンター</h1>
      <p>現在の数: {count}</p>
    </div>
  );
}
`,
  },

  "use-state/counter-buttons": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="card">
      <h1>カウンター</h1>
      <p>現在の数: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <button onClick={() => setCount(count - 1)}>-1</button>
    </div>
  );
}
`,
  },

  "use-state/input-state": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [text, setText] = useState("");

  return (
    <div className="card">
      <h1>入力フォーム</h1>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <p>入力中: {text}</p>
    </div>
  );
}
`,
  },

  "list-and-condition/render-list": {
    "/App.js": `const fruits = ["りんご", "みかん", "ぶどう"];

export default function App() {
  return (
    <div className="card">
      <h1>くだもの</h1>
      <ul>
        {fruits.map((fruit) => (
          <li key={fruit}>{fruit}</li>
        ))}
      </ul>
    </div>
  );
}
`,
  },

  "list-and-condition/conditional": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="card">
      <h1>開閉パネル</h1>
      <button onClick={() => setIsOpen(!isOpen)}>切り替える</button>
      {isOpen && <p>開いています</p>}
    </div>
  );
}
`,
  },

  "multi-file/split-component": {
    "/Greeting.js": `export default function Greeting() {
  return <h2>こんにちは</h2>;
}
`,
    "/App.js": `import Greeting from "./Greeting";

export default function App() {
  return (
    <div className="card">
      <h1>あいさつ</h1>
      <Greeting />
    </div>
  );
}
`,
  },

  "multi-file/compose-all": {
    "/App.js": `import FruitItem from "./FruitItem";

const fruits = ["りんご", "みかん", "ぶどう"];

export default function App() {
  return (
    <div className="card">
      <h1>くだもの</h1>
      <ul>
        {fruits.map((fruit) => (
          <FruitItem key={fruit} name={fruit} />
        ))}
      </ul>
    </div>
  );
}
`,
  },

  "forms/form-submit": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    setSubmitted(name);
  }

  return (
    <div className="card">
      <h1>名前の登録</h1>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit">登録</button>
      </form>
      {submitted && <p className="panel">登録しました: {submitted}</p>}
    </div>
  );
}
`,
  },

  "forms/object-state": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [form, setForm] = useState({ name: "", email: "" });

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  return (
    <div className="card">
      <h1>会員登録</h1>
      <input name="name" value={form.name} onChange={handleChange} />
      <input name="email" value={form.email} onChange={handleChange} />
      <p className="panel">
        名前: {form.name} / メール: {form.email}
      </p>
    </div>
  );
}
`,
  },

  "array-state/add-item": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [todos, setTodos] = useState(["牛乳を買う"]);
  const [text, setText] = useState("");

  function addTodo() {
    setTodos([...todos, text]);
    setText("");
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

  "array-state/remove-item": {
    "/App.js": `import { useState } from "react";

const INITIAL = [
  { id: 1, text: "牛乳を買う" },
  { id: 2, text: "部屋を掃除する" },
];

export default function App() {
  const [todos, setTodos] = useState(INITIAL);

  function removeTodo(id) {
    setTodos(todos.filter((todo) => todo.id !== id));
  }

  return (
    <div className="card">
      <ul>
        {todos.map((todo) => (
          <li key={todo.id}>
            {todo.text}
            <button onClick={() => removeTodo(todo.id)}>削除</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
`,
  },

  "array-state/updater-fn": {
    "/App.js": `import { useState } from "react";

export default function App() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount((c) => c + 1);
    setCount((c) => c + 1);
    setCount((c) => c + 1);
  }

  return (
    <div className="card">
      <p>現在の数: {count}</p>
      <button onClick={addThree}>+3</button>
    </div>
  );
}
`,
  },

  "lifting-state/callback-props": {
    "/App.js": `import { useState } from "react";
import LikeButton from "./LikeButton";

export default function App() {
  const [likes, setLikes] = useState(0);

  return (
    <div className="card">
      <p>いいね: {likes}</p>
      <LikeButton onLike={() => setLikes(likes + 1)} />
    </div>
  );
}
`,
    "/LikeButton.js": `export default function LikeButton({ onLike }) {
  return <button onClick={onLike}>👍 いいね</button>;
}
`,
  },

  "lifting-state/shared-state": {
    "/App.js": `import { useState } from "react";
import SearchBox from "./SearchBox";
import ResultList from "./ResultList";

export default function App() {
  const [query, setQuery] = useState("");

  return (
    <div className="card">
      <h1>くだもの検索</h1>
      <SearchBox onChange={setQuery} value={query} />
      <ResultList query={query} />
    </div>
  );
}
`,
  },

  "use-effect/effect-once": {
    "/App.js": `import { useEffect, useState } from "react";

export default function App() {
  const [message, setMessage] = useState("読み込み中...");

  useEffect(() => {
    setTimeout(() => setMessage("読み込み完了！"), 1000);
  }, []);

  return (
    <div className="card">
      <p className="panel">{message}</p>
    </div>
  );
}
`,
  },

  "use-effect/timer-cleanup": {
    "/App.js": `import { useEffect, useState } from "react";

export default function App() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="card">
      <p className="panel">経過: {seconds} 秒</p>
    </div>
  );
}
`,
  },

  "todo-app/todo-toggle": {
    "/App.js": `import { useState } from "react";
import TodoItem from "./TodoItem";

const INITIAL = [{ id: 1, text: "牛乳を買う", done: false }];

export default function App() {
  const [todos, setTodos] = useState(INITIAL);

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
  );
}
`,
  },

  "todo-app/todo-complete": {
    "/App.js": `import { useState } from "react";
import TodoItem from "./TodoItem";
import TodoForm from "./TodoForm";

export default function App() {
  const [todos, setTodos] = useState([]);

  function addTodo(text) {
    setTodos([...todos, { id: Date.now(), text, done: false }]);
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
      <TodoForm onAdd={addTodo} />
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
      <p>残り {todos.filter((todo) => !todo.done).length} 件</p>
    </div>
  );
}
`,
  },
};

let failures = 0;
let total = 0;

for (const lesson of LESSONS) {
  for (const step of lesson.steps) {
    total += 1;
    const key = `${lesson.id}/${step.id}`;

    const starterCodes = Object.fromEntries(
      Object.entries(step.files).map(([path, file]) => [path, file.code]),
    );
    const starter = runChecks(step, starterCodes);

    const overrides = SOLUTIONS[key];
    if (!overrides) {
      console.log(`NG  ${key}: 模範解答が未登録`);
      failures += 1;
      continue;
    }

    const unknown = Object.keys(overrides).filter(
      (path) => !(path in step.files),
    );
    if (unknown.length > 0) {
      console.log(`NG  ${key}: 存在しないファイルの解答 ${unknown.join(", ")}`);
      failures += 1;
      continue;
    }

    const solution = runChecks(step, { ...starterCodes, ...overrides });

    const starterOk = !starter.passed;
    const solutionOk = solution.passed;
    if (!starterOk || !solutionOk) failures += 1;

    console.log(
      `${starterOk && solutionOk ? "OK " : "NG "} ${key.padEnd(32)} 初期=${
        starter.passed ? "クリア(!)" : "未達"
      }  解答=${solution.passed ? "クリア" : "未達(!)"}  条件数=${step.checks.length}`,
    );

    if (!starterOk) {
      console.log(
        "     初期コードで通ってしまった条件:",
        starter.checks.filter((c) => c.passed).map((c) => c.label),
      );
    }
    if (!solutionOk) {
      console.log(
        "     解答で落ちた条件:",
        solution.checks.filter((c) => !c.passed).map((c) => c.label),
      );
    }
  }
}

console.log(
  failures === 0
    ? `\n${total} ステップすべて期待どおり`
    : `\n${failures} / ${total} ステップに問題`,
);
process.exit(failures === 0 ? 0 : 1);
