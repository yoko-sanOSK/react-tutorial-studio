"use client";

import { useSandpack } from "@codesandbox/sandpack-react";
import { useEffect, useRef } from "react";

import type { Step } from "@/types/lesson";

/** 入力が止まってから読み込み直すまでの待ち時間（再バンドルの遅延 400ms より長くする） */
const REFRESH_DELAY_MS = 900;

/**
 * Next.js 用ステップで、コードを編集したらプレビューを読み込み直す（描画はしない）。
 *
 * Sandpack は編集されたファイルだけを差し替える（ホットリロード）が、簡易 Next.js
 * ランタイムはルート表で各ページのモジュールを握っているため、差し替え後も古いページ関数を
 * 呼び続けてしまう。読み込み直せばルート表ごと作り直されるので、確実に最新のコードになる。
 * 表示中の URL はランタイムが sessionStorage に残しているので、読み込み直しても戻らない。
 */
export function NextPreviewRefresher({ step }: { step: Step }) {
  const { sandpack, dispatch } = useSandpack();

  // 学習者のファイルの中身だけを見る（隠しランタイムは変わらない）
  const snapshot = Object.keys(step.files)
    .map((path) => sandpack.files[path]?.code ?? "")
    .join("\u0000");

  const lastRefreshed = useRef(snapshot);

  useEffect(() => {
    if (snapshot === lastRefreshed.current) return;

    const timer = window.setTimeout(() => {
      lastRefreshed.current = snapshot;
      dispatch({ type: "refresh" });
    }, REFRESH_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [snapshot, dispatch]);

  return null;
}
