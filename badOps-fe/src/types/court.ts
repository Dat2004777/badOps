export type CourtStatus = "IN_USE" | "STOPPED";

export interface Court {
  id: number;
  courtName: string;
  pricePerHour: number;
  status: CourtStatus;
  isDeleted?: boolean;
  createdAt?: string;
  _count?: {
    playSessions?: number;
  };
}

export interface CreateCourtDto {
  courtName: string;
  pricePerHour: number;
}

export interface UpdateCourtDto {
  courtName: string;
  pricePerHour: number;
  status: CourtStatus;
}
