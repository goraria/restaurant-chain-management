import {
  pgTable,
  uuid,
  text,
  boolean,
  timestamp,
  integer,
  jsonb,
  index,
  check,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { userTable } from "./auth";
import type { menuLayouts, menuTemplates } from "@/schemas/menu-collection";
export const menuCollections = pgTable(
  "menu_collection",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    name: text().notNull(),
    description: text().notNull().default(""),
    productIds: jsonb("product_ids").$type<string[]>().notNull().default([]),
    template: text()
      .$type<(typeof menuTemplates)[number]>()
      .notNull()
      .default("classic"),
    layout: text()
      .$type<(typeof menuLayouts)[number]>()
      .notNull()
      .default("grid"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    active: boolean().notNull().default(false),
    version: integer().notNull().default(1),
  },
  (t) => [
    index("menu_collection_store_idx").on(t.storeId),
    check(
      "menu_collection_template",
      sql`${t.template} IN ('classic','modern','minimal','premium','mobile')`,
    ),
    check(
      "menu_collection_layout",
      sql`${t.layout} IN ('singleColumn','twoColumn','grid','categoryTabs')`,
    ),
    check(
      "menu_collection_interval",
      sql`${t.endsAt} IS NULL OR ${t.startsAt} IS NULL OR ${t.endsAt}>${t.startsAt}`,
    ),
  ],
);
export const restaurantContents = pgTable(
  "restaurant_content",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    title: text().notNull(),
    body: text().notNull(),
    kind: text().notNull(),
    published: boolean().notNull().default(false),
    createdByUserId: uuid("created_by_user_id").references(() => userTable.id),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    version: integer().notNull().default(1),
  },
  (t) => [
    index("restaurant_content_store_idx").on(t.storeId),
    check(
      "restaurant_content_kind",
      sql`${t.kind} IN('article','announcement','contact','policy')`,
    ),
  ],
);
export const serviceTasks = pgTable(
  "service_task",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    title: text().notNull(),
    description: text().notNull().default(""),
    assigneeId: uuid("assignee_id"),
    dueAt: timestamp("due_at", { withTimezone: true }),
    status: text().notNull().default("open"),
    version: integer().notNull().default(1),
  },
  (t) => [
    index("service_task_store_idx").on(t.storeId),
    check(
      "service_task_status",
      sql`${t.status} IN('open','in_progress','done','cancelled')`,
    ),
  ],
);
