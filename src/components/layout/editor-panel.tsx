"use client";

import {
  SandpackCodeEditor,
  SandpackFileExplorer,
  useSandpack,
} from "@codesandbox/sandpack-react";
import { CodeXml, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Panel } from "@/components/layout/panel";

/** SandpackWorkspace の内側で使うこと（useSandpack が provider を必要とするため）。 */
export function EditorPanel({ className }: { className?: string }) {
  const { sandpack } = useSandpack();

  return (
    <Panel
      title="エディタ"
      icon={CodeXml}
      className={className}
      actions={
        <Button
          variant="ghost"
          size="xs"
          onClick={() => sandpack.resetAllFiles()}
        >
          <RotateCcw />
          リセット
        </Button>
      }
      bodyClassName="flex overflow-hidden"
    >
      {/* Sandpack 側のクラスが flex を上書きしてくるため、
          サイズはラッパーの div で決め、中身は inline style で埋めさせる */}
      <div className="hidden h-full w-40 shrink-0 border-r xl:block">
        <SandpackFileExplorer
          autoHiddenFiles
          style={{ height: "100%", width: "100%" }}
        />
      </div>
      <div className="h-full min-w-0 flex-1">
        <SandpackCodeEditor
          showLineNumbers
          showInlineErrors
          wrapContent
          showTabs={false}
          style={{ height: "100%", width: "100%" }}
        />
      </div>
    </Panel>
  );
}
