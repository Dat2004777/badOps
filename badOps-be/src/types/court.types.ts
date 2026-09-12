export type CourtStatus = "IN_USE" | "STOPPED";

export interface CreateCourtDto {
  courtName: string;
  pricePerHour: number;
  status?: CourtStatus;
}

export type UpdateCourtDto = Partial<CreateCourtDto>;
