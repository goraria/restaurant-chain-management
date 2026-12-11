import { ServiceHealth } from "@/components/service-health";
import Link from "next/link";
import { Button } from "@gorth-com/primitive/custom/button";

export const metadata = { title: "Payment settings" };

export default function Page() {
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Payment</h1>
        <Button variant="outline" nativeButton={false} render={<Link href="/payment" />}>
          View payments
        </Button>
      </div>
      <ServiceHealth service="payment" />
    </section>
  );
}
