import { z } from "zod";
import { CourtStatus } from "../types/dtos";

export const CreateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.number().min(1, "Giá sân không được để trống"),
});

export const UpdateCourtSchema = z.object({
  courtName: z.string().trim().min(1, "Tên sân không được để trống"),
  pricePerHour: z.number().nonnegative("Giá sân phải >= 0"),
});
