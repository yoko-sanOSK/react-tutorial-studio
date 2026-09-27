"use client";

import {
  Columns2,
  Columns3,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";

import { AccountMenu } from "@/components/auth/account-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import type { LayoutMode } from "@/types/layout";
import type { SessionUser } from "@/types/user";
import { cn } from "@/lib/utils";

type AppHeaderProps = {
  user: SessionUser;
  lessonIndex: number;
  lessonTitle: string;
  stepTitle: string;
  layoutMode: LayoutMode;
  onLayoutModeChange: (mode: LayoutMode) => void;
  /** lg 以上のサイドバーの開閉状態 */
  sidebarOpen: boolean;
  /** lg 以上: サイドバーの開閉 */
  onToggleSidebar: () => void;
  /** lg 未満: レッスン一覧シートを開く */
  onOpenMobileSidebar: () => void;
};

const LAYOUT_OPTIONS = [
  { value: "three", label: "3カラム", icon: Columns3 },
  { value: "two", label: "2カラム", icon: Columns2 },
] as const satisfies ReadonlyArray<{
  value: LayoutMode;
  label: string;
  icon: typeof Columns2;
}>;

export function AppHeader({
  user,
  lessonIndex,
  lessonTitle,
  stepTitle,
  layoutMode,
  onLayoutModeChange,
  sidebarOpen,
  onToggleSidebar,
  onOpenMobileSidebar,
}: AppHeaderProps) {
  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b bg-background px-2 sm:gap-3 sm:px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onOpenMobileSidebar}
        aria-label="レッスン一覧を開く"
      >
        <PanelLeftOpen />
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        className="hidden lg:inline-flex"
        onClick={onToggleSidebar}
        aria-label={sidebarOpen ? "レッスン一覧を閉じる" : "レッスン一覧を開く"}
        aria-expanded={sidebarOpen}
      >
        {sidebarOpen ? <PanelLeftClose /> : <PanelLeftOpen />}
      </Button>

      <div className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
          <GraduationCap className="size-4.5" />
        </span>
        <span className="hidden text-sm font-semibold md:inline">
          React Tutorial Studio
        </span>
      </div>

      <Separator orientation="vertical" className="hidden h-6 md:block" />

      <div className="flex min-w-0 items-center gap-2">
        <Badge variant="secondary" className="shrink-0">
          Lesson {lessonIndex + 1}
        </Badge>
        <p className="truncate text-sm text-muted-foreground">
          {lessonTitle} — {stepTitle}
        </p>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <div
          className="hidden items-center gap-0.5 rounded-lg border bg-muted/50 p-0.5 lg:flex"
          role="group"
          aria-label="画面分割の切り替え"
        >
          {LAYOUT_OPTIONS.map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={layoutMode === value}
              onClick={() => onLayoutModeChange(value)}
              className={cn(
                "text-muted-foreground",
                layoutMode === value &&
                  "bg-background text-foreground shadow-sm hover:bg-background",
              )}
            >
              <Icon />
              {label}
            </Button>
          ))}
        </div>

        <Separator orientation="vertical" className="hidden h-6 lg:block" />

        <AccountMenu user={user} />
      </div>
    </header>
  );
}
