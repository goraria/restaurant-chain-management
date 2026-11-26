import type { ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { appGlobal } from "@/utils/constant";
export function RestaurantAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <Link href="/" aria-label={appGlobal.name}>
        <Image
          src="/logo/restaurant.svg"
          alt={appGlobal.name}
          width={36}
          height={36}
          className="size-9"
        />
      </Link>
      <div className="w-full max-w-lg space-y-6">{children}</div>
    </div>
  );
}
