import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

/** 保存するキーの上限。壊れたクライアントから巨大なデータを入れられないようにする。 */
const MAX_CLEARED_KEYS = 500;
const MAX_KEY_LENGTH = 200;

type ProgressPayload = {
  lessonId: string;
  stepIndex: number;
  clearedStepKeys: string[];
};

function parseClearedStepKeys(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is string => typeof item === "string");
  } catch {
    return [];
  }
}

function parsePayload(value: unknown): ProgressPayload | null {
  if (typeof value !== "object" || value === null) return null;
  const body = value as Record<string, unknown>;

  const { lessonId, stepIndex, clearedStepKeys } = body;
  if (typeof lessonId !== "string" || lessonId.length === 0) return null;
  if (typeof stepIndex !== "number" || !Number.isInteger(stepIndex)) return null;
  if (stepIndex < 0 || stepIndex > 1000) return null;
  if (!Array.isArray(clearedStepKeys)) return null;

  const keys = clearedStepKeys.filter(
    (item): item is string =>
      typeof item === "string" && item.length <= MAX_KEY_LENGTH,
  );
  if (keys.length > MAX_CLEARED_KEYS) return null;

  return { lessonId, stepIndex, clearedStepKeys: keys };
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const row = await prisma.userProgress.findUnique({
    where: { userId: session.user.id },
  });

  return NextResponse.json({
    progress: row
      ? {
          lessonId: row.lessonId,
          stepIndex: row.stepIndex,
          clearedStepKeys: parseClearedStepKeys(row.clearedStepKeys),
        }
      : null,
  });
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }

  const payload = parsePayload(raw);
  if (!payload) {
    return NextResponse.json({ error: "invalid payload" }, { status: 400 });
  }

  const data = {
    lessonId: payload.lessonId,
    stepIndex: payload.stepIndex,
    clearedStepKeys: JSON.stringify(payload.clearedStepKeys),
  };

  await prisma.userProgress.upsert({
    where: { userId: session.user.id },
    create: { userId: session.user.id, ...data },
    update: data,
  });

  return NextResponse.json({ ok: true });
}
