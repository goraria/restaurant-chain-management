import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { RestaurantDashboardLayout } from "@/layouts/dashboard";
import { RestaurantSessionLayout } from "@/layouts/protected";

export default async function Layout({ children }: { children: ReactNode }) {
  const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false";
  return (
    <RestaurantSessionLayout>
      <RestaurantDashboardLayout section="settings" defaultOpen={defaultOpen}>
        {children}
      </RestaurantDashboardLayout>
    </RestaurantSessionLayout>
  );
}
