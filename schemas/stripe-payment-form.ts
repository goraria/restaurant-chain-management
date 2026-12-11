import { z } from "@gorth-com/structure/cores/zod";

export const stripePaymentFormSchema = z.object({
  paymentComplete: z.boolean().refine(Boolean, "Complete the payment details."),
});
