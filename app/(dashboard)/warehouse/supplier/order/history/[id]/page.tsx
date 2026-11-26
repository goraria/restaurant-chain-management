import {RestaurantPage} from "@/features/navigation/page";
export default async function Page({params}:{params:Promise<Record<string,string|string[]>>}){return <RestaurantPage routePath="/warehouse/supplier/order/history/[id]" params={await params}/>;}

