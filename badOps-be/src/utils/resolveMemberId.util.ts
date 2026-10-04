import { Prisma } from "@prisma/client";
import { PlaySessionMemberInputDto } from "../schema/play-session.schema";

async function resolveMemberId(
  tx: Prisma.TransactionClient,
  input: PlaySessionMemberInputDto
): Promise<number> {
  if (input.memberId) {
    const member = await tx.member.findUnique({
      where: { id: input.memberId },
      select: { id: true, isDeleted: true },
    });

    if (!member) {
      throw new Error("Thành viên không tồn tại");
    }

    if (member.isDeleted) {
      throw new Error("Thành viên đã bị xóa");
    }

    return member.id;
  }

  if (input.guestName) {
    const trimmedName = input.guestName.trim();
    // 1. Kiểm tra xem thành viên đã tồn tại chưa (không phân biệt chữ hoa/thường)
    const existing: Array<{ id: number }> = await tx.$queryRaw`
      SELECT id FROM members 
      WHERE LOWER(full_name) = LOWER(${trimmedName}) AND is_deleted = 0 
      LIMIT 1
    `;

    if (existing && existing.length > 0 && existing[0]?.id) {
      return existing[0].id;
    }

    // 2. Nếu chưa có thì mới tạo thành viên mới
    const newGuest = await tx.member.create({
      data: {
        fullName: trimmedName,
      },
      select: { id: true },
    });
    return newGuest.id;
  }

  throw new Error("Thông tin thành viên không hợp lệ");
}

export default resolveMemberId