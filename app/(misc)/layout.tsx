import type { ReactNode } from "react";
import { RestaurantMiscLayout } from "@/layouts/misc";
export default function Layout({ children }: { children: ReactNode }) {
  return <RestaurantMiscLayout>{children}</RestaurantMiscLayout>;
}
