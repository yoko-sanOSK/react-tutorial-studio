import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

/**
 * Google ログインの設定。
 *
 * セッションは JWT 方式（サーバー側のセッションテーブルを持たない）。
 * 学習の進捗はセッションではなく、ユーザーIDをキーにした別テーブルで管理する。
 *
 * 必要な環境変数（.env.example を参照）:
 * - AUTH_GOOGLE_ID / AUTH_GOOGLE_SECRET … Google Cloud Console で発行する
 * - AUTH_SECRET                          … セッションの署名鍵
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  callbacks: {
    /** Google 側の一意な ID（sub）をトークンに残す。進捗テーブルのキーに使う。 */
    jwt({ token, profile }) {
      if (profile?.sub) token.sub = profile.sub;
      return token;
    },
    session({ session, token }) {
      if (token.sub) session.user.id = token.sub;
      return session;
    },
  },
});
