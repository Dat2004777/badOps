export type ShuttleStatus = "IN_USE" | "STOPPED";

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

export interface CreateShuttleDto {
  shuttleName: string;
  tubeImportQuantity: number;
  tubeImportPrice: number;
}

export interface UpdateShuttleDto {
  shuttleName: string;
  remainingQuantity: number;
  tubeImportQuantity: number;
  tubeImportPrice: number;
  pieceSellPrice?: number | null;
  status: ShuttleStatus;
}
