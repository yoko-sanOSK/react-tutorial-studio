"use client";

import { useSandpack } from "@codesandbox/sandpack-react";
import { useEffect } from "react";

import { useProgressStore, type StepDraft } from "@/lib/progress-store";
import { useWorkspaceStore } from "@/lib/workspace-store";
import type { Step } from "@/types/lesson";

type SandpackBridgeProps = {
  step: Step;
  storageKey: string;
};

/**
 * Sandpack の中身を外側のストアへ橋渡しする（描画はしない）。
 *
 * - 現在のコード: 判定に使うので即時反映
 * - 下書きの保存: LocalStorage を叩くのでデバウンス
 */
export function SandpackBridge({ step, storageKey }: SandpackBridgeProps) {
  const { sandpack } = useSandpack();
  const saveDraft = useProgressStore((state) => state.saveDraft);
  const clearDraft = useProgressStore((state) => state.clearDraft);

  useEffect(() => {
    const codes: Record<string, string> = {};
    for (const path of Object.keys(step.files)) {
      const code = sandpack.files[path]?.code;
      if (code !== undefined) codes[path] = code;
    }

    const { setCodes, setResult } = useWorkspaceStore.getState();
    setCodes(codes);
    // コードを触ったら前回の判定結果は古いので消す
    setResult(null);
  }, [sandpack.files, step]);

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
