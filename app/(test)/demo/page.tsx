import { ServiceHealth } from "@/components/service-health";
import { RestaurantPage } from "@/features/navigation/page";

export default async function Page({ params }: { params: Promise<Record<string, string | string[]>> }) {
  return (
    <div className="grid gap-6 p-4 md:p-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <div className="min-w-0">
        <RestaurantPage routePath="/demo" params={await params} />
      </div>
      <ServiceHealth />
    </div>
  );
}

