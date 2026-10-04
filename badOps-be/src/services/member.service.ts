import prisma from "../config/prisma";
import { CreateMemberDto, UpdateMemberDto } from "../schema/member.schema";

const memberSelect = {
  id: true,
  fullName: true,
} as const;

export const memberService = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const where = { isDeleted: false };
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 10);
      const skip = (page - 1) * limit;

      const [total, data] = await Promise.all([
        prisma.member.count({ where }),
        prisma.member.findMany({
          select: memberSelect,
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
      ]);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      };
    }

    return await prisma.member.findMany({
      select: memberSelect,
      where,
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
