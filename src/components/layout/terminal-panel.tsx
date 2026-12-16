"use client";

import { useSandpack } from "@codesandbox/sandpack-react";
import { RotateCcw, SquareTerminal } from "lucide-react";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Panel } from "@/components/layout/panel";
import { Button } from "@/components/ui/button";
import type { Question } from "@/lib/terminal/create-next-app";
import { answerQuestion, interrupt, submitCommand } from "@/lib/terminal/shell";
import {
  TERMINAL_STATE_PATH,
  parseTerminalState,
  promptSegments,
  serializeTerminalState,
  type Segment,
  type TerminalState,
  type Tone,
} from "@/lib/terminal/state";
import { cn } from "@/lib/utils";

const TONE_CLASS: Record<Tone, string> = {
  default: "",
  dim: "text-slate-400",
  bold: "font-semibold text-white",
  cyan: "text-cyan-300",
  green: "text-emerald-400",
  red: "text-red-400",
  yellow: "text-amber-300",
};

function Line({ segments, children }: { segments: Segment[]; children?: ReactNode }) {
  return (
    <div className="min-h-[1.4em] break-all whitespace-pre-wrap">
      {segments.map((segment, i) => (
        <span
          key={i}
          className={cn(TONE_CLASS[segment.tone ?? "default"], segment.underline && "underline underline-offset-2")}
        >
          {segment.text}
        </span>
      ))}
      {children}
    </div>
  );
}

/** 1行を表示し終えるまでの待ち時間（インストールなど時間のかかる行は長めに止める） */
function revealDelay(segments: Segment[] | undefined): number {
  const text = segments?.map((s) => s.text).join("") ?? "";
  if (text.startsWith("added ")) return 900;
  if (text.startsWith("Installing")) return 250;
  if (text.includes("Ready in")) return 500;
  return 22;
}

/**
 * 疑似ターミナル。状態は Sandpack の隠しファイル（/terminal-state.js）に保存し、
 * 判定・下書き保存・プレビューはそのファイルを通して既存の仕組みに乗せる。
 * キー入力の途中経過（入力中の文字・選択中の項目）は保存せず、このコンポーネントの中だけで持つ。
 */
export function TerminalPanel({ className }: { className?: string }) {
  const { sandpack } = useSandpack();
  const code = sandpack.files[TERMINAL_STATE_PATH]?.code;

  /*
   * ファイルへの書き込みは Sandpack 経由なので、反映まで少し遅れる。続けて素早く打つと
   * 「前のコマンドが反映される前の状態」から次のコマンドを計算して上書きしてしまう
   * （例: cd my-app の直後の npm run dev で cd が消える）。
   * そこで最新の状態は手元に持ち、ファイルの変更は「自分が書いたもの以外」（リセット・
   * 初回の読み込み・下書きの復元）のときだけ取り込む。
   */
  const [local, setLocal] = useState(() => ({
    seen: code,
    state: parseTerminalState(code),
    written: [] as string[],
  }));
  if (code !== local.seen) {
    setLocal(
      code !== undefined && local.written.includes(code)
        ? { ...local, seen: code, written: local.written.slice(local.written.indexOf(code) + 1) }
        : { seen: code, state: parseTerminalState(code), written: [] },
    );
  }
  const state = local.state;

  const [input, setInput] = useState("");
  const [historyIndex, setHistoryIndex] = useState<number | null>(null);
  // 新しく増えた行は少しずつ表示する（作成ログが流れる感じを出す）。
  // clear やリセットで行が減ったときは、そのまま全部見せる
  const [revealed, setRevealed] = useState(state.lines.length);
  const shown = Math.min(revealed, state.lines.length);
  const busy = shown < state.lines.length;

  useEffect(() => {
    if (!busy) return;
    const timer = window.setTimeout(() => setRevealed(shown + 1), revealDelay(state.lines[shown]));
    return () => window.clearTimeout(timer);
  }, [busy, shown, state.lines]);

  const question = state.wizard?.question ?? null;
  // 選択中の項目・Yes/No は、質問ごとに初期値から始める（質問が変わったら自動で初期値に戻る）
  const questionKey = question ? `${question.id}:${state.lines.length}` : "";
  const [picked, setPicked] = useState<{ key: string; choice: number; toggle: boolean } | null>(null);
  const choice = picked?.key === questionKey ? picked.choice : question?.kind === "select" ? question.initial : 0;
  const toggle = picked?.key === questionKey ? picked.toggle : question?.kind === "toggle" ? question.initial : false;
  const setChoice = (update: (current: number) => number) =>
    setPicked({ key: questionKey, choice: update(choice), toggle });
  const setToggle = (update: (current: boolean) => boolean) =>
    setPicked({ key: questionKey, choice, toggle: update(toggle) });

  const inputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [focused, setFocused] = useState(false);

  // 一度ターミナルを触ったら、コマンドや回答のあとも入力欄にフォーカスを戻す
  // （ページを開いただけでフォーカスを奪わないよう、触るまでは何もしない）
  const engaged = useRef(false);
  useEffect(() => {
    if (engaged.current) inputRef.current?.focus();
  }, [busy, questionKey, state.devServer, state.lines.length]);
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, question, choice, toggle, input]);

  const commit = (next: TerminalState) => {
    const text = serializeTerminalState(next);
    setLocal((current) => ({ ...current, state: next, written: [...current.written, text] }));
    sandpack.updateFile(TERMINAL_STATE_PATH, text);
  };

  const submitAnswer = (value: string | boolean) => {
    commit(answerQuestion(state, value));
    setInput("");
  };

  /** 1行ぶんの Enter（コマンド行か、今の質問への回答）。 */
  const submitLine = (line: string) => {
    if (question?.kind === "select") submitAnswer(question.options[choice].value);
    else if (question?.kind === "toggle") submitAnswer(toggle);
    else if (question?.kind === "text") submitAnswer(line);
    else {
      commit(submitCommand(state, line));
      setHistoryIndex(null);
    }
  };

  // 出力が流れている間に打った行は、1行ずつ予約しておき、流れ終わってから順に実行する（本物の端末と同じ）
  const [pending, setPending] = useState<string[]>([]);
  useEffect(() => {
    if (busy || pending.length === 0) return;
    const timer = window.setTimeout(() => {
      const [line, ...rest] = pending;
      setPending(rest);
      if (!state.devServer) submitLine(line);
    }, 0);
    return () => window.clearTimeout(timer);
  });

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.ctrlKey && (event.key === "c" || event.key === "C")) {
      event.preventDefault();
      commit(interrupt(state, input));
      setInput("");
      setPending([]);
      return;
    }
    if (state.devServer) {
      event.preventDefault();
      return;
    }
    if (busy) {
      // 打った文字はそのまま受け付け（流れ終わったら表示される）、Enter は予約しておく
      if (event.key === "Enter") {
        event.preventDefault();
        setPending((lines) => [...lines, input]);
        setInput("");
      } else if (event.key.startsWith("Arrow")) {
        event.preventDefault();
      }
      return;
    }

    if (question?.kind === "select") {
      const count = question.options.length;
      if (event.key === "ArrowUp") setChoice((c) => (c - 1 + count) % count);
      else if (event.key === "ArrowDown" || event.key === "Tab") setChoice((c) => (c + 1) % count);
      else if (event.key === "Enter") submitAnswer(question.options[choice].value);
      else return;
      event.preventDefault();
      return;
    }
    if (question?.kind === "toggle") {
      if (["ArrowLeft", "ArrowRight", "Tab", " "].includes(event.key)) setToggle((v) => !v);
      else if (event.key === "y" || event.key === "Y") setToggle(() => true);
      else if (event.key === "n" || event.key === "N") setToggle(() => false);
      else if (event.key === "Enter") submitAnswer(toggle);
      else return;
      event.preventDefault();
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      submitLine(input);
      setInput("");
    } else if (!question && (event.key === "ArrowUp" || event.key === "ArrowDown")) {
      event.preventDefault();
      if (state.history.length === 0) return;
      const last = state.history.length - 1;
      const nextIndex =
        event.key === "ArrowUp"
          ? historyIndex === null ? last : Math.max(0, historyIndex - 1)
          : historyIndex === null ? null : historyIndex >= last ? null : historyIndex + 1;
      setHistoryIndex(nextIndex);
      setInput(nextIndex === null ? "" : state.history[nextIndex]);
    }
  };

  const reset = () => {
    sandpack.resetFile(TERMINAL_STATE_PATH);
    setInput("");
    setHistoryIndex(null);
    setPending([]);
  };

  // 選択肢・Yes/No の質問とサーバー起動中は、文字は入力させない
  const acceptsText = !state.devServer && (busy || !question || question.kind === "text");
  const typed = (
    <>
      <span className="text-slate-100">{input}</span>
      <span
        aria-hidden
        className={cn(
          "ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[0.15em] bg-slate-300",
          focused ? "animate-pulse" : "opacity-30",
        )}
      />
    </>
  );

  return (
    <Panel
      title="ターミナル"
      icon={SquareTerminal}
      className={className}
      actions={
        <Button variant="ghost" size="xs" onClick={reset}>
          <RotateCcw />
          リセット
        </Button>
      }
      bodyClassName="relative flex flex-col bg-[#0b1020]"
    >
      {/*
        入力はこの見えない input が1つだけで受け取る（画面の表示は state から描く）。
        表示が切り替わっても同じ要素なのでフォーカスが外れず、出力中に打った文字も失われない。
      */}
      <input
        ref={inputRef}
        value={input}
        onChange={(event) => {
          if (acceptsText) setInput(event.target.value);
        }}
        onKeyDown={onKeyDown}
        onFocus={() => {
          engaged.current = true;
          setFocused(true);
        }}
        onBlur={() => setFocused(false)}
        aria-label="ターミナルへの入力（コマンドを打って Enter。選択肢は矢印キーで選んで Enter）"
        autoCapitalize="off"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        className="sr-only"
      />
      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="min-h-0 flex-1 cursor-text overflow-auto p-3 font-mono text-[13px] leading-[1.4] text-slate-200"
      >
        {state.lines.length === 0 && !question && (
          <Line segments={[{ text: "練習用のターミナルです。help で使えるコマンドを表示します。", tone: "dim" }]} />
        )}
        {state.lines.slice(0, shown).map((segments, i) => (
          <Line key={i} segments={segments} />
        ))}

        {!busy && question && (
          <ActiveQuestion
            question={question}
            choice={choice}
            toggle={toggle}
            typed={typed}
            onChoose={(index) => {
              if (question.kind === "select") submitAnswer(question.options[index].value);
            }}
            onToggle={(value) => submitAnswer(value)}
          />
        )}

        {!busy && !question && state.devServer && (
          <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-400">
            <span>開発サーバーが動いています。止めるときは Ctrl+C を押します。</span>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                commit(interrupt(state));
              }}
              className="rounded border border-slate-600 px-1.5 text-xs text-slate-300 hover:bg-slate-800"
            >
              Ctrl+C
            </button>
          </div>
        )}

        {!busy && !question && !state.devServer && <Line segments={promptSegments(state.cwd)}>{typed}</Line>}
      </div>
    </Panel>
  );
}

function ActiveQuestion({
  question,
  choice,
  toggle,
  typed,
  onChoose,
  onToggle,
}: {
  question: Question;
  choice: number;
  toggle: boolean;
  typed: ReactNode;
  onChoose: (index: number) => void;
  onToggle: (value: boolean) => void;
}) {
  const head: Segment[] = [{ text: "?", tone: "cyan" }, { text: " " }, { text: question.message, tone: "bold" }, { text: " › ", tone: "dim" }];

  if (question.kind === "text") {
    return (
      <Line segments={head}>
        {typed}
        <span className="ml-3 text-slate-500">（空のまま Enter で {question.initial}）</span>
      </Line>
    );
  }

  if (question.kind === "select") {
    return (
      <div>
        <Line segments={[...head, { text: "- Use arrow-keys. Return to submit.", tone: "dim" }]} />
        {question.options.map((option, i) => (
          <div key={option.value}>
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onChoose(i);
              }}
              className={cn("block w-full text-left hover:bg-slate-800/60", i === choice ? "text-cyan-300" : "text-slate-200")}
            >
              <span aria-hidden>{i === choice ? "❯   " : "    "}</span>
              {option.label}
            </button>
            {i === choice && <div className="pl-[4ch] text-slate-400">{option.description}</div>}
          </div>
        ))}
      </div>
    );
  }

  return (
    <Line segments={head}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggle(false);
        }}
        className={cn("hover:bg-slate-800/60", !toggle && "text-cyan-300 underline underline-offset-2")}
      >
        No
      </button>
      <span className="text-slate-400"> / </span>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggle(true);
        }}
        className={cn("hover:bg-slate-800/60", toggle && "text-cyan-300 underline underline-offset-2")}
      >
        Yes
      </button>
      <span className="ml-3 text-slate-500">（←→ で切り替え、Enter で決定。クリックでも選べます）</span>
    </Line>
  );
}
