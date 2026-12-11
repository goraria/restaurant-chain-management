import { z } from "@gorth-com/structure/cores/zod";
import type { FieldDefinition } from "@/features/workspace/entity";

export function restaurantRecordFormSchema(fields: FieldDefinition[]) {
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
            `Nhập ${field.label.toLowerCase()}.`,
          ),
      ]),
    ),
  );
}
