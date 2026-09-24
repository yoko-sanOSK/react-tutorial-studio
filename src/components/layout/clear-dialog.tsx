"use client";

import { PartyPopper } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ClearDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  stepTitle: string;
  hasNext: boolean;
  onNext: () => void;
};

/** 課題をクリアしたときに出すお祝いモーダル。 */
export function ClearDialog({
  open,
  onOpenChange,
  stepTitle,
  hasNext,
  onNext,
}: ClearDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-full bg-emerald-500/10">
            <PartyPopper className="size-5 text-emerald-600" />
          </div>
          <DialogTitle>クリアしました！</DialogTitle>
          <DialogDescription>
            「{stepTitle}」の条件をすべて満たしました。
            {hasNext
              ? " 次のステップに進みましょう。"
              : " これでカリキュラムは終わりです。おつかれさまでした！"}
          </DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            このまま続ける
          </Button>
          {hasNext ? <Button onClick={onNext}>次のステップへ</Button> : null}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
