import prisma from "../config/prisma";
import { CreateMemberDto, UpdateMemberDto } from "../schema/member.schema";

const memberSelect = {
  id: true,
  fullName: true,
} as const;

export const memberService = {
  getAll: async () => {
    return await prisma.member.findMany({
      select: memberSelect,
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },

  getById: async (id: number) => {
    const member = await prisma.member.findUnique({
      select: { ...memberSelect, isDeleted: true },
      where: { id },
    });

    if (!member) {
      throw new Error("Người dùng không tồn tại");
    }

    if (member.isDeleted) {
      throw new Error("Người dùng đã bị xóa");
    }

    const { isDeleted, ...result } = member;
    return result;
  },

  create: async (data: CreateMemberDto) => {
    return await prisma.member.create({
      select: memberSelect,
      data,
    });
  },

  update: async (id: number, data: UpdateMemberDto) => {
    await memberService.getById(id);

    return await prisma.member.update({
      select: memberSelect,
      where: { id },
      data,
    });
  },

  delete: async (id: number) => {
    await memberService.getById(id);

    return await prisma.member.update({
      select: memberSelect,
      where: { id },
      data: { isDeleted: true },
    });
  },
};
