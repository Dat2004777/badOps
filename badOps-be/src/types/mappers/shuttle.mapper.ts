import { Shuttle } from "@prisma/client";
import { ShuttleResponseDto, ShuttleStatus } from "../dtos";

export const toShuttleResponse = (entity: Shuttle): ShuttleResponseDto => {
  const pieceProfit =
    entity.pieceSellPrice != null && entity.pieceSellPrice != undefined
      ? entity.pieceSellPrice - entity.pieceCostPrice
      : null;

  return {
    id: entity.id,
    shuttleName: entity.shuttleName,
    remainingQuantity: entity.remainingQuantity,
    tubeImportQuantity: entity.tubeImportQuantity,
    tubeImportPrice: entity.tubeImportPrice,
    pieceProfit,
    piecesPerTube: entity.piecesPerTube,
    pieceCostPrice: entity.pieceCostPrice,
    pieceSellPrice: entity.pieceSellPrice,
    status: entity.status as ShuttleStatus,
  };
};
