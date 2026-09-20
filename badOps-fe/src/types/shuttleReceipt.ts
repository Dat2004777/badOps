import { Shuttle } from "./shuttle";

export interface ShuttleReceipt {
  id: number;
  shuttleId: number;
  tubeQuantity: number;
  tubePrice: number;
  pieceCost: number;
  totalAmount: number;
  importDate: string;
  createdAt?: string;
  shuttle?: Shuttle;
}

export interface CreateShuttleReceiptDto {
  shuttleId: number;
  tubeQuantity: number;
  totalAmount: number;
  importDate: string;
}

export interface UpdateShuttleReceiptDto {
  tubeQuantity: number;
  totalAmount: number;
  importDate: string;
}
