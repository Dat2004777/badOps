import { ShuttleStatus } from "../../schema/shuttle.schema";

export interface ShuttleResponseDto {
  id: number;
  shuttleName: string;
  remainingQuantity: number;
  tubeImportQuantity: number;
  tubeImportPrice: number;
  pieceProfit: number | null;
  piecesPerTube: number;
  pieceCostPrice: number;
  pieceSellPrice: number | null;
  status: ShuttleStatus;
}
