import prisma from "../config/prisma";
import { CreateCourtDto, UpdateCourtDto } from "../schema/court.schema";

const courtSelect = {
  id: true,
  courtName: true,
  pricePerHour: true,
  status: true,
} as const;

export const courtService = {
  getAll: async () => {
    return await prisma.court.findMany({
      select: courtSelect,
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },

  getById: async (id: number) => {
    const court = await prisma.court.findUnique({
      select: { ...courtSelect, isDeleted: true },
      where: { id },
    });

    if (!court) {
      throw new Error("Sân cầu không tồn tại");
    }

    if (court.isDeleted) {
      throw new Error("Sân cầu đã bị xóa");
    }

    const { isDeleted, ...result } = court;
    return result;
  },

  create: async (data: CreateCourtDto) => {
    return await prisma.court.create({
      select: courtSelect,
      data,
    });
  },

  update: async (id: number, data: UpdateCourtDto) => {
    await courtService.getById(id);

    return await prisma.court.update({
      select: courtSelect,
      where: { id },
      data,
    });
  },

  delete: async (id: number) => {
    await courtService.getById(id);

    return await prisma.court.update({
      select: courtSelect,
      where: { id },
      data: { isDeleted: true },
    });
  },
};
