"use client";

import { SandpackProvider } from "@codesandbox/sandpack-react";
import { useMemo, type ReactNode } from "react";

import { NextPreviewRefresher } from "@/components/sandbox/next-preview-refresher";
import { SandpackBridge } from "@/components/sandbox/sandpack-bridge";
import { withNextRuntime } from "@/lib/next-runtime";
import { useProgressStore } from "@/lib/progress-store";
import type { Step } from "@/types/lesson";

type SandpackWorkspaceProps = {
  step: Step;
  /** このステップの保存キー（`lessonId/stepId`） */
  storageKey: string;
  children: ReactNode;
};

/**
 * エディタとプレビューは別カラムに分かれているため、
 * SandpackProvider を両方の共通の祖先として置き、各パネルは context 経由で参照する。
 *
 * provider 自身は div を描画するのでグリッドの構造を壊してしまう。
 * `display: contents` を inline style で指定して、レイアウト上は透明にしている。
 */
export function SandpackWorkspace({
  step,
  storageKey,
  children,
}: SandpackWorkspaceProps) {
  /**
   * 保存済みの下書きは「マウント時に一度だけ」読む。
   * files の参照が変わると Sandpack が内部状態を作り直してしまうため、
   * 入力のたびに再計算してはいけない（ストアを購読しないのはそのため）。
   */
  const files = useMemo(() => {
    const draft = useProgressStore.getState().drafts[storageKey];
    const merged = { ...step.files };
    for (const [path, code] of Object.entries(draft ?? {})) {
      if (merged[path]) merged[path] = { ...merged[path], code };
    }
    // Next.js 用のステップは、裏で簡易ランタイム（隠しファイル）を足す
    return step.runtime === "next" ? withNextRuntime(merged, storageKey) : merged;
  }, [step, storageKey]);

  // options も毎レンダリング作り直すと、Sandpack の再バンドル用 effect が
  // 走り直してデバウンスがリセットされ続ける。必ず参照を固定すること。
  const options = useMemo(
    () => ({
      activeFile: step.activeFile,
      // 入力が止まってからバンドルし直す（1文字ごとの再実行を避ける）
      recompileMode: "delayed" as const,
      recompileDelay: 400,
    }),
    [step.activeFile],
  );

  return (
    <SandpackProvider
      template="react"
      theme="light"
      style={{ display: "contents" }}
      files={files}
      options={options}
    >
      <SandpackBridge step={step} storageKey={storageKey} />
      {/* Next.js のステップと疑似ターミナルのステップは、変更のたびにプレビューを読み込み直す */}
      {(step.runtime === "next" || step.workspace === "terminal") && (
        <NextPreviewRefresher step={step} />
      )}
      {children}
    </SandpackProvider>
  );
}
