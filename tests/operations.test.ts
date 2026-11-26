import { it, expect } from "vitest";
import { getTableName } from "drizzle-orm";
import {
  tableInput,
  reservationInput,
  kitchenTransition,
} from "@/schemas/operations";
import * as schema from "@/database/schema";
const id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
it.each([
  { seats: 0 },
  { seats: 101 },
  { merchantId: "invalid" },
  { userId: id },
  { role: "admin" },
])("rejects invalid or forged table input %j", (extra) => {
  expect(
    tableInput.safeParse({
      merchantId: id,
      storeId: id,
      name: "Table",
      seats: 4,
      ...extra,
    }).success,
  ).toBe(false);
});
it.each([
  ["2030-01-01T10:00:00Z", "2030-01-01T10:00:00Z"],
  ["2030-01-02T10:00:00Z", "2030-01-01T10:00:00Z"],
  ["2030-01-01T10:00:00Z", "2030-01-03T10:00:00Z"],
])("bounds reservation interval %s %s", (startsAt, endsAt) => {
  expect(
    reservationInput.safeParse({ tableId: id, startsAt, endsAt, guests: 2 })
      .success,
  ).toBe(false);
});
it.each([
  { version: 0, status: "ready" },
  { version: 1, status: "paid" },
  { version: 1, status: "served", commerceOrderId: id },
])("rejects invalid kitchen commands %j", (body) => {
  expect(kitchenTransition.safeParse(body).success).toBe(false);
});
it("keeps exactly identity infrastructure plus restaurant-owned hospitality tables", () => {
  const names = Object.values(schema)
    .filter((x) => x && typeof x === "object")
    .flatMap((x) => {
      try {
        return [getTableName(x as never)];
      } catch {
        return [];
      }
    })
    .filter(Boolean);
  expect(names.sort()).toEqual([
    "account",
    "dining_order",
    "dining_session",
    "dining_table",
    "kitchen_event",
    "kitchen_ticket",
    "legacy_session",
    "legacy_verification",
    "menu_collection",
    "proof",
    "rate_limit",
    "recipe",
    "recipe_ingredient",
    "restaurant_content",
    "revocation",
    "service_task",
    "session",
    "staff_attendance",
    "staff_schedule",
    "table_reservation",
    "user",
    "verification",
  ]);
});
