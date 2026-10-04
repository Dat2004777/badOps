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
  getAll: async (params?: { page?: number; limit?: number }) => {
    const where = { isDeleted: false };
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 5);
      const skip = (page - 1) * limit;

      const [total, list] = await Promise.all([
        prisma.shuttle.count({ where }),
        prisma.shuttle.findMany({
          select: shuttleSelect,
          where,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
      ]);

      const data = list.map((item) => ({
        ...item,
        profit: (item.pieceSellPrice ?? 0) - (item.pieceCostPrice ?? 0),
      }));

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

    const list = await prisma.shuttle.findMany({
      select: shuttleSelect,
      where,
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
