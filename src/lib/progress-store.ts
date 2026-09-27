"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { FIRST_CURSOR, normalizeCursor } from "@/lib/lessons";
import type { LayoutMode } from "@/types/layout";
import type { LessonCursor } from "@/types/lesson";

/** ステップごとの「ファイルパス -> 編集後のコード」。初期コードと違うものだけ持つ。 */
export type StepDraft = Record<string, string>;

/** サーバーに保存する分の進捗（編集中コードは含めない）。 */
export type ServerProgress = {
  lessonId: string;
  stepIndex: number;
  clearedStepKeys: string[];
};

type PersistedState = {
  /**
   * この端末に保存されている進捗が、どのアカウントのものか。
   * 別のアカウントでログインし直したときに、前の人の進捗を
   * そのまま引き継いで（サーバーに送って）しまうのを防ぐ。
   */
  ownerId: string | null;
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
  /** ログイン中のアカウントに合わせる。別人のデータだったら捨てる */
  ensureOwner: (userId: string) => void;
  /** サーバーから取得した進捗で上書きする */
  applyServerProgress: (progress: ServerProgress) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  toggleSidebar: () => void;
  saveDraft: (key: string, draft: StepDraft) => void;
  clearDraft: (key: string) => void;
  markCleared: (key: string) => void;
  resetProgress: () => void;
};

const INITIAL: PersistedState = {
  ownerId: null,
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

      ensureOwner: (userId) =>
        set((state) =>
          state.ownerId === userId
            ? state
            : { ...INITIAL, ownerId: userId, resetNonce: state.resetNonce + 1 },
        ),

      applyServerProgress: ({ lessonId, stepIndex, clearedStepKeys }) =>
        set((state) => ({
          cursor: normalizeCursor({ lessonId, stepIndex }),
          clearedStepKeys,
          resetNonce: state.resetNonce + 1,
        })),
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
        set((state) => ({
          ...INITIAL,
          ownerId: state.ownerId,
          resetNonce: state.resetNonce + 1,
        })),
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
        ownerId,
        cursor,
        layoutMode,
        sidebarOpen,
        clearedStepKeys,
        drafts,
      }): PersistedState => ({
        ownerId,
        cursor,
        layoutMode,
        sidebarOpen,
        clearedStepKeys,
        drafts,
      }),
    },
  ),
);
