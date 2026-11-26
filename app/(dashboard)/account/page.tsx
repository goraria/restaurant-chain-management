import { readSession } from "@/lib/auth/dal";
import { redirect } from "next/navigation";
import { RestaurantPage } from "@/features/navigation/page";
export default async function Account() {
  const session = await readSession();
  if (!session) redirect("/");
  return <RestaurantPage routePath="/customer" />;
}
