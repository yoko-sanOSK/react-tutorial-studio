"use client";

import { useState } from "react";
import { BookOpen, CodeXml, Monitor, SquareTerminal } from "lucide-react";

import { toast } from "sonner";

import { ActionBar } from "@/components/layout/action-bar";
import { AppHeader } from "@/components/layout/app-header";
import { ClearDialog } from "@/components/layout/clear-dialog";
import { EditorPanel } from "@/components/layout/editor-panel";
import { TerminalPanel } from "@/components/layout/terminal-panel";
import { GuidePanel } from "@/components/layout/guide-panel";
import { LessonSidebar } from "@/components/layout/lesson-sidebar";
import { PreviewPanel } from "@/components/layout/preview-panel";
import { SandpackWorkspace } from "@/components/sandbox/sandpack-workspace";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  LESSONS,
  findLesson,
  normalizeCursor,
  stepKey,
  stepNeighbours,
} from "@/lib/lessons";
import { useProgressStore } from "@/lib/progress-store";
import { runChecks } from "@/lib/validation";
import { useWorkspaceStore } from "@/lib/workspace-store";
import type { PaneKey } from "@/types/layout";
import { cn } from "@/lib/utils";

const PANES = [
  { key: "guide", label: "ガイド", icon: BookOpen },
  { key: "editor", label: "エディタ", icon: CodeXml },
  { key: "preview", label: "プレビュー", icon: Monitor },
] as const satisfies ReadonlyArray<{
  key: PaneKey;
  label: string;
  icon: typeof BookOpen;
}>;

/**
 * レッスン画面のUIシェル。クライアント専用（page 側で ssr: false で読み込む）。
 *
 * - lg 未満: 1ペインずつタブで切り替え。非表示のペインも DOM に残して hidden で隠し、
 *   Sandpack の iframe が作り直されないようにしている
 * - lg 以上: 3カラム / 2カラム（エディタとプレビューを縦積み）を切り替え
 *
 * 現在地・カラム数・サイドバー開閉・編集中コードは LocalStorage に保存される
 * （@/lib/progress-store）。タブの選択状態だけは保存しないローカル state。
 */
export function LessonShell() {
  const storedCursor = useProgressStore((state) => state.cursor);
  const setCursor = useProgressStore((state) => state.setCursor);
  const layoutMode = useProgressStore((state) => state.layoutMode);
  const setLayoutMode = useProgressStore((state) => state.setLayoutMode);
  const sidebarOpen = useProgressStore((state) => state.sidebarOpen);
  const toggleSidebar = useProgressStore((state) => state.toggleSidebar);
  const resetNonce = useProgressStore((state) => state.resetNonce);
  const clearedStepKeys = useProgressStore((state) => state.clearedStepKeys);
  const markCleared = useProgressStore((state) => state.markCleared);

  const [activePane, setActivePane] = useState<PaneKey>("guide");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);

  // 保存されていた値がカリキュラムの変更で範囲外になっていても落ちないようにする
  const cursor = normalizeCursor(storedCursor);
  const lesson = findLesson(cursor.lessonId);
  const lessonIndex = LESSONS.findIndex((item) => item.id === lesson.id);
  const step = lesson.steps[cursor.stepIndex];
  const storageKey = stepKey(lesson.id, step.id);
  const { prev, next } = stepNeighbours(cursor);
  const isCleared = clearedStepKeys.includes(storageKey);

  const goNext = () => {
    if (!next) return;
    setClearDialogOpen(false);
    setCursor(next);
  };

  /**
   * 「判定する」。エディタは SandpackProvider の内側にあるので、
   * SandpackBridge が書き込んだ最新のコードをストアから読んで判定する。
   */
  const handleJudge = () => {
    const { codes, setResult } = useWorkspaceStore.getState();
    const result = runChecks(step, codes);
    setResult(result);

    // モバイルでは判定結果がプレビュー側にあるので、そちらへ切り替える
    setActivePane("preview");

    if (result.passed) {
      markCleared(storageKey);
      setClearDialogOpen(true);
      toast.success("条件をすべて満たしました！");
      return;
    }

    const remaining = result.checks.filter((check) => !check.passed).length;
    toast.error(`あと ${remaining} つの条件が残っています`, {
      description: "プレビューの下に、足りないものを表示しました。",
    });
  };

  // モバイルでは非アクティブなペインを隠し、lg 以上では常に表示する
  const paneClass = (key: PaneKey) =>
    cn(activePane !== key && "hidden", "lg:flex");

  return (
    <div className="flex h-full flex-col">
      <AppHeader
        lessonIndex={lessonIndex}
        lessonTitle={lesson.title}
        stepTitle={step.title}
        layoutMode={layoutMode}
        onLayoutModeChange={setLayoutMode}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={toggleSidebar}
        onOpenMobileSidebar={() => setSheetOpen(true)}
      />

      <div className="flex min-h-0 flex-1">
        <aside
          className={cn(
            "hidden shrink-0 border-r",
            sidebarOpen && "lg:block lg:w-64",
          )}
        >
          <LessonSidebar />
        </aside>

        <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <SheetContent side="left" className="w-72 gap-0 p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>レッスン一覧</SheetTitle>
            </SheetHeader>
            <LessonSidebar onNavigate={() => setSheetOpen(false)} />
          </SheetContent>
        </Sheet>

        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <nav
            className="flex shrink-0 items-center gap-1 border-b bg-background px-3 py-2 lg:hidden"
            aria-label="表示するペインの切り替え"
          >
            {PANES.map(({ key, label, icon: Icon }) => {
              // 疑似ターミナルのステップでは、中央のタブを「ターミナル」と表示する
              const isTerminal = key === "editor" && step.workspace === "terminal";
              const TabIcon = isTerminal ? SquareTerminal : Icon;
              return (
                <Button
                  key={key}
                  type="button"
                  variant={activePane === key ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={activePane === key}
                  onClick={() => setActivePane(key)}
                  className="flex-1"
                >
                  <TabIcon />
                  {isTerminal ? "ターミナル" : label}
                </Button>
              );
            })}
          </nav>

          <main className="min-h-0 flex-1 overflow-hidden p-3">
            <div
              className={cn(
                "grid h-full min-h-0 gap-3",
                layoutMode === "three"
                  ? "lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.3fr)_minmax(0,1.05fr)]"
                  : "lg:grid-cols-[minmax(300px,1fr)_minmax(0,1.5fr)]",
              )}
            >
              <GuidePanel
                key={step.id}
                className={paneClass("guide")}
                lessonTitle={`Lesson ${lessonIndex + 1}. ${lesson.title}`}
                step={step}
                stepIndex={cursor.stepIndex}
                stepCount={lesson.steps.length}
              />

              {/*
                ステップが変わったら key でマウントし直し、初期コード（＋保存済みの
                下書き）を読み込む。resetNonce は「学習状況をリセット」で増え、
                同じステップに留まっていてもエディタを貼り直すためのもの。
              */}
              <SandpackWorkspace
                key={`${storageKey}#${resetNonce}`}
                step={step}
                storageKey={storageKey}
              >
                {/* 2カラム時だけ、エディタとプレビューを右カラムに縦積みする */}
                <div
                  className={cn(
                    "contents",
                    layoutMode === "two" &&
                      "lg:grid lg:min-h-0 lg:grid-rows-[1.15fr_1fr] lg:gap-3",
                  )}
                >
                  {step.workspace === "terminal" ? (
                    <TerminalPanel className={paneClass("editor")} />
                  ) : (
                    <EditorPanel className={paneClass("editor")} />
                  )}
                  <PreviewPanel className={paneClass("preview")} />
                </div>
              </SandpackWorkspace>
            </div>
          </main>

          <ActionBar
            hasPrev={prev !== null}
            hasNext={next !== null}
            isCleared={isCleared}
            onPrev={() => prev && setCursor(prev)}
            onNext={goNext}
            onJudge={handleJudge}
            hint={
              step.workspace === "terminal"
                ? "ターミナルでコマンドを打つと、プレビューが自動で更新されます"
                : undefined
            }
          />
        </div>
      </div>

      <ClearDialog
        open={clearDialogOpen}
        onOpenChange={setClearDialogOpen}
        stepTitle={step.title}
        hasNext={next !== null}
        onNext={goNext}
      />

      <Toaster position="top-center" />
    </div>
  );
}
