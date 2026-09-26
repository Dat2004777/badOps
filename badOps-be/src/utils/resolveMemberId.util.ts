import { Prisma } from "@prisma/client";

// Định nghĩa kiểu input linh hoạt: số, chuỗi hoặc object thành viên từ payload
type MemberInput =
  | number
  | string
  | {
      memberId?: number;
      guestName?: string;
    };

export const resolveMemberId = async (
  tx: Prisma.TransactionClient,
  input: MemberInput
): Promise<number> => {
  // 1. Nếu là number: id thành viên
  if (typeof input === "number") {
    const member = await tx.member.findUnique({
      where: { id: input },
      select: { id: true, isDeleted: true },
    });
    if (!member || member.isDeleted) {
      throw new Error(`Không tìm thấy thành viên với ID: ${input}`);
    }
    return member.id;
  }

  // 2. Nếu là string: tên thành viên / khách vãng lai
  if (typeof input === "string") {
    return await resolveByName(tx, input);
  }

  // 3. Nếu là object { memberId, guestName }
  if (typeof input === "object" && input !== null) {
    if (input.memberId) {
      const member = await tx.member.findUnique({
        where: { id: input.memberId },
        select: { id: true, isDeleted: true },
      });
      if (!member || member.isDeleted) {
        throw new Error(`Không tìm thấy thành viên với ID: ${input.memberId}`);
      }
      return member.id;
    }

    if (input.guestName) {
      return await resolveByName(tx, input.guestName);
    }
  }

  throw new Error("Thông tin thành viên không hợp lệ (cần memberId hoặc guestName)");
};

// Helper chuẩn hóa và xử lý chống trùng tên
const resolveByName = async (
  tx: Prisma.TransactionClient,
  rawName: string
): Promise<number> => {
  const cleanName = rawName.trim().replace(/\s+/g, " ");
  if (!cleanName) {
    throw new Error("Tên thành viên không được để trống");
  }

  // Tìm trong DB xem đã có ai trùng tên chưa (so sánh chữ thường)
  const existingMembers = await tx.member.findMany({
    where: { isDeleted: false },
    select: { id: true, fullName: true },
  });

  const matched = existingMembers.find(
    (m) => m.fullName.trim().toLowerCase() === cleanName.toLowerCase()
  );

  if (matched) {
    return matched.id;
  }

  // Chưa có thì tạo mới ngay trong transaction
  const newMember = await tx.member.create({
    data: { fullName: cleanName },
    select: { id: true },
  });

  return newMember.id;
};

export default resolveMemberId