import { BookOpen, Lightbulb } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/layout/code-block";
import { Panel } from "@/components/layout/panel";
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
          <p className="text-muted-foreground">{step.description}</p>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-sm font-semibold">覚えること</h4>
          <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
            {step.points.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>

        <div className="space-y-1.5">
          <h4 className="text-sm font-semibold">書き方の例</h4>
          <CodeBlock
            caption={step.example.caption}
            code={step.example.code}
          />
        </div>

        <div className="rounded-lg border border-primary/30 bg-primary/5 p-3">
          <p className="mb-1.5 text-sm font-semibold">課題</p>
          <p className="text-muted-foreground">{step.task}</p>
        </div>

        <details className="rounded-lg border bg-muted/40 p-3">
          <summary className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <Lightbulb className="size-4 text-amber-500" />
            ヒントを見る
          </summary>
          <p className="mt-2 text-muted-foreground">{step.hint}</p>
        </details>
      </article>
    </Panel>
  );
}
