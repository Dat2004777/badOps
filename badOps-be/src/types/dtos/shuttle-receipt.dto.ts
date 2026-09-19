export interface ShuttleReceiptResponseDto {
  id: number;
  shuttleId: number;
  tubeQuantity: number;
  tubePrice: number;
  pieceCost: number;
  totalAmount: number;
  importDate: Date;
}
