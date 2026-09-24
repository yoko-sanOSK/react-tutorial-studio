import { GraduationCap } from "lucide-react";

/** LessonShell（クライアント専用）の読み込み中に出す、同じ骨格のプレースホルダ。 */
export function ShellSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b bg-background px-4">
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="size-4.5" />
        </span>
        <span className="text-sm font-semibold">React Tutorial Studio</span>
        <span className="ml-3 text-sm text-muted-foreground">
          学習環境を準備しています…
        </span>
      </header>

      <div className="flex min-h-0 flex-1">
        <div className="hidden w-64 shrink-0 border-r lg:block" />
        <main className="min-h-0 flex-1 p-3">
          <div className="grid h-full gap-3 lg:grid-cols-[minmax(260px,0.85fr)_minmax(0,1.3fr)_minmax(0,1.05fr)]">
            <div className="animate-pulse rounded-xl border bg-card" />
            <div className="hidden animate-pulse rounded-xl border bg-card lg:block" />
            <div className="hidden animate-pulse rounded-xl border bg-card lg:block" />
          </div>
        </main>
      </div>

      <div className="h-14 shrink-0 border-t bg-background" />
    </div>
  );
}
