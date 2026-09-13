import { z } from "zod";

export const CreateMemberSchema = z.object({
  fullName: z.string().trim().min(1, "Họ và tên không được để trống"),
});

export const UpdateMemberSchema = z.object({
  fullName: z.string().trim().min(1, "Họ và tên không được để trống"),
});

export type CreateMemberDto = z.infer<typeof CreateMemberSchema>;
export type UpdateMemberDto = z.infer<typeof UpdateMemberSchema>;