"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Spinner } from "@gorth-com/primitive/default/spinner";
import { Button } from "@gorth-com/primitive/custom/button";
import { UtensilsCrossed } from "@gorth-com/primitive/cores/lucide";
import { useAuth } from "@/hooks/use-auth";
export function RestaurantSessionLayout({ children }: { children: ReactNode }) {
  const auth = useAuth(),
    path = usePathname();
  if (auth.loading)
    return (
      <main className="grid min-h-svh place-items-center">
        <Spinner className="size-9" />
      </main>
    );
  if (!auth.authenticated)
    return (
      <main className="grid min-h-svh place-items-center">
        <div className="space-y-4 text-center">
          <UtensilsCrossed className="mx-auto size-14" />
          <h1 className="text-2xl font-semibold">Đăng nhập Restaurant</h1>
          <Button
            disabled={auth.signingIn}
            aria-busy={auth.signingIn}
            onClick={() => void auth.login(path)}
          >
            Tiếp tục với Gorth
          </Button>
          {auth.error && <p role="alert">{auth.error.message}</p>}
        </div>
      </main>
    );
  return children;
}
