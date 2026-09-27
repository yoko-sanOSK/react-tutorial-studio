import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { LessonPage } from "@/components/layout/lesson-page";

export default async function Home() {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <LessonPage
      user={{
        id: session.user.id,
        name: session.user.name ?? "ユーザー",
        image: session.user.image ?? null,
      }}
    />
  );
}
