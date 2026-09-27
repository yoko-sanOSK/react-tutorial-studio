import type { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      /** Google アカウントの一意な ID（進捗テーブルのキー） */
      id: string;
    } & DefaultSession["user"];
  }
}
