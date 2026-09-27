"use client";

import dynamic from "next/dynamic";

import { ShellSkeleton } from "@/components/layout/shell-skeleton";
import type { SessionUser } from "@/types/user";

/**
 * Sandpack は CodeMirror や iframe などブラウザ前提の実装を含むため、
 * シェルごとクライアント専用にして SSR を回避する。
 * （`ssr: false` はクライアントコンポーネントからのみ指定できる）
 */
const LessonShell = dynamic(
  () => import("@/components/layout/lesson-shell").then((m) => m.LessonShell),
  { ssr: false, loading: () => <ShellSkeleton /> },
);

export function LessonPage({ user }: { user: SessionUser }) {
  return <LessonShell user={user} />;
}
