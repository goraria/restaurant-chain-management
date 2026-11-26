import type { Context } from "hono";
import type { ApiEnv } from "@/utils/interface";
import { delegatedToken, externalUserId, parameter } from "@/utils/controller";
import {
  tableInput,
  reservationInput,
  kitchenInput,
  kitchenTransition,
  uuid,
} from "@/schemas/operations";
import { rawListTables as listTablesServices, rawCreateTable as createTableServices, rawReserveTable as reserveTableServices, rawListReservations as listReservationsServices, rawCreateKitchenTicket as createKitchenTicketServices, rawListKitchen as listKitchenServices, rawTransitionKitchen as transitionKitchenServices } from "@/models/dining-table";
export async function actListTables(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await listTablesServices(
        await delegatedToken(c),
        uuid.parse(c.req.query("merchantId")),
        uuid.parse(c.req.query("storeId")),
      ),
    },
    200,
  );
}
export async function actCreateTable(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await createTableServices(
        await delegatedToken(c),
        tableInput.parse(await c.req.json()),
      ),
    },
    201,
  );
}
export async function actReserveTable(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await reserveTableServices(
        await delegatedToken(c),
        externalUserId(c),
        reservationInput.parse(await c.req.json()),
      ),
    },
    201,
  );
}
export async function actListReservations(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await listReservationsServices(
        await delegatedToken(c),
        uuid.parse(c.req.query("merchantId")),
        uuid.parse(c.req.query("storeId")),
      ),
    },
    200,
  );
}
export async function actCreateKitchenTicket(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await createKitchenTicketServices(
        await delegatedToken(c),
        externalUserId(c),
        kitchenInput.parse(await c.req.json()),
      ),
    },
    201,
  );
}
export async function actListKitchen(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await listKitchenServices(
        await delegatedToken(c),
        uuid.parse(c.req.query("merchantId")),
        uuid.parse(c.req.query("storeId")),
      ),
    },
    200,
  );
}
export async function actTransitionKitchen(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await transitionKitchenServices(
        await delegatedToken(c),
        externalUserId(c),
        uuid.parse(parameter(c, "id")),
        kitchenTransition.parse(await c.req.json()),
      ),
    },
    200,
  );
}
