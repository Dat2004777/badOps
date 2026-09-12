import prisma from "../config/prisma";
import { CreateCourtDto, UpdateCourtDto } from "../types";

export const courtService = {
  getAll: async () => {
    return prisma.court.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },
  getById: async (id: number) => {
    return prisma.court.findFirst({
      where: { id, isDeleted: false },
    });
  },
  create: async (data: CreateCourtDto) => {
    return prisma.court.create({
      data,
    });
  },
  update: async (id: number, data: UpdateCourtDto) => {
    return prisma.court.update({
      where: { id },
      data,
    });
  },
  delete: async (id: number) => {
    return prisma.court.update({
      where: { id },
      data: { isDeleted: true },
    });
  },
};
