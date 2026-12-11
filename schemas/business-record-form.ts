import { z } from "@gorth-com/structure/cores/zod";
import type { BusinessField } from "@/features/business/entity";

export function businessRecordFormSchema(fields: BusinessField[]) {
  return z.object(
    Object.fromEntries(
      fields.map((field) => [
        field.name,
        z
          .unknown()
          .refine(
            (value) =>
              !field.required ||
              (value != null &&
                (typeof value !== "string" || value.trim().length > 0)),
            `Enter ${field.label.toLowerCase()}.`,
          ),
      ]),
    ),
  );
}
