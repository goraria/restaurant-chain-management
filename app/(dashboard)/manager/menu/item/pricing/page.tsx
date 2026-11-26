import {RestaurantPage} from "@/features/navigation/page";
export default async function Page({params}:{params:Promise<Record<string,string|string[]>>}){return <RestaurantPage routePath="/manager/menu/item/pricing" params={await params}/>;}

