import { z } from "zod";

export const ShuttleStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên loại cầu không được để trống"),
  pieceSellPrice: z.number().int().nonnegative("Giá bán 1 quả phải >= 0").optional().nullable(),
});

export const UpdateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên loại cầu không được để trống"),
  pieceSellPrice: z.number().int().nonnegative("Giá bán 1 quả phải >= 0").optional().nullable(),
  status: ShuttleStatusEnum.optional().default("IN_USE"),
});

export type ShuttleStatus = z.infer<typeof ShuttleStatusEnum>;
export type CreateShuttleDto = z.infer<typeof CreateShuttleSchema>;
export type UpdateShuttleDto = z.infer<typeof UpdateShuttleSchema>;
