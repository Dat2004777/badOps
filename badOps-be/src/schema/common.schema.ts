import { z } from "zod";

export const ParamIdSchema = z.object({
  id: z.string().regex(/^\d+$/, "ID không hợp lệ").transform(Number),
});