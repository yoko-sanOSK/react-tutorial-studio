"use client";

import { useState } from "react";
import { BookOpen, Lightbulb } from "lucide-react";

import { CodeBlock } from "@/components/layout/code-block";
import { Markdown } from "@/components/layout/markdown";
import { Panel } from "@/components/layout/panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Step } from "@/types/lesson";

type GuidePanelProps = {
  lessonTitle: string;
  step: Step;
  stepIndex: number;
  stepCount: number;
  className?: string;
};

/** Phase 3 で description / task をマークダウンとして描画する予定。 */
export function GuidePanel({
  lessonTitle,
  step,
  stepIndex,
  stepCount,
  className,
}: GuidePanelProps) {
  // ステップが変わったら閉じ直したいので、呼び出し側で key={step.id} を指定している
  const [hintOpen, setHintOpen] = useState(false);

  return (
    <Panel
      title="ガイド"
      icon={BookOpen}
      className={className}
      actions={
        <Badge variant="outline">
          Step {stepIndex + 1} / {stepCount}
        </Badge>
      }
      bodyClassName="px-4 py-4"
    >
      <article className="space-y-4 text-sm leading-relaxed">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            {lessonTitle}
          </p>
          <h3 className="text-base font-semibold">{step.title}</h3>
          <Markdown className="text-muted-foreground">
            {step.description}
          </Markdown>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-sm font-semibold">覚えること</h4>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {step.points.map((point) => (
              <li key={point}>
                <Markdown inline>{point}</Markdown>
              </li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-sm font-semibold">書き方の例</h4>
          <CodeBlock caption={step.example.caption} code={step.example.code} />
        </div>

        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
          <p className="mb-1.5 text-sm font-semibold">課題</p>
          <Markdown className="text-muted-foreground">{step.task}</Markdown>
        </div>

        <div className="space-y-2">
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-start"
            aria-expanded={hintOpen}
            onClick={() => setHintOpen((open) => !open)}
          >
            <Lightbulb className="text-amber-500" />
            {hintOpen ? "ヒントを隠す" : "ヒントを見る"}
          </Button>

          {hintOpen ? (
            <Markdown className="rounded-lg border bg-muted/40 p-3 text-muted-foreground">
              {step.hint}
            </Markdown>
          ) : null}
        </div>
      </article>
    </Panel>
  );
}
