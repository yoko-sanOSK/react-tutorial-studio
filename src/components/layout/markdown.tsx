"use client";

import { isValidElement, type ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/layout/code-block";
import { cn } from "@/lib/utils";

/** 入れ子の要素から生のテキストだけを取り出す（コードブロックの中身用）。 */
function extractText(node: ReactNode): string {
  if (typeof node === "string") return node;
  if (typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

const baseComponents: Components = {
  // ``` で囲んだコードブロックはガイドの CodeBlock で描画する
  pre: ({ children }) => <CodeBlock code={extractText(children)} />,
  code: ({ className, children }) =>
    className?.startsWith("language-") ? (
      // 上の pre 側で中身を取り出すので、ここでは素通しでよい
      <>{children}</>
    ) : (
      <code className="rounded bg-muted px-1 py-0.5 font-mono text-[0.85em]">
        {children}
      </code>
    ),
  ul: ({ children }) => (
    <ul className="list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal space-y-1 pl-5">{children}</ol>
  ),
  // 解説が長いステップ用の小見出しと表（remark-gfm の表記法）
  h3: ({ children }) => (
    <h3 className="pt-2 text-sm font-semibold text-foreground">{children}</h3>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full border-collapse text-xs">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border-b bg-muted/60 px-2 py-1.5 text-left font-semibold whitespace-nowrap text-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b px-2 py-1.5 align-top">{children}</td>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="text-primary underline underline-offset-2"
    >
      {children}
    </a>
  ),
};

const blockComponents: Components = {
  ...baseComponents,
  p: ({ children }) => <p>{children}</p>,
};

/** 箇条書きの中など、<p> で改行させたくない場所用。 */
const inlineComponents: Components = {
  ...baseComponents,
  p: ({ children }) => <>{children}</>,
};

type MarkdownProps = {
  children: string;
  /** true にすると段落を <p> で包まない（<li> の中などで使う） */
  inline?: boolean;
  className?: string;
};

/**
 * レッスンのガイド文を描画する。
 *
 * 生の HTML は描画しない（react-markdown の既定動作）。
 * そのため `<h1>` のようなタグを本文に出したいときは、必ずバッククォートで
 * 囲んでインラインコードとして書くこと。素で書くと消えてしまう。
 */
export function Markdown({ children, inline, className }: MarkdownProps) {
  if (inline) {
    return (
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={inlineComponents}>
        {children}
      </ReactMarkdown>
    );
  }

  return (
    <div className={cn("space-y-2", className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={blockComponents}>
        {children}
      </ReactMarkdown>
    </div>
  );
}
