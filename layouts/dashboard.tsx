"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { AppSidebar } from "@gorth-com/primitive/dashboard/app-sidebar";
import {
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "@gorth-com/primitive/custom/sidebar";
import { Header } from "@gorth-com/primitive/layouts/header";
import { Footer } from "@gorth-com/primitive/layouts/footer";
import { NavUser } from "@gorth-com/primitive/dashboard/nav-user";
import { Button } from "@gorth-com/primitive/custom/button";
import { useAuth } from "@/hooks/use-auth";
import { dashboardSidebar, restaurantDashboardSecondary, sectionNavigation } from "@/utils/constant";
import { RestaurantCopyright } from "@/layouts/copyright";
import { usePlatformServices } from "@/queries/platform-service";
import { platformServiceAdminPath } from "@/utils/platform-service";

export function RestaurantDashboardLayout({
  children,
  section,
  defaultOpen = true,
}: {
  children: ReactNode;
  section: keyof typeof sectionNavigation;
  defaultOpen?: boolean;
}) {
  const auth = useAuth();
  const pathname = usePathname();
  const services = usePlatformServices(section === "admin");
  const adminNavigation = sectionNavigation.admin.map((item) => ({
    ...item,
    items: [
      ...item.items,
      ...(services.data ?? []).filter(({ enabled }) => enabled)
        .map(({ name, endpoint }) => ({ title: name, url: platformServiceAdminPath(endpoint) })),
    ],
  }));
  const user = {
    name: auth.account?.name ?? "",
    email: auth.account?.email ?? "",
    avatar: auth.account?.image ?? "",
  };
  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar
        auth={auth}
        data={{
          ...dashboardSidebar,
          user,
          navMain: section === "settings"
            ? sectionNavigation.settings.map((item) => ({ ...item, isActive: item.url === pathname }))
            : section === "admin" ? adminNavigation : sectionNavigation[section],
          navSecondary: section === "settings" ? dashboardSidebar.navSecondary : restaurantDashboardSecondary,
        }}
      />
      <SidebarInset className="min-w-0">
        <Header
          mode="dashboard"
          nav={{ main: dashboardSidebar.navDropdown, secondary: dashboardSidebar.navSignal }}
          auth={auth}
          user={user}
          left={<SidebarTrigger />}
          right={
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                nativeButton={false}
                render={<Link href="/menu" />}
              >
                Xem thực đơn
              </Button>
              <NavUser user={user} auth={auth} type="navbar" side="bottom" align="end" size="icon" nav={{ main: dashboardSidebar.navDropdown, secondary: dashboardSidebar.navSignal }} />
            </div>
          }
        />
        <main className="container mx-auto flex min-w-0 flex-1 flex-col gap-6 p-6">
          {children}
        </main>
        <Footer mode="dashboard" nav={{ main: [], secondary: [] }} bottom={<RestaurantCopyright />} />
      </SidebarInset>
    </SidebarProvider>
  );
}
