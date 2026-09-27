"use client";

import { CircleCheckBig, CircleDashed } from "lucide-react";

import { Markdown } from "@/components/layout/markdown";
import type { StepResult } from "@/types/lesson";
import { cn } from "@/lib/utils";

/** 「判定する」の結果一覧。未達の条件にはアドバイスを添えて出す。 */
export function CheckResultList({ result }: { result: StepResult }) {
  const remaining = result.checks.filter((check) => !check.passed).length;

  return (
    <section
      aria-live="polite"
      className="max-h-52 shrink-0 overflow-auto border-t bg-muted/30 px-3 py-2.5"
    >
      <p
        className={cn(
          "mb-2 text-sm font-semibold",
          result.passed ? "text-emerald-600" : "text-foreground",
        )}
      >
        {result.passed
          ? "すべての条件を満たしています"
          : `あと ${remaining} つの条件が残っています`}
      </p>

      <ul className="space-y-1.5">
        {result.checks.map((check) => (
          <li key={check.id} className="flex gap-2 text-xs">
            {check.passed ? (
              <CircleCheckBig className="mt-0.5 size-3.5 shrink-0 text-emerald-600" />
            ) : (
              <CircleDashed className="mt-0.5 size-3.5 shrink-0 text-muted-foreground" />
            )}
            <div className="min-w-0">
              <p
                className={cn(
                  check.passed
                    ? "text-muted-foreground line-through"
                    : "font-medium",
                )}
              >
                {check.label}
              </p>
              {check.passed ? null : (
                <div className="mt-0.5 text-muted-foreground">
                  <Markdown inline>{check.advice}</Markdown>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
