"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { FIRST_CURSOR } from "@/lib/lessons";
import type { LayoutMode } from "@/types/layout";
import type { LessonCursor } from "@/types/lesson";

/** ステップごとの「ファイルパス -> 編集後のコード」。初期コードと違うものだけ持つ。 */
export type StepDraft = Record<string, string>;

type PersistedState = {
  cursor: LessonCursor;
  layoutMode: LayoutMode;
  sidebarOpen: boolean;
  /** クリア済みステップの保存キー（`lessonId/stepId`） */
  clearedStepKeys: string[];
  drafts: Record<string, StepDraft>;
};

type ProgressState = PersistedState & {
  /** 「学習状況をリセット」したときに増える。Sandpack を貼り直すための印。 */
  resetNonce: number;

  setCursor: (cursor: LessonCursor) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  toggleSidebar: () => void;
  saveDraft: (key: string, draft: StepDraft) => void;
  clearDraft: (key: string) => void;
  markCleared: (key: string) => void;
  resetProgress: () => void;
};

const INITIAL: PersistedState = {
  cursor: FIRST_CURSOR,
  layoutMode: "three",
  sidebarOpen: true,
  clearedStepKeys: [],
  drafts: {},
};

const sameDraft = (a: StepDraft, b: StepDraft) => {
  const keys = Object.keys(a);
  return (
    keys.length === Object.keys(b).length &&
    keys.every((key) => a[key] === b[key])
  );
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      ...INITIAL,
      resetNonce: 0,

      setCursor: (cursor) => set({ cursor }),
      setLayoutMode: (layoutMode) => set({ layoutMode }),
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      saveDraft: (key, draft) =>
        set((state) => {
          const prev = state.drafts[key];
          if (prev && sameDraft(prev, draft)) return state;
          return { drafts: { ...state.drafts, [key]: draft } };
        }),

      clearDraft: (key) =>
        set((state) => {
          if (!(key in state.drafts)) return state;
          const drafts = { ...state.drafts };
          delete drafts[key];
          return { drafts };
        }),

      markCleared: (key) =>
        set((state) =>
          state.clearedStepKeys.includes(key)
            ? state
            : { clearedStepKeys: [...state.clearedStepKeys, key] },
        ),

      resetProgress: () =>
        set((state) => ({ ...INITIAL, resetNonce: state.resetNonce + 1 })),
    }),
    {
      name: "react-tutorial-studio/progress",
      version: 1,
      // SSR 時には localStorage が無いので、参照は遅延させる
      storage: createJSONStorage(() =>
        typeof window === "undefined" ? undefined! : window.localStorage,
      ),
      // resetNonce は保存しない（セッション内だけの再マウント用フラグ）
      partialize: ({
        cursor,
        layoutMode,
        sidebarOpen,
        clearedStepKeys,
        drafts,
      }): PersistedState => ({
        cursor,
        layoutMode,
        sidebarOpen,
        clearedStepKeys,
        drafts,
      }),
    },
  ),
);
