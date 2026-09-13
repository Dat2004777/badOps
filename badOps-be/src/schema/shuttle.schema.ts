import { z } from "zod";

export const ShuttleStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên loại cầu không được để trống"),
  remainingQuantity: z.number().int().nonnegative("Số lượng cầu phải >= 0").default(0),
  piecesPerTube: z.number().int().positive("Số lượng cầu 1 ống phải > 0").default(12),
  pieceCostPrice: z.number().int().nonnegative("Giá nhập 1 quả phải >= 0").nullable().optional(),
  pieceSellPrice: z.number().int().nonnegative("Giá bán 1 quả phải >= 0").nullable().optional(),
});

export const UpdateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên loại cầu không được để trống"),
  remainingQuantity: z.number().int().nonnegative("Số lượng cầu phải >= 0"),
  piecesPerTube: z.number().int().positive("Số lượng cầu 1 ống phải > 0"),
  pieceCostPrice: z.number().int().nonnegative("Giá nhập 1 quả phải >= 0").nullable().optional(),
  pieceSellPrice: z.number().int().nonnegative("Giá bán 1 quả phải >= 0").nullable().optional(),
  status: ShuttleStatusEnum,
});

export type ShuttleStatus = z.infer<typeof ShuttleStatusEnum>;
export type CreateShuttleDto = z.infer<typeof CreateShuttleSchema>;
export type UpdateShuttleDto = z.infer<typeof UpdateShuttleSchema>;
