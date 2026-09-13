import { z } from "zod";

export const ShuttleStatusEnum = z.enum(["IN_USE", "STOPPED"]);

export const CreateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên cầu không được để trống"),
  tubeImportQuantity: z.coerce.number().int("Số lượng phải là số nguyên").nonnegative("Số lượng phải >= 0"),
  tubeImportPrice: z.coerce.number().int("Giá nhập phải là số nguyên").nonnegative("Giá nhập phải >= 0"),
});

export const UpdateShuttleSchema = z.object({
  shuttleName: z.string().trim().min(1, "Tên cầu không được để trống"),
  remainingQuantity: z.coerce.number().int("Số lượng còn lại phải là số nguyên").nonnegative("Số lượng phải >= 0"),
  tubeImportQuantity: z.coerce.number().int("Số lượng nhập phải là số nguyên").nonnegative("Số lượng phải >= 0"),
  tubeImportPrice: z.coerce.number().int("Giá nhập phải là số nguyên").nonnegative("Giá nhập phải >= 0"),
  pieceSellPrice: z
    .preprocess((val) => (val === "" || val === null || val === undefined ? null : Number(val)), 
      z.number().int("Giá bán lẻ phải là số nguyên").nonnegative("Giá bán không được âm").nullable().optional()
    ),
  status: ShuttleStatusEnum,
});

export type CreateShuttleFormValues = z.infer<typeof CreateShuttleSchema>;
export type UpdateShuttleFormValues = z.infer<typeof UpdateShuttleSchema>;
