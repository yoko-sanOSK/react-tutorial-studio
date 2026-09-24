"use client";

import { SandpackPreview, useSandpack } from "@codesandbox/sandpack-react";
import { Monitor } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Panel } from "@/components/layout/panel";

/** SandpackWorkspace の内側で使うこと。 */
export function PreviewPanel({ className }: { className?: string }) {
  const { sandpack } = useSandpack();
  const isRunning = sandpack.status === "running";

  return (
    <Panel
      title="プレビュー"
      icon={Monitor}
      className={className}
      actions={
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
      }
      bodyClassName="flex overflow-hidden"
    >
      <div className="h-full min-w-0 flex-1">
        <SandpackPreview
          showNavigator={false}
          showRefreshButton
          showOpenInCodeSandbox={false}
          style={{ height: "100%", width: "100%" }}
        />
      </div>
    </Panel>
  );
}
