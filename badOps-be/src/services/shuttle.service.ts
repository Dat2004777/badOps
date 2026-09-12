import prisma from "../config/prisma";
import {
  CreateShuttleDto,
  UpdateShuttleDto,
} from "../types";

export const shuttleService = {
  getAll: async () => {
    return await prisma.shuttle.findMany({
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },
  getById: async (id: number) => {
    return await prisma.shuttle.findFirst({
      where: { id, isDeleted: false },
    });
  },
  create: async (data: CreateShuttleDto) => {
    return prisma.shuttle.create({
      data,
    });
  },
  update: async (id: number, data: UpdateShuttleDto) => {
    return prisma.shuttle.update({
      where: { id },
      data,
    });
  },
  delete: async (id: number) => {
    return prisma.shuttle.update({
      where: { id },
      data: { isDeleted: true },
    });
  },
};
