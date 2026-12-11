"use client";

import type { ReactNode } from "react";
import { AppSidebar } from "@gorth-com/primitive/dashboard/app-sidebar";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@gorth-com/primitive/custom/sidebar";
import { Header } from "@gorth-com/primitive/layouts/header";
import { useAuth } from "@/hooks/use-auth";
import { roleSidebars } from "@/utils/constant";

export function RoleDashboardShell({
  children,
  role,
  defaultOpen,
}: {
  children: ReactNode;
  role: "user" | "vice";
  defaultOpen: boolean;
}) {
  const auth = useAuth();
  const sidebar = roleSidebars[role];
  const { navMain } = sidebar;
  const user = {
    name: auth.account?.name ?? "",
    email: auth.account?.email ?? "",
    avatar: auth.account?.image ?? "",
  };

  return (
    <SidebarProvider defaultOpen={defaultOpen}>
      <AppSidebar data={{ ...sidebar, user, navMain }} auth={auth} />
      <SidebarInset className="min-w-0">
        <Header
          mode="dashboard"
          auth={auth}
          user={user}
          nav={{ main: sidebar.navDropdown, secondary: sidebar.navSignal }}
          left={<SidebarTrigger aria-label="Toggle sidebar" />}
        />
        <main className="container mx-auto flex w-full min-w-0 flex-1 flex-col gap-6 p-6">
          {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
