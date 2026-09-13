import { z } from "zod";

export const CreateMemberSchema = z.object({
  fullName: z.string().trim().min(1, "Họ và tên không được để trống"),
});

export const UpdateMemberSchema = z.object({
  fullName: z.string().trim().min(1, "Họ và tên không được để trống"),
});

export type CreateMemberFormValues = z.infer<typeof CreateMemberSchema>;
export type UpdateMemberFormValues = z.infer<typeof UpdateMemberSchema>;
