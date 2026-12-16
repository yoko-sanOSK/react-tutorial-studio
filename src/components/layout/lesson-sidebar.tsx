"use client";

import { useEffect, useMemo, useState } from "react";
import { Circle, CircleCheckBig, CirclePlay, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  ALL_STEP_KEYS,
  LESSONS,
  TOTAL_STEPS,
  TRACK_LABELS,
  stepKey,
  trackOf,
} from "@/lib/lessons";
import { useProgressStore } from "@/lib/progress-store";
import { cn } from "@/lib/utils";

type LessonSidebarProps = {
  /** ステップを選んだあとの追加処理（モバイルではシートを閉じる） */
  onNavigate?: () => void;
  className?: string;
};

export function LessonSidebar({ onNavigate, className }: LessonSidebarProps) {
  const cursor = useProgressStore((state) => state.cursor);
  const setCursor = useProgressStore((state) => state.setCursor);
  const clearedStepKeys = useProgressStore((state) => state.clearedStepKeys);
  const resetProgress = useProgressStore((state) => state.resetProgress);

  // 今のカリキュラムにあるステップだけを数える（読み込み時にも整理しているが、念のため）
  const cleared = useMemo(
    () => new Set(clearedStepKeys.filter((key) => ALL_STEP_KEYS.has(key))),
    [clearedStepKeys],
  );

  // 誤爆防止の2段階クリック。少し待つと元の表示に戻る
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (!confirming) return;
    const timer = window.setTimeout(() => setConfirming(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirming]);

  const handleReset = () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    resetProgress();
    setConfirming(false);
    onNavigate?.();
  };

  return (
    <div className={cn("flex h-full min-h-0 flex-col bg-background", className)}>
      <div className="shrink-0 space-y-2 border-b px-4 py-3">
        <p className="text-sm font-semibold">カリキュラム</p>
        <Progress value={(cleared.size / TOTAL_STEPS) * 100} className="h-1.5" />
        <p className="text-xs text-muted-foreground">
          {cleared.size} / {TOTAL_STEPS} ステップ クリア
        </p>
      </div>

      <nav className="min-h-0 flex-1 overflow-auto p-2" aria-label="レッスン一覧">
        {LESSONS.map((lesson, lessonIndex) => (
          <section key={lesson.id} className="mb-3 last:mb-0">
            {trackOf(lesson) !== trackOf(LESSONS[lessonIndex - 1]) && (
              <h2
                className={cn(
                  "px-2 pb-1 text-[11px] font-semibold tracking-wide text-foreground/70",
                  lessonIndex > 0 && "mt-4 border-t pt-3",
                )}
              >
                {TRACK_LABELS[lesson.track ?? "react"]}
              </h2>
            )}
            <p className="px-2 py-1 text-xs font-medium text-muted-foreground">
              Lesson {lessonIndex + 1}. {lesson.title}
            </p>

            <ul className="space-y-0.5">
              {lesson.steps.map((step, stepIndex) => {
                const isCurrent =
                  cursor.lessonId === lesson.id &&
                  cursor.stepIndex === stepIndex;
                const isCleared = cleared.has(stepKey(lesson.id, step.id));

                return (
                  <li key={step.id}>
                    <button
                      type="button"
                      onClick={() => {
                        setCursor({ lessonId: lesson.id, stepIndex });
                        onNavigate?.();
                      }}
                      aria-current={isCurrent ? "step" : undefined}
                      className={cn(
                        "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors",
                        isCurrent
                          ? "bg-primary/10 font-medium text-foreground"
                          : "text-muted-foreground hover:bg-muted",
                      )}
                    >
                      {isCleared ? (
                        <CircleCheckBig className="size-4 shrink-0 text-emerald-600" />
                      ) : isCurrent ? (
                        <CirclePlay className="size-4 shrink-0 text-primary" />
                      ) : (
                        <Circle className="size-4 shrink-0 opacity-40" />
                      )}
                      <span className="truncate">{step.title}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </nav>

      <div className="shrink-0 border-t p-2">
        <Button
          variant={confirming ? "destructive" : "ghost"}
          size="sm"
          className={cn(
            "w-full justify-start",
            !confirming && "text-muted-foreground",
          )}
          onClick={handleReset}
        >
          <RotateCcw />
          {confirming ? "もう一度押すと消えます" : "学習状況をリセット"}
        </Button>
      </div>
    </div>
  );
}
