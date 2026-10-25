import { z } from "zod";

export const CreateShuttleAuditSchema = z.object({
  shuttleId: z.number().int().positive("shuttleId phải là số nguyên dương"),
  adjustmentType: z.enum(["INCREASE", "DECREASE"]),
  quantityChanged: z.number().int().positive("Số lượng thay đổi phải lớn hơn 0"),
});

export type CreateShuttleAuditDto = z.infer<typeof CreateShuttleAuditSchema>;
