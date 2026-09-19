import prisma from "../config/prisma";
import { CreateShuttleDto, UpdateShuttleDto } from "../schema/shuttle.schema";

const shuttleSelect = {
  id: true,
  shuttleName: true,
  remainingQuantity: true,
  pieceCostPrice: true,
  pieceSellPrice: true,
  status: true,
} as const;

export const shuttleService = {
  getAll: async () => {
    return await prisma.shuttle.findMany({
      select: shuttleSelect,
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });
  },

  getById: async (id: number) => {
    const shuttle = await prisma.shuttle.findUnique({
      select: { ...shuttleSelect, isDeleted: true },
      where: { id },
    });

    if (!shuttle) {
      throw new Error("Loại cầu không tồn tại");
    }

    if (shuttle.isDeleted) {
      throw new Error("Loại cầu đã bị xóa");
    }

    const { isDeleted, ...result } = shuttle;
    return result;
  },

  create: async (data: CreateShuttleDto) => {
    return await prisma.shuttle.create({
      select: shuttleSelect,
      data,
    });
  },

  update: async (id: number, data: UpdateShuttleDto) => {
    await shuttleService.getById(id);

    return await prisma.shuttle.update({
      select: shuttleSelect,
      where: { id },
      data,
    });
  },

  delete: async (id: number) => {
    await shuttleService.getById(id);

    return await prisma.shuttle.update({
      select: shuttleSelect,
      where: { id },
      data: { isDeleted: true },
    });
  },
};
