import { z } from "@gorth-com/structure/cores/zod";
import { menuLayoutSchema, menuTemplateSchema } from "@/schemas/menu-collection";
const uuid = z.uuid(),
  name = z.string().trim().min(1).max(200),
  text = z.string().max(10000),
  version = z.number().int().positive();
export const hospitalityResource = z.enum([
  "recipe",
  "schedule",
  "attendance",
  "seating",
  "task",
  "menu",
  "content",
]);
export const hospitalityQuery = z
  .object({
    merchantId: uuid,
    storeId: uuid.optional(),
    q: z.string().max(200).default(""),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    offset: z.coerce.number().int().min(0).max(10000).default(0),
  })
  .strict();
export const recipeInput = z
  .object({
    merchantId: uuid,
    dishVariantId: uuid,
    name,
    description: text.nullable().default(null),
    instructions: text.nullable().default(null),
    servings: z.number().int().min(1).max(10000),
    cookMinutes: z.number().int().min(0).max(1440).nullable().default(null),
    prepMinutes: z.number().int().min(0).max(1440).nullable().default(null),
    active: z.boolean().default(false),
    ingredients: z
      .array(
        z
          .object({
            ingredientVariantId: uuid,
            quantity: z.coerce.number().positive().max(1000000),
            unit: z.string().trim().min(1).max(30),
            notes: z.string().max(1000).nullable().default(null),
          })
          .strict(),
      )
      .max(200),
  })
  .strict()
  .refine(
    (p) =>
      new Set(p.ingredients.map((x) => x.ingredientVariantId)).size ===
      p.ingredients.length,
    "Duplicate ingredient",
  );
export const scheduleInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    memberUserId: uuid,
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    status: z
      .enum(["scheduled", "confirmed", "completed", "cancelled"])
      .default("scheduled"),
    notes: text.nullable().default(null),
  })
  .strict()
  .refine(
    (p) => Date.parse(p.endsAt) > Date.parse(p.startsAt),
    "Invalid shift interval",
  );
export const attendanceInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    memberUserId: uuid,
    scheduleId: uuid.nullable().default(null),
    workDate: z.iso.date(),
    checkedInAt: z.iso.datetime().nullable().default(null),
    checkedOutAt: z.iso.datetime().nullable().default(null),
    breakMinutes: z.number().int().min(0).max(1440).default(0),
    notes: text.nullable().default(null),
  })
  .strict()
  .refine(
    (p) =>
      !p.checkedOutAt ||
      (!!p.checkedInAt &&
        Date.parse(p.checkedOutAt) >= Date.parse(p.checkedInAt)),
    "Invalid attendance interval",
  );
export const seatingInput = z.object({ tableId: uuid }).strict();
export const seatingOrderInput = z.object({ commerceOrderId: uuid }).strict();
export const taskInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    title: name,
    description: text.default(""),
    assigneeId: uuid.nullable().default(null),
    dueAt: z.iso.datetime().nullable().default(null),
    status: z
      .enum(["open", "in_progress", "done", "cancelled"])
      .default("open"),
  })
  .strict();
export const menuInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    name,
    description: text.default(""),
    startsAt: z.iso.datetime().nullable().default(null),
    endsAt: z.iso.datetime().nullable().default(null),
    active: z.boolean().default(false),
    productIds: z.array(uuid).max(200),
    template: menuTemplateSchema.optional(),
    layout: menuLayoutSchema.optional(),
  })
  .strict()
  .refine(
    (p) =>
      !p.startsAt || !p.endsAt || Date.parse(p.endsAt) > Date.parse(p.startsAt),
    "Invalid menu interval",
  );
export const contentInput = z
  .object({
    merchantId: uuid,
    storeId: uuid,
    title: name,
    body: text,
    kind: z.enum(["article", "announcement", "contact", "policy"]),
    published: z.boolean().default(false),
  })
  .strict();
export const hospitalityInputs = {
  recipe: recipeInput,
  schedule: scheduleInput,
  attendance: attendanceInput,
  seating: seatingInput,
  task: taskInput,
  menu: menuInput,
  content: contentInput,
};
export const versionInput = z.object({ version }).strict();
export const hospitalityMutation = z
  .object({ version: version.optional(), data: z.unknown() })
  .strict();
export const bookingInput = z
  .object({
    tableId: uuid,
    startsAt: z.iso.datetime(),
    endsAt: z.iso.datetime(),
    guests: z.number().int().min(1).max(100),
  })
  .strict()
  .refine(
    (p) =>
      Date.parse(p.endsAt) > Date.parse(p.startsAt) &&
      Date.parse(p.endsAt) - Date.parse(p.startsAt) <= 8 * 3600000,
    "Invalid booking interval",
  );
export type HospitalityResource = z.infer<typeof hospitalityResource>;
export type HospitalityQuery = z.infer<typeof hospitalityQuery>;
