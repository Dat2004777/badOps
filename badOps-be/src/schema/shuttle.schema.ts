import { z } from "zod";

export const ShuttleStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên cầu không được để trống"),
  tubeImportQuantity: z.number().nonnegative("Số lượng ống cầu nhập phải >= 0"),
  tubeImportPrice: z.number().nonnegative("Giá ống cầu nhập phải >= 0"),
});

export const UpdateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên cầu không được để trống"),
  remainingQuantity: z.number().nonnegative("Số lượng cầu còn lại phải >= 0"),
  tubeImportQuantity: z.number().nonnegative("Số lượng ống cầu nhập phải >= 0"),
  tubeImportPrice: z.number().nonnegative("Giá ống cầu nhập phải >= 0"),
  pieceSellPrice: z.number().int().nonnegative("Giá bán không được âm").nullable().optional(),
  status: ShuttleStatusEnum,
});

export type ShuttleStatus = z.infer<typeof ShuttleStatusEnum>;
export type CreateShuttleDto = z.infer<typeof CreateShuttleSchema>;
export type UpdateShuttleDto = z.infer<typeof UpdateShuttleSchema>;
