import { z } from "@gorth-com/structure/cores/zod";

export function organizationActionFormSchema(
  fields: readonly {
    key: string;
    label: string;
    options?: readonly { value: string }[];
  }[],
) {
  return z.object(
    Object.fromEntries(
      fields.map((field) => [
        field.key,
        z
          .string()
          .refine(
            (value) =>
              field.options
                ? field.options.some((option) => option.value === value)
                : Boolean(value.trim()),
            `Enter a valid value for ${field.label.toLowerCase()}.`,
          ),
      ]),
    ),
  );
}
