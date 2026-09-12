import prisma from "../config/prisma";
import { CreateMemberDto, UpdateMemberDto } from "../types";

export const memberService = {
  getAll: async () => {
    return prisma.member.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },
  getById: async (id: number) => {
    return prisma.member.findFirst({
      where: { id, isDeleted: false },
    });
  },
  create: async (data: CreateMemberDto) => {
    return prisma.member.create({
      data,
    });
  },
  update: async (id: number, data: UpdateMemberDto) => {
    return prisma.member.update({
      where: { id },
      data,
    });
  },
  delete: async (id: number) => {
    return prisma.member.update({
      where: { id },
      data: { isDeleted: true },
    });
  },
};
