import z from "zod";

export const PlaySessionStatusEnum = z.enum(["UPCOMING", "READY", "IN_PROGRESS", "WAITING_PAYMENT", "COMPLETED", "CANCELLED"]);

export const PlaySessionMemberInputSchema = z
  .object({
    memberId: z.number().int().positive("memberId phải lớn hơn 0").optional(),
    guestName: z.string().trim().min(2, "Tên khách phải có ít nhất 2 ký tự").optional(),
    amount: z.number().int("Tiền chia phải là số nguyên").nonnegative("Tiền chia phải >= 0").optional(),
    isPaid: z.boolean().optional(),
    isManual: z.boolean().optional(),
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

export const PlaySessionCourtInputSchema = z.object({
  courtId: z.number().int().positive("courtId phải lớn hơn 0"),
  pricePerHour: z.number().int().nonnegative("Đơn giá sân phải >= 0").max(2147483647, "Đơn giá không được vượt quá 2 tỷ").optional(),
});

export const PlaySessionCourtItemSchema = z.union([
  PlaySessionCourtInputSchema,
  z.number().int().positive().transform((courtId) => ({ courtId, pricePerHour: undefined })),
]);

export const CreatePlaySessionSchema = z
  .object({
    courts: z.array(PlaySessionCourtItemSchema).min(1, "Phải chọn ít nhất 1 sân").optional(),
    courtId: z.number().int().positive("courtId phải > 0").optional(), // Hỗ trợ backward compatibility
    startTime: z.string("Thời gian bắt đầu là bắt buộc").datetime("Thời gian bắt đầu không đúng định dạng"),
    endTime: z.string("Thời gian kết thúc là bắt buộc").datetime("Thời gian kết thúc không đúng định dạng"),
    totalServiceFee: z.number().int().nonnegative("Tiền dịch vụ phải >= 0").max(2147483647, "Tiền dịch vụ không được vượt quá 2 tỷ"),
    note: z.string().trim().nullable().optional(),
    members: z.array(PlaySessionMemberInputSchema).default([]),
    shuttlesUsed: z.array(SessionShuttleInputSchema).default([]),
  })
  .refine(
    (data) => (data.courts && data.courts.length > 0) || data.courtId !== undefined,
    {
      message: "Phải chọn ít nhất 1 sân cho buổi chơi",
      path: ["courts"],
    }
  )
  .transform((data) => {
    let finalCourts = data.courts || [];
    if (finalCourts.length === 0 && data.courtId) {
      finalCourts = [{ courtId: data.courtId, pricePerHour: undefined }];
    }
    return {
      ...data,
      courts: finalCourts,
    };
  })
  .refine((data) => new Date(data.endTime) > new Date(data.startTime), {
    message: "Thời gian kết thúc phải diễn ra sau thời gian bắt đầu",
    path: ["endTime"],
  });

export const UpdatePlaySessionSchema = z
  .object({
    courts: z.array(PlaySessionCourtItemSchema).min(1, "Phải chọn ít nhất 1 sân").optional(),
    courtId: z.number().int().positive().optional(),
    startTime: z.string("Thời gian bắt đầu là bắt buộc").datetime("Thời gian bắt đầu không đúng định dạng"),
    endTime: z.string("Thời gian kết thúc là bắt buộc").datetime("Thời gian kết thúc không đúng định dạng"),
    totalServiceFee: z.number().int().nonnegative("Tiền dịch vụ phải >= 0"),
    status: PlaySessionStatusEnum,
    note: z.string().trim().nullable().optional(),
    members: z.array(PlaySessionMemberInputSchema),
    shuttlesUsed: z.array(SessionShuttleInputSchema),
  })
  .refine(
    (data) => (data.courts && data.courts.length > 0) || data.courtId !== undefined,
    {
      message: "Phải chọn ít nhất 1 sân cho buổi chơi",
      path: ["courts"],
    }
  )
  .transform((data) => {
    let finalCourts = data.courts || [];
    if (finalCourts.length === 0 && data.courtId) {
      finalCourts = [{ courtId: data.courtId, pricePerHour: undefined }];
    }
    return {
      ...data,
      courts: finalCourts,
    };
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
export type PlaySessionCourtInputDto = z.infer<typeof PlaySessionCourtInputSchema>;
export type CreatePlaySessionDto = z.infer<typeof CreatePlaySessionSchema>;
export type UpdatePlaySessionDto = z.infer<typeof UpdatePlaySessionSchema>;
export type PlaySessionMemberInputDto = z.infer<typeof PlaySessionMemberInputSchema>;
export type SessionShuttleInputDto = z.infer<typeof SessionShuttleInputSchema>;
