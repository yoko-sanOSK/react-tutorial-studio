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
