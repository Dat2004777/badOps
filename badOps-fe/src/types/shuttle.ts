export type ShuttleStatus = "IN_USE" | "STOPPED";

export interface Shuttle {
  id: number;
  shuttleName: string;
  remainingQuantity: number;
  piecesPerTube: number;
  pieceCostPrice?: number | null;
  pieceSellPrice?: number | null;
  status: ShuttleStatus;
  isDeleted?: boolean;
  createdAt?: string;
  _count?: {
    receipts?: number;
    sessionShuttles?: number;
  };
}

export interface CreateShuttleDto {
  shuttleName: string;
}

export interface UpdateShuttleDto {
  shuttleName: string;
  pieceSellPrice: number | null;
  status: ShuttleStatus;
}
