/**
 * 各ステップの判定条件を、初期コードと模範解答の両方で走らせる確認スクリプト。
 * - 初期コード: 必ず「未達」になること（コメント内の文字列で誤クリアしないこと）
 * - 模範解答:   必ず「クリア」になること
 */
import { LESSONS } from "../src/lib/lessons";
import { runChecks } from "../src/lib/validation";

const SOLUTIONS: Record<string, string> = {
  "jsx-basics/hello-world": `export default function App() {
  return (
    <div className="card">
      <h1>Hello World</h1>
    </div>
  );
}
`,
  "jsx-basics/jsx-expression": `const name = "React";

export default function App() {
  return (
    <div className="card">
      <h1>Hello, {name}さん</h1>
    </div>
  );
}
`,
  "props/first-component": `function Greeting() {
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
  "props/pass-props": `function Greeting({ name }) {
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
  "use-state/counter-state": `import { useState } from "react";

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
  "use-state/counter-buttons": `import { useState } from "react";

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
};

let failures = 0;

for (const lesson of LESSONS) {
  for (const step of lesson.steps) {
    const key = `${lesson.id}/${step.id}`;
    const activeFile = step.activeFile ?? Object.keys(step.files)[0];

    const starterCodes = Object.fromEntries(
      Object.entries(step.files).map(([path, file]) => [path, file.code]),
    );
    const starter = runChecks(step, starterCodes);

    const solutionCode = SOLUTIONS[key];
    if (!solutionCode) {
      console.log(`?  ${key}: 模範解答が未登録`);
      failures += 1;
      continue;
    }
    const solution = runChecks(step, {
      ...starterCodes,
      [activeFile]: solutionCode,
    });

    const starterOk = !starter.passed;
    const solutionOk = solution.passed;
    if (!starterOk || !solutionOk) failures += 1;

    console.log(
      `${starterOk && solutionOk ? "OK " : "NG "} ${key}  初期=${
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

console.log(failures === 0 ? "\nすべて期待どおり" : `\n${failures} 件の問題`);
process.exit(failures === 0 ? 0 : 1);
