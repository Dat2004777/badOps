export type ShuttleStatus = "IN_USE" | "STOPPED";

export interface CreateShuttleDto {
  shuttleName: string;
  remainingQuantity: number;
  tubeImportPrice: number;
  pieceCostPrice: number;
  pieceSellPrice?: number;
  piecesPerTube: number;
  status?: ShuttleStatus;
}

export type UpdateShuttleDto = Partial<CreateShuttleDto>;
