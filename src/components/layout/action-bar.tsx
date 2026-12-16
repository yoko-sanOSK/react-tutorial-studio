"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";

import { Button } from "@/components/ui/button";

type ActionBarProps = {
  onPrev: () => void;
  onNext: () => void;
  onJudge: () => void;
  hasPrev: boolean;
  hasNext: boolean;
  /** クリア済みなら「次のステップへ」を目立たせる */
  isCleared: boolean;
  /** 中央の案内文（省略時はコード編集向けの文） */
  hint?: string;
};

export function ActionBar({
  onPrev,
  onNext,
  onJudge,
  hasPrev,
  hasNext,
  isCleared,
  hint = "コードを編集すると、プレビューが自動で更新されます",
}: ActionBarProps) {
  return (
    <footer className="flex h-14 shrink-0 items-center gap-2 border-t bg-background px-3 sm:px-4">
      <Button variant="outline" size="sm" onClick={onPrev} disabled={!hasPrev}>
        <ChevronLeft />
        前へ
      </Button>

      <p className="mx-auto hidden text-xs text-muted-foreground sm:block">
        {hint}
      </p>

      <div className="ml-auto flex items-center gap-2 sm:ml-0">
        <Button size="sm" onClick={onJudge}>
          <Play />
          判定する
        </Button>
        <Button
          variant={isCleared ? "default" : "outline"}
          size="sm"
          onClick={onNext}
          disabled={!hasNext}
        >
          次のステップへ
          <ChevronRight />
        </Button>
      </div>
    </footer>
  );
}
