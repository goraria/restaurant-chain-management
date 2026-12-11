import { z } from "@gorth-com/structure/cores/zod";

export function organizationRecordFormSchema(editing: boolean) {
  return z.object({
    name: z.string().trim().min(1),
    slug: editing ? z.string() : z.string().trim().min(1),
  });
}
