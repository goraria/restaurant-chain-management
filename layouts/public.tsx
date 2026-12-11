"use client";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Header } from "@gorth-com/primitive/layouts/header";
import { Footer } from "@gorth-com/primitive/layouts/footer";
import { authNavigation, tertiary } from "@/utils/settings-navigation";
import { NavUser } from "@gorth-com/primitive/dashboard/nav-user";
import { Button } from "@gorth-com/primitive/custom/button";
import { SidebarProvider } from "@gorth-com/primitive/custom/sidebar";
import {
  UtensilsCrossed,
  Store,
  CalendarDays,
  BookOpen,
  ShoppingBasket,
} from "@gorth-com/primitive/cores/lucide";
import { useAuth } from "@/hooks/use-auth";
import { appGlobal, footerNavigation } from "@/utils/constant";
import { RestaurantCopyright } from "@/layouts/copyright";
export function RestaurantPublicLayout({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const user = {
    name: auth.account?.name ?? "Khách",
    email: auth.account?.email ?? "",
    avatar: auth.account?.image ?? "",
  };
  const accountNav = { main: tertiary, secondary: authNavigation };
  return (
    <div className="flex min-h-svh flex-col">
      <Header
        mode="navbar"
        nav={{
          ...accountNav,
          navigation: [
            { title: "Thực đơn", url: "/menu", icon: UtensilsCrossed },
            { title: "Nhà hàng", url: "/restaurant", icon: Store },
            { title: "Đặt bàn", url: "/booking", icon: CalendarDays },
            { title: "Bài viết", url: "/blog", icon: BookOpen },
          ],
        }}
        auth={auth}
        user={user}
        bottom={
          <Link href="/" className="flex items-center gap-2">
            <Image
              src="/logo/restaurant.svg"
              alt=""
              width={36}
              height={36}
              className="size-9"
            />
            <span className="font-bold">{appGlobal.name}</span>
          </Link>
        }
        right={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/cart" />}
            >
              <ShoppingBasket />
              Giỏ hàng
            </Button>
            <SidebarProvider className="contents">
              <NavUser
                user={user}
                auth={auth}
                type="navbar"
                side="bottom"
                align="end"
                size="icon"
                nav={accountNav}
              />
            </SidebarProvider>
          </div>
        }
      />
      <main className="container mx-auto w-full min-w-0 flex-1 p-6">
        {children}
      </main>
      <Footer
        nav={{ main: footerNavigation, secondary: [] }}
        top={
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo/restaurant.svg" alt="" width={96} height={96} className="size-24 shrink-0 object-contain" />
            <span className="text-2xl font-bold tracking-tight">{appGlobal.name}</span>
          </Link>
        }
        bottom={<RestaurantCopyright />}
      />
    </div>
  );
}
