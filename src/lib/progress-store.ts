"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import {
  INITIAL_PROGRESS,
  sanitizeProgress,
  type PersistedProgress,
  type StepDraft,
} from "@/lib/progress-sanitize";
import type { LayoutMode } from "@/types/layout";
import type { LessonCursor } from "@/types/lesson";

export type { StepDraft };

type PersistedState = PersistedProgress;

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

const INITIAL: PersistedState = INITIAL_PROGRESS;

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
      // キー名は変えないこと（変えると全員の進捗が消える）
      name: "react-tutorial-studio/progress",
      // 2: 読み込み時にカリキュラムに合わせて整えるようにした（データの形は 1 と同じ）
      version: 2,
      // 古い版の保存データを受け入れる。形の違いは下の merge で吸収する
      migrate: (persisted) => persisted as PersistedState,
      // 読み込むたびに、改名・削除されたステップや範囲外のカーソルを今のカリキュラムに合わせる
      merge: (persisted, current) => ({ ...current, ...sanitizeProgress(persisted) }),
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
