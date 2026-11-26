import type { ReactNode } from "react";
export function RestaurantMiscLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-svh place-items-center p-6">
      <div className="w-full max-w-2xl">{children}</div>
    </main>
  );
}
