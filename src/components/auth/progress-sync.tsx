"use client";

import { useEffect, useRef } from "react";

import { useProgressStore, type ServerProgress } from "@/lib/progress-store";

/** サーバーから返ってきた値を、信用せずに検査してから使う。 */
function parseServerProgress(value: unknown): ServerProgress | null {
  if (typeof value !== "object" || value === null) return null;
  const progress = value as Record<string, unknown>;

  if (typeof progress.lessonId !== "string") return null;
  if (typeof progress.stepIndex !== "number") return null;
  if (!Array.isArray(progress.clearedStepKeys)) return null;

  return {
    lessonId: progress.lessonId,
    stepIndex: progress.stepIndex,
    clearedStepKeys: progress.clearedStepKeys.filter(
      (item): item is string => typeof item === "string",
    ),
  };
}

function putProgress(progress: ServerProgress) {
  return fetch("/api/progress", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(progress),
  }).catch(() => {
    // 保存に失敗しても学習は続けられるので、ここでは握りつぶす
  });
}

/**
 * 進捗（現在地とクリア状況）をサーバーと同期する（描画はしない）。
 *
 * - 起動時: サーバーの値で上書きする。サーバーに無ければ、この端末の値を初回登録する
 * - 以降:   変更をデバウンスして保存する
 *
 * 編集中のコードは同期しない（LocalStorage に置いたまま）。
 */
export function ProgressSync({ userId }: { userId: string }) {
  const hydrated = useRef(false);
  const cursor = useProgressStore((state) => state.cursor);
  const clearedStepKeys = useProgressStore((state) => state.clearedStepKeys);

  useEffect(() => {
    let cancelled = false;
    hydrated.current = false;

    // 別のアカウントでログインし直した場合、この端末に残っている進捗は捨てる
    useProgressStore.getState().ensureOwner(userId);

    const load = async () => {
      try {
        const response = await fetch("/api/progress");
        if (!response.ok || cancelled) return;

        const data: unknown = await response.json();
        const progress =
          typeof data === "object" && data !== null
            ? parseServerProgress((data as { progress?: unknown }).progress)
            : null;
        if (cancelled) return;

        if (progress) {
          useProgressStore.getState().applyServerProgress(progress);
          return;
        }

        // サーバーに記録がない＝このアカウントでの初回。今の進捗を登録しておく
        const state = useProgressStore.getState();
        await putProgress({
          lessonId: state.cursor.lessonId,
          stepIndex: state.cursor.stepIndex,
          clearedStepKeys: state.clearedStepKeys,
        });
      } catch {
        // オフラインなどで取得できなくても、ローカルの進捗で続行できる
      } finally {
        if (!cancelled) hydrated.current = true;
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  useEffect(() => {
    if (!hydrated.current) return;

    const timer = window.setTimeout(() => {
      void putProgress({
        lessonId: cursor.lessonId,
        stepIndex: cursor.stepIndex,
        clearedStepKeys,
      });
    }, 700);

    return () => window.clearTimeout(timer);
  }, [cursor, clearedStepKeys]);

  return null;
}
