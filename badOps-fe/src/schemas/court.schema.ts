import { z } from "zod";

export const CourtStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.coerce.number().int("Giá sân phải là số nguyên").min(1, "Giá sân phải > 0"),
});

export const UpdateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.coerce.number().int("Giá sân phải là số nguyên").nonnegative("Giá sân phải >= 0"),
  status: CourtStatusEnum,
});

export type CreateCourtFormValues = z.infer<typeof CreateCourtSchema>;
export type UpdateCourtFormValues = z.infer<typeof UpdateCourtSchema>;
