import "server-only";
import { getColumns } from "drizzle-orm";
import type { AnyPgTable, PgColumn } from "drizzle-orm/pg-core";

/** Preserve the database-column keys expected by existing domain formatters. */
export function rawDatabaseColumns(table: AnyPgTable): Record<string, PgColumn> {
  return Object.fromEntries(Object.values(getColumns(table)).map((column) => [column.name, column]));
}

/** Typed Drizzle codecs require Date values where the former driver accepted ISO strings. */
export function rawDatabaseInput(table: AnyPgTable, input: Record<string, unknown>) {
  const columns = getColumns(table);
  return Object.fromEntries(Object.entries(input).map(([key, value]) => [key,
    columns[key]?.dataType === "object date" && typeof value === "string" ? new Date(value) : value,
  ]));
}
