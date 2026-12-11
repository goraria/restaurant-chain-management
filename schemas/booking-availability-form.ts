import { z } from "@gorth-com/structure/cores/zod";

const localDate = z
  .string()
  .refine(
    (value) => Number.isFinite(Date.parse(value)),
    "Chọn thời gian hợp lệ.",
  );

export const bookingAvailabilityFormSchema = z
  .object({
    storeId: z.string().min(1, "Chọn chi nhánh."),
    start: localDate,
    end: localDate,
    guests: z.number().int().min(1).max(100),
  })
  .refine(({ start, end }) => Date.parse(end) > Date.parse(start), {
    path: ["end"],
    message: "Thời gian kết thúc phải sau thời gian bắt đầu.",
  });
