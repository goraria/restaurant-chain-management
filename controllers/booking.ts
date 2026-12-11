import { z } from "@gorth-com/structure/cores/zod";
import {
  availabilityInput,
  bookingStateInput,
  bulkReservationStatusInput,
  bulkTableStatusInput,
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
  rawUpdateReservationStatuses,
} from "@/models/table-reservation";
import { rawUpdateDiningTableStatuses } from "@/models/dining-table";
import { delegatedToken, externalUserId, parameter } from "@/utils/controller";
import type { Event } from "@/modules/utils/interface";
export async function actTableAvailability(c: Event) {
  return c.json({
    data: await tableAvailabilityServices(
      availabilityInput.parse(c.req.query()),
    ),
  });
}
export async function actCreateBooking(c: Event) {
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
export async function actListBooking(c: Event) {
  return c.json({ data: await listBookingServices(externalUserId(c)) });
}
export async function actUpdateBooking(c: Event) {
  return c.json({
    data: await updateBookingServices(
      await delegatedToken(c),
      externalUserId(c),
      z.uuid().parse(parameter(c, "id")),
      bookingStateInput.parse(await c.req.json()),
    ),
  });
}
export async function actUpdateDiningTable(c: Event) {
  return c.json({
    data: await updateDiningTableServices(
      await delegatedToken(c),
      z.uuid().parse(parameter(c, "id")),
      tableUpdateInput.parse(await c.req.json()),
    ),
  });
}
export async function actPublicContent(c: Event) {
  return c.json({
    data: await publicContentServices(
      c.req.query("storeId")
        ? z.uuid().parse(c.req.query("storeId"))
        : undefined,
    ),
  });
}

export async function actUpdateReservationStatuses(c: Event) {
  const { reservationIds, status } = bulkReservationStatusInput.parse(
    await c.req.json(),
  );
  const data = await rawUpdateReservationStatuses(
    await delegatedToken(c),
    reservationIds,
    status === "noShow" ? "no_show" : status,
  );
  return c.json({ data });
}

export async function actUpdateDiningTableStatuses(c: Event) {
  const { tableIds, status } = bulkTableStatusInput.parse(await c.req.json());
  const data = await rawUpdateDiningTableStatuses(
    await delegatedToken(c),
    tableIds,
    status === "available" ? 1 : 0,
  );
  return c.json({ data });
}
