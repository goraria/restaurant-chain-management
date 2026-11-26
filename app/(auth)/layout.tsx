import type { ReactNode } from "react";
import { RestaurantAuthLayout } from "@/layouts/auth";
export default function Layout({ children }: { children: ReactNode }) {
  return <RestaurantAuthLayout>{children}</RestaurantAuthLayout>;
}
