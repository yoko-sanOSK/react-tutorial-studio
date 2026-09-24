import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PanelProps = {
  title: string;
  icon: LucideIcon;
  /** ヘッダー右側に置くアクション（ボタンやバッジ）。 */
  actions?: ReactNode;
  className?: string;
  /** スクロール領域（本文）への追加クラス。 */
  bodyClassName?: string;
  children: ReactNode;
};

/**
 * ガイド / エディタ / プレビューで共通して使うパネルの枠。
 * 親から高さを与えられる前提で、本文だけがスクロールする。
 */
export function Panel({
  title,
  icon: Icon,
  actions,
  className,
  bodyClassName,
  children,
}: PanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border bg-card shadow-sm",
        className,
      )}
    >
      <header className="flex h-11 shrink-0 items-center gap-2 border-b bg-muted/50 px-3">
        <Icon className="size-4 shrink-0 text-muted-foreground" />
        <h2 className="truncate text-sm font-medium">{title}</h2>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {actions}
        </div>
      </header>
      <div className={cn("min-h-0 flex-1 overflow-auto", bodyClassName)}>
        {children}
      </div>
    </section>
  );
}
