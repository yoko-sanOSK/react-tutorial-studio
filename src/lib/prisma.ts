import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "@/generated/prisma/client";

/**
 * Prisma Client のシングルトン。
 *
 * 開発時は HMR のたびにモジュールが読み直されるため、グローバルに保持しないと
 * 接続が増え続ける。Prisma 7 はドライバアダプタ必須なので SQLite 用を渡している。
 *
 * Postgres などに移すときは、このアダプタと prisma/schema.prisma の
 * `datasource db { provider }` を差し替えるだけでよい。
 */
const createPrismaClient = () =>
  new PrismaClient({
    adapter: new PrismaBetterSqlite3({
      url: process.env.DATABASE_URL ?? "file:./dev.db",
    }),
  });

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createPrismaClient>;
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
