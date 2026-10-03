import { z } from "zod";

export const CourtStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.number().int().min(1, "Giá sân không được để trống").max(2147483647, "Giá sân không được vượt quá 2 tỷ"),
});

export const UpdateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.number().int().nonnegative("Giá sân 1 giờ phải >= 0").max(2147483647, "Giá sân không được vượt quá 2 tỷ"),
  status: CourtStatusEnum.optional().default("IN_USE"),
});

export type CourtStatus = z.infer<typeof CourtStatusEnum>;
export type CreateCourtDto = z.infer<typeof CreateCourtSchema>;
export type UpdateCourtDto = z.infer<typeof UpdateCourtSchema>;
