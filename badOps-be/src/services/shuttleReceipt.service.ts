import prisma from "../config/prisma";
import { CreateShuttleReceiptDto, UpdateShuttleReceiptDto } from "../schema/shuttle-receipt.schema";

const shuttleReceiptSelect = {
  id: true,
  shuttleId: true,
  tubeQuantity: true,
  tubePrice: true,
  pieceCost: true,
  totalAmount: true,
  importDate: true,
} as const;

export const shuttleReceiptService = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 5);
      const skip = (page - 1) * limit;

      const [total, data] = await Promise.all([
        prisma.shuttleReceipt.count(),
        prisma.shuttleReceipt.findMany({
          select: shuttleReceiptSelect,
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

    return await prisma.shuttleReceipt.findMany({
      select: shuttleReceiptSelect,
      orderBy: { createdAt: "desc" },
    });
  },

  getById: async (id: number) => {
    const shuttleReceipt = await prisma.shuttleReceipt.findUnique({
      select: shuttleReceiptSelect,
      where: { id },
    });

    if (!shuttleReceipt) {
      throw new Error("Hóa đơn không tồn tại");
    }

    return shuttleReceipt;
  },

  create: async (data: CreateShuttleReceiptDto) => {
    return await prisma.$transaction(async (tx) => {
      const shuttle = await tx.shuttle.findUnique({
        where: { id: data.shuttleId },
        select: {
          id: true,
          piecesPerTube: true,
          remainingQuantity: true,
          isDeleted: true,
        },
      });

      if (!shuttle) {
        throw new Error("Loại cầu không tồn tại");
      }

      if (shuttle.isDeleted) {
        throw new Error("Loại cầu đã bị xóa, không thể nhập hàng");
      }

      const tubePrice = Math.round(data.totalAmount / data.tubeQuantity);
      const totalPieces = data.tubeQuantity * shuttle.piecesPerTube;
      const pieceCost = totalPieces > 0 ? Math.round(data.totalAmount / totalPieces) : 0;

      const receipt = await tx.shuttleReceipt.create({
        select: shuttleReceiptSelect,
        data: {
          ...data,
          tubePrice,
          pieceCost,
        },
      });

      await tx.shuttle.update({
        where: { id: data.shuttleId },
        data: {
          remainingQuantity: { increment: totalPieces },
          pieceCostPrice: pieceCost,
        },
      });

      return receipt;
    });
  },

  update: async (id: number, data: UpdateShuttleReceiptDto) => {
    return await prisma.$transaction(async (tx) => {
      const oldReceipt = await tx.shuttleReceipt.findUnique({
        where: { id },
        include: {
          shuttle: {
            select: {
              id: true,
              piecesPerTube: true,
              remainingQuantity: true,
              isDeleted: true,
            },
          },
        },
      });

      if (!oldReceipt) {
        throw new Error("Hóa đơn không tồn tại");
      }

      const { shuttle } = oldReceipt;

      if (shuttle.isDeleted) {
        throw new Error("Loại cầu của hóa đơn này đã bị xóa, không thể cập nhật");
      }

      const oldPieces = oldReceipt.tubeQuantity * shuttle.piecesPerTube;
      const newPieces = data.tubeQuantity * shuttle.piecesPerTube;
      const diffPieces = newPieces - oldPieces;

      if (shuttle.remainingQuantity + diffPieces < 0) {
        throw new Error(`Không thể giảm số lượng nhập. Tồn kho hiện tại (${shuttle.remainingQuantity} quả) không đủ để hoàn tác!`);
      }

      const tubePrice = Math.round(data.totalAmount / data.tubeQuantity);
      const pieceCost = newPieces > 0 ? Math.round(data.totalAmount / newPieces) : 0;

      const updatedReceipt = await tx.shuttleReceipt.update({
        select: shuttleReceiptSelect,
        where: { id },
        data: {
          ...data,
          tubePrice,
          pieceCost,
        },
      });

      await tx.shuttle.update({
        where: { id: shuttle.id },
        data: {
          remainingQuantity: { increment: diffPieces },
          pieceCostPrice: pieceCost,
        },
      });

      return updatedReceipt;
    });
  },
};
