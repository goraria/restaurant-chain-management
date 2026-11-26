import type { Context } from "hono";
import { z } from "@gorth-com/structure/cores/zod";
import {
  availabilityInput,
  bookingStateInput,
  tableUpdateInput,
} from "@/schemas/booking";
import { bookingInput } from "@/schemas/hospitality";
import {
  rawTableAvailability as tableAvailabilityServices,
  rawCreateBooking as createBookingServices,
  rawListBooking as listBookingServices,
  rawUpdateBooking as updateBookingServices,
  rawUpdateDiningTable as updateDiningTableServices,
  rawPublicContent as publicContentServices,
} from "@/models/table-reservation";
import { delegatedToken, externalUserId, parameter } from "@/utils/controller";
import type { ApiEnv } from "@/utils/interface";
export async function actTableAvailability(c: Context<ApiEnv>) {
  return c.json({
    data: await tableAvailabilityServices(
      availabilityInput.parse(c.req.query()),
    ),
  });
}
export async function actCreateBooking(c: Context<ApiEnv>) {
  return c.json(
    {
      data: await createBookingServices(
        externalUserId(c),
        bookingInput.parse(await c.req.json()),
      ),
    },
    201,
  );
}
export async function actListBooking(c: Context<ApiEnv>) {
  return c.json({ data: await listBookingServices(externalUserId(c)) });
}
export async function actUpdateBooking(c: Context<ApiEnv>) {
  return c.json({
    data: await updateBookingServices(
      await delegatedToken(c),
      externalUserId(c),
      z.uuid().parse(parameter(c, "id")),
      bookingStateInput.parse(await c.req.json()),
    ),
  });
}
export async function actUpdateDiningTable(c: Context<ApiEnv>) {
  return c.json({
    data: await updateDiningTableServices(
      await delegatedToken(c),
      z.uuid().parse(parameter(c, "id")),
      tableUpdateInput.parse(await c.req.json()),
    ),
  });
}
export async function actPublicContent(c: Context<ApiEnv>) {
  return c.json({
    data: await publicContentServices(
      c.req.query("storeId")
        ? z.uuid().parse(c.req.query("storeId"))
        : undefined,
    ),
  });
}
