import type { ReactNode } from "react";
import { RestaurantDashboardLayout } from "@/layouts/dashboard";
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <RestaurantDashboardLayout section="administrator">
      {children}
    </RestaurantDashboardLayout>
  );
}
