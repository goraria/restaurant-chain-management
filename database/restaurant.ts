import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  index,
  check,
  unique,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { userTable } from "./auth";
// References to Commerce are opaque IDs. No local merchant/product/order/stock copy.
export const diningTables = pgTable(
  "dining_table",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    name: text().notNull(),
    seats: integer().notNull(),
    active: integer().notNull().default(1),
    version: integer().notNull().default(1),
  },
  (t) => [
    index("dining_store_idx").on(t.merchantId, t.storeId),
    unique().on(t.storeId, t.name),
    check("dining_table_seats_check", sql`${t.seats} BETWEEN 1 AND 100`),
    check("dining_table_active_check", sql`${t.active} IN(0,1)`),
    check("dining_table_version_check", sql`${t.version}>0`),
  ],
);
export const reservations = pgTable(
  "table_reservation",
  {
    id: uuid().primaryKey().defaultRandom(),
    tableId: uuid("table_id")
      .notNull()
      .references(() => diningTables.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => userTable.id),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    guests: integer().notNull(),
    status: text().notNull().default("confirmed"),
    version: integer().notNull().default(1),
  },
  (t) => [
    check("table_reservation_guests_check", sql`${t.guests}>0`),
    check("table_reservation_check", sql`${t.endsAt}>${t.startsAt}`),
    check(
      "table_reservation_status_check",
      sql`${t.status} IN('confirmed','cancelled','seated','completed','no_show')`,
    ),
    index("reservation_overlap_idx")
      .on(t.tableId, t.startsAt, t.endsAt)
      .where(sql`${t.status}='confirmed'`),
  ],
);
export const kitchenTickets = pgTable(
  "kitchen_ticket",
  {
    id: uuid().primaryKey().defaultRandom(),
    merchantId: uuid("merchant_id").notNull(),
    storeId: uuid("store_id").notNull(),
    commerceOrderId: uuid("commerce_order_id").notNull().unique(),
    tableId: uuid("table_id").references(() => diningTables.id),
    status: text().notNull().default("queued"),
    version: integer().notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    check("kitchen_ticket_version_check", sql`${t.version}>0`),
    check(
      "kitchen_ticket_status_check",
      sql`${t.status} IN('queued','preparing','ready','served','cancelled')`,
    ),
  ],
);
export const kitchenEvents = pgTable("kitchen_event", {
  id: uuid().primaryKey().defaultRandom(),
  ticketId: uuid("ticket_id")
    .notNull()
    .references(() => kitchenTickets.id, { onDelete: "cascade" }),
  actorId: uuid("actor_id")
    .notNull()
    .references(() => userTable.id),
  status: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  metadata: jsonb().notNull().default({}),
});
