import { ServiceHealth } from "@/components/service-health";
import { NotificationSettings } from "@/features/platform/notification-settings";

export const metadata = { title: "Notification settings" };

export default function Page() {
  return (
    <section className="flex min-w-0 flex-col gap-6">
      <h1 className="text-2xl font-semibold">Notification</h1>
      <NotificationSettings />
      <ServiceHealth service="notify" />
    </section>
  );
}
