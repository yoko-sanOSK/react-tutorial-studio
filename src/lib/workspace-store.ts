"use client";

import { create } from "zustand";

import type { StepResult } from "@/types/lesson";

/**
 * 「いま開いているステップ」だけの一時的な状態。
 * 保存しない（リロードで消えてよい）ので progress-store とは分けている。
 *
 * エディタは SandpackProvider の内側、「判定する」ボタンは外側にあるため、
 * 現在のコードをここに橋渡しして両方から触れるようにしている。
 */
type WorkspaceState = {
  /** 現在のステップで編集中のコード（ファイルパス -> コード） */
  codes: Record<string, string>;
  /** 直近の判定結果。コードを編集すると null に戻る */
  result: StepResult | null;

  setCodes: (codes: Record<string, string>) => void;
  setResult: (result: StepResult | null) => void;
};

export const useWorkspaceStore = create<WorkspaceState>()((set) => ({
  codes: {},
  result: null,
  setCodes: (codes) => set({ codes }),
  setResult: (result) => set({ result }),
}));
