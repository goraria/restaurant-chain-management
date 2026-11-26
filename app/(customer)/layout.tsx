import type { ReactNode } from "react";
import { RestaurantPublicLayout } from "@/layouts/public";
export default function Layout({ children }: { children: ReactNode }) {
  return <RestaurantPublicLayout>{children}</RestaurantPublicLayout>;
}
