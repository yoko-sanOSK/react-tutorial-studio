import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";

import { signInWithGoogle } from "@/app/actions/auth";
import { auth } from "@/auth";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user) redirect("/");

  return (
    <main className="grid h-full place-items-center p-6">
      <div className="w-full max-w-sm space-y-6 rounded-xl border bg-card p-8 shadow-sm">
        <div className="space-y-3 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="size-6" />
          </span>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold">React Tutorial Studio</h1>
            <p className="text-sm text-muted-foreground">
              Google アカウントでログインすると、学習の進捗が保存されます。
            </p>
          </div>
        </div>

        <form action={signInWithGoogle}>
          <GoogleSignInButton />
        </form>

        <p className="text-center text-xs text-muted-foreground">
          取得するのは名前・メールアドレス・プロフィール画像だけです。
        </p>
      </div>
    </main>
  );
}
