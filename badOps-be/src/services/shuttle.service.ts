import prisma from "../config/prisma";
import { CreateShuttleDto, UpdateShuttleDto } from "../schema/shuttle.schema";

const shuttleSelect = {
  id: true,
  shuttleName: true,
  remainingQuantity: true,
  piecesPerTube: true,
  pieceCostPrice: true,
  pieceSellPrice: true,
  status: true,
} as const;

export const shuttleService = {
  getAll: async () => {
    const list = await prisma.shuttle.findMany({
      select: shuttleSelect,
      where: { isDeleted: false },
      orderBy: { createdAt: "desc" },
    });

    return list.map((item) => ({
      ...item,
      profit: (item.pieceSellPrice ?? 0) - (item.pieceCostPrice ?? 0),
    }));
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
    return {
      ...result,
      profit: (result.pieceSellPrice ?? 0) - (result.pieceCostPrice ?? 0),
    };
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
