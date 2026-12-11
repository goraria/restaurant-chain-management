import { sql } from "drizzle-orm";
import {
  pgTable,
  uuid,
  text,
  integer,
  numeric,
  boolean,
  date,
  timestamp,
  primaryKey,
  unique,
  uniqueIndex,
  check,
  index,
} from "drizzle-orm/pg-core";
import { userTable } from "./auth";
import { diningTables } from "./restaurant";
// Menu items, ingredients, branches and staff membership remain Commerce IDs.
// These are recipe/roster/seating facts, not copies of catalog, stock or money.
export const recipes = pgTable(
  "recipe",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    dishVariantId: uuid("dish_variant_id").notNull(),
    name: text().notNull(),
    description: text(),
    instructions: text(),
    cookMinutes: integer("cook_minutes"),
    prepMinutes: integer("prep_minutes"),
    servings: integer().notNull().default(1),
    version: integer().notNull().default(1),
    active: boolean().notNull().default(false),
    createdByUserId: uuid("created_by_user_id").references(() => userTable.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    unique().on(t.merchantId, t.dishVariantId, t.version),
    uniqueIndex("recipe_active_dish_idx")
      .on(t.merchantId, t.dishVariantId)
      .where(sql`${t.active}`),
    check("recipe_servings_check", sql`${t.servings}>0`),
    check("recipe_version_check", sql`${t.version}>0`),
    check(
      "recipe_time_check",
      sql`(${t.cookMinutes} IS NULL OR ${t.cookMinutes}>=0) AND (${t.prepMinutes} IS NULL OR ${t.prepMinutes}>=0)`,
    ),
  ],
);
export const recipeIngredients = pgTable(
  "recipe_ingredient",
  {
    recipeId: uuid("recipe_id")
      .notNull()
      .references(() => recipes.id, { onDelete: "cascade" }),
    ingredientVariantId: uuid("ingredient_variant_id").notNull(),
    quantity: numeric({ precision: 18, scale: 6 }).notNull(),
    unit: text().notNull(),
    notes: text(),
  },
  (t) => [
    primaryKey({ columns: [t.recipeId, t.ingredientVariantId] }),
    check("recipe_ingredient_quantity_check", sql`${t.quantity}>0`),
  ],
);
export const staffSchedules = pgTable(
  "staff_schedule",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    memberUserId: uuid("member_user_id").notNull(),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    status: text().notNull().default("scheduled"),
    notes: text(),
    createdByUserId: uuid("created_by_user_id").references(() => userTable.id),
    version: integer().notNull().default(1),
  },
  (t) => [
    unique().on(t.merchantId, t.memberUserId, t.startsAt),
    index("staff_schedule_store_date_idx").on(t.storeId, t.startsAt),
    check("staff_schedule_interval_check", sql`${t.endsAt}>${t.startsAt}`),
    check(
      "staff_schedule_status_check",
      sql`${t.status} IN('scheduled','confirmed','completed','cancelled')`,
    ),
  ],
);
export const staffAttendances = pgTable(
  "staff_attendance",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    memberUserId: uuid("member_user_id").notNull(),
    scheduleId: uuid("schedule_id").references(() => staffSchedules.id),
    workDate: date("work_date").notNull(),
    checkedInAt: timestamp("checked_in_at", { withTimezone: true }),
    checkedOutAt: timestamp("checked_out_at", { withTimezone: true }),
    breakMinutes: integer("break_minutes").notNull().default(0),
    notes: text(),
    recordedByUserId: uuid("recorded_by_user_id").references(
      () => userTable.id,
    ),
    version: integer().notNull().default(1),
  },
  (t) => [
    unique().on(t.storeId, t.memberUserId, t.workDate),
    check(
      "staff_attendance_interval_check",
      sql`${t.checkedOutAt} IS NULL OR (${t.checkedInAt} IS NOT NULL AND ${t.checkedOutAt}>=${t.checkedInAt})`,
    ),
    check(
      "staff_attendance_break_check",
      sql`${t.breakMinutes} BETWEEN 0 AND 1440`,
    ),
  ],
);
export const diningSessions = pgTable(
  "dining_session",
  {
    id: uuid().primaryKey().defaultRandom(),
    tableId: uuid("table_id")
      .notNull()
      .references(() => diningTables.id),
    openedByUserId: uuid("opened_by_user_id").references(() => userTable.id),
    status: text().notNull().default("open"),
    openedAt: timestamp("opened_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    closedAt: timestamp("closed_at", { withTimezone: true }),
    version: integer().notNull().default(1),
  },
  (t) => [
    uniqueIndex("dining_session_open_table_idx")
      .on(t.tableId)
      .where(sql`${t.status}='open'`),
    check(
      "dining_session_status_check",
      sql`${t.status} IN('open','closed','cancelled')`,
    ),
    check(
      "dining_session_interval_check",
      sql`${t.closedAt} IS NULL OR ${t.closedAt}>=${t.openedAt}`,
    ),
  ],
);
export const diningOrders = pgTable(
  "dining_order",
  {
    sessionId: uuid("session_id")
      .notNull()
      .references(() => diningSessions.id, { onDelete: "cascade" }),
    commerceOrderId: uuid("commerce_order_id").notNull().unique(),
    addedByUserId: uuid("added_by_user_id").references(() => userTable.id),
  },
  (t) => [primaryKey({ columns: [t.sessionId, t.commerceOrderId] })],
);
