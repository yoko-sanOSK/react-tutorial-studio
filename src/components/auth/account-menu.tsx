"use client";

import Image from "next/image";
import { LogOut } from "lucide-react";

import { signOutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import type { SessionUser } from "@/types/user";

export function AccountMenu({ user }: { user: SessionUser }) {
  return (
    <div className="flex items-center gap-1.5">
      {user.image ? (
        <Image
          src={user.image}
          alt=""
          width={28}
          height={28}
          className="size-7 rounded-full"
        />
      ) : (
        <span
          aria-hidden
          className="grid size-7 place-items-center rounded-full bg-muted text-xs font-medium"
        >
          {user.name.slice(0, 1)}
        </span>
      )}

      <span className="hidden max-w-32 truncate text-sm text-muted-foreground xl:inline">
        {user.name}
      </span>

      <form action={signOutAction}>
        <Button
          type="submit"
          variant="ghost"
          size="icon-sm"
          aria-label="ログアウト"
          title="ログアウト"
        >
          <LogOut />
        </Button>
      </form>
    </div>
  );
}
