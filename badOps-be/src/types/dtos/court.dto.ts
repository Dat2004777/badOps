import { CourtStatus } from "../../schema/court.schema";

export interface CourtResponseDto {
  id: number;
  courtName: string;
  pricePerHour: number;
  status: CourtStatus;
}
