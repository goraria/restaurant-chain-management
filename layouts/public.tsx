"use client";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { Header } from "@gorth-com/primitive/layouts/header";
import { Button } from "@gorth-com/primitive/custom/button";
import {
  UtensilsCrossed,
  Store,
  CalendarDays,
  BookOpen,
  ShoppingBasket,
} from "@gorth-com/primitive/cores/lucide";
import { useAuth } from "@/hooks/use-auth";
import { appGlobal } from "@/utils/constant";
import { RestaurantCopyright } from "@/layouts/copyright";
export function RestaurantPublicLayout({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const user = {
    name: auth.account?.name ?? "Khách",
    email: auth.account?.email ?? "",
    avatar: auth.account?.image ?? "",
  };
  return (
    <div className="flex min-h-svh flex-col">
      <Header
        mode="navbar"
        nav={{
          main: [
            { title: "Thực đơn", url: "/menu", icon: UtensilsCrossed },
            { title: "Nhà hàng", url: "/restaurant", icon: Store },
            { title: "Đặt bàn", url: "/booking", icon: CalendarDays },
            { title: "Bài viết", url: "/blog", icon: BookOpen },
          ],
          secondary: auth.authenticated
            ? [
                {
                  title: "Quản lý tổ chức",
                  url: "/administrator/organization",
                  icon: Store,
                },
              ]
            : [],
        }}
        auth={auth}
        user={user}
        left={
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
          <Button
            variant="outline"
            nativeButton={false}
            render={<Link href="/cart" />}
          >
            <ShoppingBasket />
            Giỏ hàng
          </Button>
        }
      />
      <main className="container mx-auto w-full flex-1 space-y-8 p-4 py-8 sm:p-6">
        {children}
      </main>
      <RestaurantCopyright />
    </div>
  );
}
