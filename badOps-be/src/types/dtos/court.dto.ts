export type CourtStatus = "IN_USE" | "STOPPED";

export interface CreateCourtDto {
  courtName: string;
  pricePerHour: number;
}

export interface UpdateCourtDto {
  courtName: string;
  pricePerHour: number;
  status: CourtStatus;
}

export interface CourtResponseDto {
  id: number;
  courtName: string;
  pricePerHour: number;
  status: CourtStatus;
}
