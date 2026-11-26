import { ProgressProvider } from "@/hooks/use-progress";
import type { ReactNode } from "react";
import { AuthProvider } from "@/providers/auth";
import { ApplicationLayout } from "@gorth-com/primitive/layouts/application";
import "@/styles/globals.css";
import { RestaurantProvider } from "@/providers/restaurant";
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <ApplicationLayout>
      <ProgressProvider pendingLabel="Opening Gorth SSO…">
        <AuthProvider>
          <RestaurantProvider>{children}</RestaurantProvider>
        </AuthProvider>
      </ProgressProvider>
    </ApplicationLayout>
  );
}
