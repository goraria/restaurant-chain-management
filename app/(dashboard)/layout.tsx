import type { ReactNode } from "react";
import { RestaurantSessionLayout } from "@/layouts/protected";
export default function Layout({ children }: { children: ReactNode }) {
  return <RestaurantSessionLayout>{children}</RestaurantSessionLayout>;
}
