import { z } from "@gorth-com/structure/cores/zod";

export const checkoutAddressFormSchema = z.object({
  recipientName: z.string().trim().min(1).max(180),
  phone: z.string().trim().min(1),
  line1: z.string().trim().min(1),
  ward: z.string(),
  district: z.string(),
  province: z.string(),
  countryCode: z.string().trim().length(2),
});

export type CheckoutAddressFormValues = z.input<
  typeof checkoutAddressFormSchema
>;
