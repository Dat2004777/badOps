import { z } from "zod";

export const ParamIdSchema = z.object({
  id: z.coerce
    .number({ message: "ID phải là số" })
    .int("ID phải là số nguyên")
    .positive("ID không hợp lệ"),
});