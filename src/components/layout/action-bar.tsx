import { ChevronLeft, ChevronRight, Play } from "lucide-react";

import { Button } from "@/components/ui/button";

type ActionBarProps = {
  onPrev: () => void;
  onNext: () => void;
  hasPrev: boolean;
  hasNext: boolean;
};

/** 「判定する」は Phase 4 で実装する。 */
export function ActionBar({ onPrev, onNext, hasPrev, hasNext }: ActionBarProps) {
  return (
    <footer className="flex h-14 shrink-0 items-center gap-2 border-t bg-background px-3 sm:px-4">
      <Button variant="outline" size="sm" onClick={onPrev} disabled={!hasPrev}>
        <ChevronLeft />
        前へ
      </Button>

      <p className="mx-auto hidden text-xs text-muted-foreground sm:block">
        コードを編集すると、プレビューが自動で更新されます
      </p>

      <div className="ml-auto flex items-center gap-2 sm:ml-0">
        <Button variant="secondary" size="sm" disabled>
          <Play />
          判定する
        </Button>
        <Button size="sm" onClick={onNext} disabled={!hasNext}>
          次のステップへ
          <ChevronRight />
        </Button>
      </div>
    </footer>
  );
}
