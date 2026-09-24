"use client";

import { SandpackPreview, useSandpack } from "@codesandbox/sandpack-react";
import { Monitor } from "lucide-react";

import { CheckResultList } from "@/components/layout/check-result-list";
import { Panel } from "@/components/layout/panel";
import { Badge } from "@/components/ui/badge";
import { useWorkspaceStore } from "@/lib/workspace-store";

/** SandpackWorkspace の内側で使うこと。 */
export function PreviewPanel({ className }: { className?: string }) {
  const { sandpack } = useSandpack();
  const result = useWorkspaceStore((state) => state.result);
  const isRunning = sandpack.status === "running";

  const remaining = result?.checks.filter((check) => !check.passed).length ?? 0;

  return (
    <Panel
      title="プレビュー"
      icon={Monitor}
      className={className}
      actions={<StatusBadge isRunning={isRunning} passed={result?.passed} remaining={remaining} />}
      bodyClassName="flex min-h-0 flex-col overflow-hidden"
    >
      <div className="min-h-0 flex-1">
        <SandpackPreview
          showNavigator={false}
          showRefreshButton
          showOpenInCodeSandbox={false}
          style={{ height: "100%", width: "100%" }}
        />
      </div>

      {result ? <CheckResultList result={result} /> : null}
    </Panel>
  );
}

function StatusBadge({
  isRunning,
  passed,
  remaining,
}: {
  isRunning: boolean;
  passed?: boolean;
  remaining: number;
}) {
  if (passed === true) {
    return (
      <Badge variant="outline" className="gap-1.5 text-emerald-600">
        <span className="size-1.5 rounded-full bg-emerald-500" />
        クリア
      </Badge>
    );
  }

  if (passed === false) {
    return (
      <Badge variant="outline" className="gap-1.5">
        <span className="size-1.5 rounded-full bg-amber-500" />
        あと {remaining} つ
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1.5">
      <span
        className={
          isRunning
            ? "size-1.5 rounded-full bg-emerald-500"
            : "size-1.5 rounded-full bg-amber-500"
        }
      />
      {isRunning ? "実行中" : "準備中"}
    </Badge>
  );
}
