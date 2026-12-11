import {
  menuTemplateSchema,
  menuLayoutSchema,
  menuTemplates,
  menuLayouts,
} from "@/schemas/menu-collection";
import { type FieldDefinition } from "@/features/workspace/entity";

import { type CheckoutAddressFormValues } from "@/schemas/checkout-address-form";

export const checkoutAddressFields = [
  { name: "recipientName", label: "Recipient", required: true },
  { name: "phone", label: "Phone", required: true },
  { name: "line1", label: "Address line", required: true },
  { name: "ward", label: "Ward" },
  { name: "district", label: "District" },
  { name: "province", label: "Province" },
  { name: "countryCode", label: "Country code", required: true },
] as const satisfies readonly {
  name: keyof CheckoutAddressFormValues;
  label: string;
  required?: boolean;
}[];

export const menuTemplateFonts = {
  classic: "font-serif",
  modern: "bg-secondary",
  minimal: "gap-4",
  premium: "rounded-lg bg-muted p-6",
  mobile: "mx-auto max-w-sm",
};

export const menuLayoutClasses = {
  singleColumn: "grid-cols-1",
  twoColumn: "sm:grid-cols-2",
  grid: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
  categoryTabs: "sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
};

export function menuAppearance(template: unknown, layout: unknown) {
  const style = menuTemplateSchema.safeParse(template);
  const grid = menuLayoutSchema.safeParse(layout);
  return {
    templateClass: style.success ? menuTemplateFonts[style.data] : undefined,
    gridClass: grid.success
      ? menuLayoutClasses[grid.data]
      : menuLayoutClasses.grid,
  };
}

export const menuDesignFields: FieldDefinition[] = [
  {
    name: "template",
    label: "Mẫu thiết kế",
    kind: "choice",
    options: [...menuTemplates],
    initial: "classic",
  },
  {
    name: "layout",
    label: "Bố cục",
    kind: "choice",
    options: [...menuLayouts],
    initial: "grid",
  },
];
