export interface RestaurantPageSpec {path:string;source:string;feature:string;entity?:string;mode?:"list"|"create"|"edit"|"show"}
export const restaurantPages:RestaurantPageSpec[]=[
  {
    "source": "legacy/client/app/(auth)/change-password/page.tsx",
    "path": "/change-password",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/code-error/page.tsx",
    "path": "/code-error",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/forgot-password/page.tsx",
    "path": "/forgot-password",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/reset-password/page.tsx",
    "path": "/reset-password",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/sign-in/page.tsx",
    "path": "/sign-in",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/sign-up/page.tsx",
    "path": "/sign-up",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/sign-up/success/page.tsx",
    "path": "/sign-up/success",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(auth)/verify-email/page.tsx",
    "path": "/verify-email",
    "feature": "auth"
  },
  {
    "source": "legacy/client/app/(customer)/blog/page.tsx",
    "path": "/blog",
    "feature": "content"
  },
  {
    "source": "legacy/client/app/(customer)/booking/page.tsx",
    "path": "/booking",
    "feature": "booking"
  },
  {
    "source": "legacy/client/app/(customer)/cart/page.tsx",
    "path": "/cart",
    "feature": "cart"
  },
  {
    "source": "legacy/client/app/(customer)/custom/page.tsx",
    "path": "/custom",
    "feature": "menu"
  },
  {
    "source": "legacy/client/app/(customer)/favorite/page.tsx",
    "path": "/favorite",
    "feature": "favorite"
  },
  {
    "source": "legacy/client/app/(customer)/gallery/page.tsx",
    "path": "/gallery",
    "feature": "gallery"
  },
  {
    "source": "legacy/client/app/(customer)/menu/item/[id]/page.tsx",
    "path": "/menu/item/[id]",
    "feature": "product"
  },
  {
    "source": "legacy/client/app/(customer)/menu/page.tsx",
    "path": "/menu",
    "feature": "menu"
  },
  {
    "source": "legacy/client/app/(customer)/read/page.tsx",
    "path": "/read",
    "feature": "content"
  },
  {
    "source": "legacy/client/app/(customer)/restaurant/[id]/page.tsx",
    "path": "/restaurant/[id]",
    "feature": "store"
  },
  {
    "source": "legacy/client/app/(customer)/restaurant/page.tsx",
    "path": "/restaurant",
    "feature": "store-list"
  },
  {
    "source": "legacy/client/app/(customer)/review/page.tsx",
    "path": "/review",
    "feature": "review"
  },
  {
    "source": "legacy/client/app/(customer)/visitor/order/page.tsx",
    "path": "/visitor/order",
    "feature": "order-list"
  },
  {
    "source": "legacy/client/app/(customer)/visitor/page.tsx",
    "path": "/visitor",
    "feature": "menu"
  },
  {
    "source": "legacy/client/app/(customer)/visitor/reservation/page.tsx",
    "path": "/visitor/reservation",
    "feature": "booking"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/[id]/page.tsx",
    "path": "/administrator/organization/[id]",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/chain/create/page.tsx",
    "path": "/administrator/organization/chain/create",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/chain/edit/[id]/page.tsx",
    "path": "/administrator/organization/chain/edit/[id]",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/chain/page.tsx",
    "path": "/administrator/organization/chain",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/create/page.tsx",
    "path": "/administrator/organization/create",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/edit/[id]/page.tsx",
    "path": "/administrator/organization/edit/[id]",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/membership/create/page.tsx",
    "path": "/administrator/organization/membership/create",
    "feature": "workspace",
    "entity": "member",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/membership/edit/[id]/page.tsx",
    "path": "/administrator/organization/membership/edit/[id]",
    "feature": "workspace",
    "entity": "member",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/membership/page.tsx",
    "path": "/administrator/organization/membership",
    "feature": "workspace",
    "entity": "member",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/organization/page.tsx",
    "path": "/administrator/organization",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/page.tsx",
    "path": "/administrator",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/restaurant/create/page.tsx",
    "path": "/administrator/restaurant/create",
    "feature": "workspace",
    "entity": "store",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/restaurant/edit/[id]/page.tsx",
    "path": "/administrator/restaurant/edit/[id]",
    "feature": "workspace",
    "entity": "store",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/restaurant/page.tsx",
    "path": "/administrator/restaurant",
    "feature": "workspace",
    "entity": "store",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/administrator/user/page.tsx",
    "path": "/administrator/user",
    "feature": "workspace",
    "entity": "member",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/customer/order/[id]/page.tsx",
    "path": "/customer/order/[id]",
    "feature": "order"
  },
  {
    "source": "legacy/client/app/(dashboard)/customer/order/page.tsx",
    "path": "/customer/order",
    "feature": "order-list"
  },
  {
    "source": "legacy/client/app/(dashboard)/customer/page.tsx",
    "path": "/customer",
    "feature": "account"
  },
  {
    "source": "legacy/client/app/(dashboard)/customer/reservation/history/page.tsx",
    "path": "/customer/reservation/history",
    "feature": "my-booking"
  },
  {
    "source": "legacy/client/app/(dashboard)/customer/reservation/page.tsx",
    "path": "/customer/reservation",
    "feature": "my-booking"
  },
  {
    "source": "legacy/client/app/(dashboard)/dashboard/page.tsx",
    "path": "/dashboard",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/analytics/page.tsx",
    "path": "/manager/analytics",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/analytics/reports/page.tsx",
    "path": "/manager/analytics/reports",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/analytics/revenue/page.tsx",
    "path": "/manager/analytics/revenue",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/analytics/trends/page.tsx",
    "path": "/manager/analytics/trends",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/loyalty/page.tsx",
    "path": "/manager/customer/loyalty",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/order/page.tsx",
    "path": "/manager/customer/order",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/page.tsx",
    "path": "/manager/customer",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/profile/[id]/page.tsx",
    "path": "/manager/customer/profile/[id]",
    "feature": "workspace",
    "entity": "customer",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/profile/page.tsx",
    "path": "/manager/customer/profile",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/customer/reservation/page.tsx",
    "path": "/manager/customer/reservation",
    "feature": "workspace",
    "entity": "reservation",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/delivery/page.tsx",
    "path": "/manager/delivery",
    "feature": "workspace",
    "entity": "fulfillment",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/balance/page.tsx",
    "path": "/manager/inventory/balance",
    "feature": "workspace",
    "entity": "inventory",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/ingredient/create/page.tsx",
    "path": "/manager/inventory/ingredient/create",
    "feature": "workspace",
    "entity": "variant",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/ingredient/page.tsx",
    "path": "/manager/inventory/ingredient",
    "feature": "workspace",
    "entity": "variant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/ingredient/update/[id]/page.tsx",
    "path": "/manager/inventory/ingredient/update/[id]",
    "feature": "workspace",
    "entity": "variant",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/issue/page.tsx",
    "path": "/manager/inventory/issue",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/page.tsx",
    "path": "/manager/inventory",
    "feature": "workspace",
    "entity": "inventory",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/receipt/page.tsx",
    "path": "/manager/inventory/receipt",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/inventory/transfer/page.tsx",
    "path": "/manager/inventory/transfer",
    "feature": "workspace",
    "entity": "transfer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/category/create/page.tsx",
    "path": "/manager/menu/category/create",
    "feature": "workspace",
    "entity": "category",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/category/edit/[id]/page.tsx",
    "path": "/manager/menu/category/edit/[id]",
    "feature": "workspace",
    "entity": "category",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/category/page.tsx",
    "path": "/manager/menu/category",
    "feature": "workspace",
    "entity": "category",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/create/page.tsx",
    "path": "/manager/menu/create",
    "feature": "workspace",
    "entity": "menu",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/design/page.tsx",
    "path": "/manager/menu/design",
    "feature": "workspace",
    "entity": "menu",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/item/create/page.tsx",
    "path": "/manager/menu/item/create",
    "feature": "workspace",
    "entity": "product",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/item/page.tsx",
    "path": "/manager/menu/item",
    "feature": "workspace",
    "entity": "product",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/item/pricing/page.tsx",
    "path": "/manager/menu/item/pricing",
    "feature": "workspace",
    "entity": "variant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/item/status/page.tsx",
    "path": "/manager/menu/item/status",
    "feature": "workspace",
    "entity": "product",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/item/update/[id]/page.tsx",
    "path": "/manager/menu/item/update/[id]",
    "feature": "workspace",
    "entity": "product",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/page.tsx",
    "path": "/manager/menu",
    "feature": "workspace",
    "entity": "menu",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/promotion/page.tsx",
    "path": "/manager/menu/promotion",
    "feature": "workspace",
    "entity": "promotion",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/schedule/page.tsx",
    "path": "/manager/menu/schedule",
    "feature": "workspace",
    "entity": "menu",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/menu/update/[id]/page.tsx",
    "path": "/manager/menu/update/[id]",
    "feature": "workspace",
    "entity": "menu",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/order/history/page.tsx",
    "path": "/manager/order/history",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/order/page.tsx",
    "path": "/manager/order",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/order/payment/page.tsx",
    "path": "/manager/order/payment",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/order/tracking/page.tsx",
    "path": "/manager/order/tracking",
    "feature": "workspace",
    "entity": "fulfillment",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/page.tsx",
    "path": "/manager",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/[id]/page.tsx",
    "path": "/manager/recipe/[id]",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/costing/page.tsx",
    "path": "/manager/recipe/costing",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/ingredient/create/page.tsx",
    "path": "/manager/recipe/ingredient/create",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/ingredient/page.tsx",
    "path": "/manager/recipe/ingredient",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/ingredient/update/[id]/page.tsx",
    "path": "/manager/recipe/ingredient/update/[id]",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/page.tsx",
    "path": "/manager/recipe",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/recipe/processes/page.tsx",
    "path": "/manager/recipe/processes",
    "feature": "workspace",
    "entity": "recipe",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/settings/page.tsx",
    "path": "/manager/settings",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/staff/attendance/page.tsx",
    "path": "/manager/staff/attendance",
    "feature": "workspace",
    "entity": "attendance",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/staff/page.tsx",
    "path": "/manager/staff",
    "feature": "workspace",
    "entity": "member",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/staff/reviews/page.tsx",
    "path": "/manager/staff/reviews",
    "feature": "review"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/staff/schedules/page.tsx",
    "path": "/manager/staff/schedules",
    "feature": "workspace",
    "entity": "schedule",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/supplier/page.tsx",
    "path": "/manager/supplier",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/support/page.tsx",
    "path": "/manager/support",
    "feature": "support"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/table/page.tsx",
    "path": "/manager/table",
    "feature": "workspace",
    "entity": "table",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/manager/table/status/page.tsx",
    "path": "/manager/table/status",
    "feature": "workspace",
    "entity": "table",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/setting/information/[[...information]]/page.tsx",
    "path": "/setting/information/[[...information]]",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(dashboard)/setting/page.tsx",
    "path": "/setting",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(dashboard)/setting/privacy/page.tsx",
    "path": "/setting/privacy",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/customer/loyalty/page.tsx",
    "path": "/staff/customer/loyalty",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/customer/page.tsx",
    "path": "/staff/customer",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/customer/profile/[id]/page.tsx",
    "path": "/staff/customer/profile/[id]",
    "feature": "workspace",
    "entity": "customer",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/customer/profile/page.tsx",
    "path": "/staff/customer/profile",
    "feature": "workspace",
    "entity": "customer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/customer/reservations/page.tsx",
    "path": "/staff/customer/reservations",
    "feature": "workspace",
    "entity": "reservation",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/order/new/page.tsx",
    "path": "/staff/order/new",
    "feature": "pos"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/order/page.tsx",
    "path": "/staff/order",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/page.tsx",
    "path": "/staff",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/pos/page.tsx",
    "path": "/staff/pos",
    "feature": "pos"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/reservation/page.tsx",
    "path": "/staff/reservation",
    "feature": "workspace",
    "entity": "reservation",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/schedule/page.tsx",
    "path": "/staff/schedule",
    "feature": "workspace",
    "entity": "schedule",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/table/page.tsx",
    "path": "/staff/table",
    "feature": "workspace",
    "entity": "table",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/staff/tasks/page.tsx",
    "path": "/staff/tasks",
    "feature": "workspace",
    "entity": "task",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/analytics/page.tsx",
    "path": "/supplier/analytics",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/analytics/reports/page.tsx",
    "path": "/supplier/analytics/reports",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/analytics/revenue/page.tsx",
    "path": "/supplier/analytics/revenue",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/analytics/trends/page.tsx",
    "path": "/supplier/analytics/trends",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/change/create/page.tsx",
    "path": "/supplier/change/create",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/change/page.tsx",
    "path": "/supplier/change",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/change/update/[id]/page.tsx",
    "path": "/supplier/change/update/[id]",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/inventory/ingredient/page.tsx",
    "path": "/supplier/inventory/ingredient",
    "feature": "workspace",
    "entity": "variant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/inventory/page.tsx",
    "path": "/supplier/inventory",
    "feature": "workspace",
    "entity": "inventory",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/inventory/register/page.tsx",
    "path": "/supplier/inventory/register",
    "feature": "workspace",
    "entity": "variant",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/order/[id]/page.tsx",
    "path": "/supplier/order/[id]",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/order/page.tsx",
    "path": "/supplier/order",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/order/payment/page.tsx",
    "path": "/supplier/order/payment",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/organization/page.tsx",
    "path": "/supplier/organization",
    "feature": "workspace",
    "entity": "merchant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/page.tsx",
    "path": "/supplier",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/create/page.tsx",
    "path": "/supplier/supplier/create",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/order/history/page.tsx",
    "path": "/supplier/supplier/order/history",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/order/page.tsx",
    "path": "/supplier/supplier/order",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/page.tsx",
    "path": "/supplier/supplier",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/profile/[id]/page.tsx",
    "path": "/supplier/supplier/profile/[id]",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/profile/page.tsx",
    "path": "/supplier/supplier/profile",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/supplier/supplier/update/[id]/page.tsx",
    "path": "/supplier/supplier/update/[id]",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/analytics/page.tsx",
    "path": "/warehouse/analytics",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/analytics/reports/page.tsx",
    "path": "/warehouse/analytics/reports",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/analytics/revenue/page.tsx",
    "path": "/warehouse/analytics/revenue",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/analytics/trends/page.tsx",
    "path": "/warehouse/analytics/trends",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/change/create/page.tsx",
    "path": "/warehouse/change/create",
    "feature": "workspace",
    "entity": "movement",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/change/page.tsx",
    "path": "/warehouse/change",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/change/update/[id]/page.tsx",
    "path": "/warehouse/change/update/[id]",
    "feature": "workspace",
    "entity": "movement",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/audit/page.tsx",
    "path": "/warehouse/inventory/audit",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/balance/create/page.tsx",
    "path": "/warehouse/inventory/balance/create",
    "feature": "workspace",
    "entity": "movement",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/balance/page.tsx",
    "path": "/warehouse/inventory/balance",
    "feature": "workspace",
    "entity": "inventory",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/balance/update/[id]/page.tsx",
    "path": "/warehouse/inventory/balance/update/[id]",
    "feature": "workspace",
    "entity": "movement",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/ingredient/create/page.tsx",
    "path": "/warehouse/inventory/ingredient/create",
    "feature": "workspace",
    "entity": "variant",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/ingredient/page.tsx",
    "path": "/warehouse/inventory/ingredient",
    "feature": "workspace",
    "entity": "variant",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/ingredient/update/[id]/page.tsx",
    "path": "/warehouse/inventory/ingredient/update/[id]",
    "feature": "workspace",
    "entity": "variant",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/issue/create/page.tsx",
    "path": "/warehouse/inventory/issue/create",
    "feature": "workspace",
    "entity": "movement",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/issue/page.tsx",
    "path": "/warehouse/inventory/issue",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/issue/update/[id]/page.tsx",
    "path": "/warehouse/inventory/issue/update/[id]",
    "feature": "workspace",
    "entity": "movement",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/page.tsx",
    "path": "/warehouse/inventory",
    "feature": "workspace",
    "entity": "inventory",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/receipt/create/page.tsx",
    "path": "/warehouse/inventory/receipt/create",
    "feature": "workspace",
    "entity": "movement",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/receipt/page.tsx",
    "path": "/warehouse/inventory/receipt",
    "feature": "workspace",
    "entity": "movement",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/receipt/update/[id]/page.tsx",
    "path": "/warehouse/inventory/receipt/update/[id]",
    "feature": "workspace",
    "entity": "movement",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/transfer/create/page.tsx",
    "path": "/warehouse/inventory/transfer/create",
    "feature": "workspace",
    "entity": "transfer",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/transfer/page.tsx",
    "path": "/warehouse/inventory/transfer",
    "feature": "workspace",
    "entity": "transfer",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/inventory/transfer/update/[id]/page.tsx",
    "path": "/warehouse/inventory/transfer/update/[id]",
    "feature": "workspace",
    "entity": "transfer",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/page.tsx",
    "path": "/warehouse",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/order/create/page.tsx",
    "path": "/warehouse/supplier/order/create",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "create"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/order/history/[id]/page.tsx",
    "path": "/warehouse/supplier/order/history/[id]",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "show"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/order/history/page.tsx",
    "path": "/warehouse/supplier/order/history",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/order/payment/page.tsx",
    "path": "/warehouse/supplier/order/payment",
    "feature": "workspace",
    "entity": "purchase",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/page.tsx",
    "path": "/warehouse/supplier",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(dashboard)/warehouse/supplier/update/[id]/page.tsx",
    "path": "/warehouse/supplier/update/[id]",
    "feature": "workspace",
    "entity": "supplier",
    "mode": "edit"
  },
  {
    "source": "legacy/client/app/(misc)/coming-soon/page.tsx",
    "path": "/coming-soon",
    "feature": "directory"
  },
  {
    "source": "legacy/client/app/(misc)/directing/page.tsx",
    "path": "/directing",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(misc)/error/page.tsx",
    "path": "/error",
    "feature": "error"
  },
  {
    "source": "legacy/client/app/(misc)/loading/page.tsx",
    "path": "/loading",
    "feature": "loading"
  },
  {
    "source": "legacy/client/app/(misc)/not-authorized/page.tsx",
    "path": "/not-authorized",
    "feature": "denied"
  },
  {
    "source": "legacy/client/app/(misc)/under-maintenance/page.tsx",
    "path": "/under-maintenance",
    "feature": "maintenance"
  },
  {
    "source": "legacy/client/app/(protected)/message/[id]/page.tsx",
    "path": "/message/[id]",
    "feature": "support"
  },
  {
    "source": "legacy/client/app/(protected)/message/page.tsx",
    "path": "/message",
    "feature": "support"
  },
  {
    "source": "legacy/client/app/(protected)/notification/page.tsx",
    "path": "/notification",
    "feature": "notification"
  },
  {
    "source": "legacy/client/app/(protected)/payment/demo/page.tsx",
    "path": "/payment/demo",
    "feature": "payment"
  },
  {
    "source": "legacy/client/app/(protected)/payment/failure/page.tsx",
    "path": "/payment/failure",
    "feature": "payment"
  },
  {
    "source": "legacy/client/app/(protected)/payment/page.tsx",
    "path": "/payment",
    "feature": "payment"
  },
  {
    "source": "legacy/client/app/(protected)/payment/success/page.tsx",
    "path": "/payment/success",
    "feature": "payment"
  },
  {
    "source": "legacy/client/app/(protected)/profile/page.tsx",
    "path": "/profile",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(protected)/protected/page.tsx",
    "path": "/protected",
    "feature": "profile"
  },
  {
    "source": "legacy/client/app/(shared)/about/page.tsx",
    "path": "/about",
    "feature": "about"
  },
  {
    "source": "legacy/client/app/(shared)/contact/page.tsx",
    "path": "/contact",
    "feature": "content"
  },
  {
    "source": "legacy/client/app/(shared)/landing/page.tsx",
    "path": "/landing",
    "feature": "home"
  },
  {
    "source": "legacy/client/app/(shared)/page.tsx",
    "path": "/",
    "feature": "home"
  },
  {
    "source": "legacy/client/app/(shared)/pages/page.tsx",
    "path": "/pages",
    "feature": "directory"
  },
  {
    "source": "legacy/client/app/(shared)/privacy/page.tsx",
    "path": "/privacy",
    "feature": "privacy"
  },
  {
    "source": "legacy/client/app/(shared)/result/page.tsx",
    "path": "/result",
    "feature": "menu"
  },
  {
    "source": "legacy/client/app/(shared)/term/page.tsx",
    "path": "/term",
    "feature": "terms"
  },
  {
    "source": "legacy/client/app/(staff)/employee/order/new/page.tsx",
    "path": "/employee/order/new",
    "feature": "pos"
  },
  {
    "source": "legacy/client/app/(staff)/employee/order/page.tsx",
    "path": "/employee/order",
    "feature": "workspace",
    "entity": "order",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(staff)/employee/page.tsx",
    "path": "/employee",
    "feature": "summary"
  },
  {
    "source": "legacy/client/app/(staff)/employee/table/page.tsx",
    "path": "/employee/table",
    "feature": "workspace",
    "entity": "table",
    "mode": "list"
  },
  {
    "source": "legacy/client/app/(test)/demo/page.tsx",
    "path": "/demo",
    "feature": "menu"
  },
  {
    "source": "legacy/client/app/(test)/upload/page.tsx",
    "path": "/upload",
    "feature": "upload"
  }
];
export const legacySourceHash="e0a3a1747b4c2216412cbcd966d4700677c0ea928962f58058ae26fccd895b60";

