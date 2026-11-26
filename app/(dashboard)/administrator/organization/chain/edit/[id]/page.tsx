import {RestaurantPage} from "@/features/navigation/page";
export default async function Page({params}:{params:Promise<Record<string,string|string[]>>}){return <RestaurantPage routePath="/administrator/organization/chain/edit/[id]" params={await params}/>;}

