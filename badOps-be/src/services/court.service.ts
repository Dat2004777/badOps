import prisma from "../config/prisma";
import { CreateCourtDto, UpdateCourtDto } from "../schema/court.schema";

const courtSelect = {
  id: true,
  courtName: true,
  pricePerHour: true,
  status: true,
} as const;

export const courtService = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    const where = { isDeleted: false };
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 10);
      const skip = (page - 1) * limit;

      const [total, data] = await Promise.all([
        prisma.court.count({ where }),
        prisma.court.findMany({
          select: courtSelect,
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

    return await prisma.court.findMany({
      select: courtSelect,
      where,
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
