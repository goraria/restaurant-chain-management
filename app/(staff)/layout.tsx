import type { ReactNode } from "react";
import { RestaurantSessionLayout } from "@/layouts/protected";
import { RestaurantDashboardLayout } from "@/layouts/dashboard";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RestaurantSessionLayout>
      <RestaurantDashboardLayout section="employee">
        {children}
      </RestaurantDashboardLayout>
    </RestaurantSessionLayout>
  );
}
