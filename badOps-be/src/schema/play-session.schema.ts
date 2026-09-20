import z from "zod";

export const PlaySessionStatusEnum = z.enum(["UPCOMING", "READY", "IN_PROGRESS", "WAITING_PAYMENT", "COMPLETED", "CANCELLED"]);

export const PlaySessionMemberInputSchema = z
  .object({
    memberId: z.number().int().positive("memberId phải lớn hơn 0").optional(),
    guestName: z.string().trim().min(2, "Tên khách phải có ít nhất 2 ký tự").optional(),
    amount: z.number().int("Tiền chia phải là số nguyên").nonnegative("Tiền chia phải >= 0").optional(),
    isPaid: z.boolean().optional(),
    note: z.string().trim().nullable().optional(),
  })
  .refine((data) => data.memberId !== undefined || (typeof data.guestName === "string" && data.guestName.length > 0), {
    message: "Phải chọn thành viên có sẵn hoặc nhập tên khách",
    path: ["memberId"],
  });

export const SessionShuttleInputSchema = z.object({
  shuttleId: z.number().int().positive(),
  quantity: z.number().int().positive("Số lượng cầu phải > 0"),
});

export const CreatePlaySessionSchema = z
  .object({
    courtId: z.number().int().positive("courtId phải > 0"),
    startTime: z.string("Thời gian bắt đầu là bắt buộc").datetime("Thời gian bắt đầu không đúng định dạng"),
    endTime: z.string("Thời gian kết thúc là bắt buộc").datetime("Thời gian kết thúc không đúng định dạng"),
    totalServiceFee: z.number().int().nonnegative("Tiền dịch vụ phải >= 0"),
    note: z.string().trim().nullable().optional(),
    members: z.array(PlaySessionMemberInputSchema).default([]),
    shuttlesUsed: z.array(SessionShuttleInputSchema).default([]),
  })
  .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: "Thời gian kết thúc phải diễn ra sau thời gian bắt đầu",
    path: ["endTime"],
  });

export const UpdatePlaySessionSchema = z
  .object({
    courtId: z.number().int().positive("courtId phải > 0"),
    startTime: z.string("Thời gian bắt đầu là bắt buộc").datetime("Thời gian bắt đầu không đúng định dạng"),
    endTime: z.string("Thời gian kết thúc là bắt buộc").datetime("Thời gian kết thúc không đúng định dạng"),
    totalServiceFee: z.number().int().nonnegative("Tiền dịch vụ phải >= 0"),
    status: PlaySessionStatusEnum,
    note: z.string().trim().nullable().optional(),
    members: z.array(PlaySessionMemberInputSchema),
    shuttlesUsed: z.array(SessionShuttleInputSchema),
  })
  .refine(
    (data) => {
      if (data.startTime && data.endTime) {
        return new Date(data.endTime) > new Date(data.startTime);
      }
      return true;
    },
    {
      message: "Thời gian kết thúc (endTime) phải diễn ra sau thời gian bắt đầu (startTime)",
      path: ["endTime"],
    },
  );

export type PlaySessionStatus = z.infer<typeof PlaySessionStatusEnum>;
export type CreatePlaySessionDto = z.infer<typeof CreatePlaySessionSchema>;
export type UpdatePlaySessionDto = z.infer<typeof UpdatePlaySessionSchema>;
export type PlaySessionMemberInputDto = z.infer<typeof PlaySessionMemberInputSchema>;
export type SessionShuttleInputDto = z.infer<typeof SessionShuttleInputSchema>;
