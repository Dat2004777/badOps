import { ShuttleStatus } from "../../schema/shuttle.schema";

export interface ShuttleResponseDto {
  id: number;
  shuttleName: string;
  remainingQuantity: number;
  pieceProfit: number | null;
  piecesPerTube: number;
  pieceCostPrice: number | null;
  pieceSellPrice: number | null;
  status: ShuttleStatus;
}
