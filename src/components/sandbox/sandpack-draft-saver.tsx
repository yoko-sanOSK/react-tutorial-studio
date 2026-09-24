"use client";

import { useSandpack } from "@codesandbox/sandpack-react";
import { useEffect } from "react";

import { useProgressStore, type StepDraft } from "@/lib/progress-store";
import type { Step } from "@/types/lesson";

type SandpackDraftSaverProps = {
  step: Step;
  storageKey: string;
};

/**
 * エディタの内容を LocalStorage へ書き戻す（描画はしない）。
 * 初期コードと同じファイルは保存せず、全部同じなら下書き自体を捨てる。
 */
export function SandpackDraftSaver({
  step,
  storageKey,
}: SandpackDraftSaverProps) {
  const { sandpack } = useSandpack();
  const saveDraft = useProgressStore((state) => state.saveDraft);
  const clearDraft = useProgressStore((state) => state.clearDraft);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const draft: StepDraft = {};

      for (const [path, original] of Object.entries(step.files)) {
        const current = sandpack.files[path]?.code;
        if (current !== undefined && current !== original.code) {
          draft[path] = current;
        }
      }

      if (Object.keys(draft).length === 0) {
        clearDraft(storageKey);
      } else {
        saveDraft(storageKey, draft);
      }
    }, 600);

    return () => window.clearTimeout(timer);
  }, [sandpack.files, step, storageKey, saveDraft, clearDraft]);

  return null;
}
