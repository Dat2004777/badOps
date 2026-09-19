import { ShuttleReceipt } from "@prisma/client";
import { ShuttleReceiptResponseDto } from "../dtos/shuttle-receipt.dto";

export const toShuttleReceiptResponse = (entity: ShuttleReceipt): ShuttleReceiptResponseDto => {
  return {
    id: entity.id,
    shuttleId: entity.shuttleId,
    tubeQuantity: entity.tubeQuantity,
    tubePrice: entity.tubePrice,
    pieceCost: entity.pieceCost,
    totalAmount: entity.totalAmount,
    importDate: entity.importDate,
  };
};
