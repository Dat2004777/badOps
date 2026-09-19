import { z } from "zod";

export const CreateShuttleReceiptSchema = z.object({
  shuttleId: z.number().int().positive("Shuttle ID không hợp lệ"),
  tubeQuantity: z.number().int().positive("Số lượng ống phải > 0"),
  totalAmount: z.number().int().nonnegative("Giá tiền nhập phải >= 0"),
  importDate: z.coerce.date().default(() => new Date()),
});

export const UpdateShuttleReceiptSchema = z.object({
  shuttleId: z.number().int().positive("Shuttle ID không hợp lệ"),
  tubeQuantity: z.number().int().positive("Số lượng ống phải > 0"),
  totalAmount: z.number().int().nonnegative("Giá tiền nhập phải >= 0"),
  importDate: z.coerce.date(),
});

export type CreateShuttleReceiptDto = z.infer<typeof CreateShuttleReceiptSchema>;
export type UpdateShuttleReceiptDto = z.infer<typeof UpdateShuttleReceiptSchema>;
