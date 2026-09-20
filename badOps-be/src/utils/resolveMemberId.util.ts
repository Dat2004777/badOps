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
    const newGuest = await tx.member.create({
      data: {
        fullName: input.guestName,
      },
      select: { id: true },
    });
    return newGuest.id;
  }

  throw new Error("Thông tin thành viên không hợp lệ");
}

export default resolveMemberId