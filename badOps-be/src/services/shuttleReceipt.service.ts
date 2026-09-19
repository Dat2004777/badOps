import prisma from "../config/prisma";
import { CreateShuttleReceiptDto, UpdateShuttleReceiptDto } from "../schema/shuttle-receipt.schema";
import { ShuttleReceiptResponseDto } from "../types/dtos/shuttle-receipt.dto";
import { toShuttleReceiptResponse } from "../types/mappers/shuttle-receipt.mapper";
import { findActiveById } from "../utils/prisma.utils";

export const shuttleReceiptService = {
  getAll: async (): Promise<ShuttleReceiptResponseDto[]> => {
    const shuttleReceipt = await prisma.shuttleReceipt.findMany({
      orderBy: { createdAt: "desc" },
    });
    return shuttleReceipt.map(toShuttleReceiptResponse);
  },

  getById: async (id: number): Promise<ShuttleReceiptResponseDto | null> => {
    const shuttleReceipt = await findActiveById("shuttleReceipt", id);
    return shuttleReceipt ? toShuttleReceiptResponse(shuttleReceipt) : null;
  },

  create: async (data: CreateShuttleReceiptDto): Promise<ShuttleReceiptResponseDto> => {
    return await prisma.$transaction(async (tx) => {
      const shuttle = await tx.shuttle.findFirst({
        where: { id: data.shuttleId, isDeleted: false },
      });
      
      if (!shuttle) {
        throw new Error("Loại cầu không tồn tại hoặc đã ngừng sử dụng");
      }

      const totalPieces = data.tubeQuantity * shuttle.piecesPerTube;
      const tubePrice = Math.round(data.totalAmount / data.tubeQuantity);
      const pieceCost = Math.round(data.totalAmount / totalPieces);

      const shuttleReceipt = await tx.shuttleReceipt.create({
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

      return toShuttleReceiptResponse(shuttleReceipt);
    });
  },
};
