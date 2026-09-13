import { Court } from "@prisma/client";
import { CourtResponseDto, CourtStatus } from "../dtos";

export const toCourtResponse = (entity: Court): CourtResponseDto => ({
  id: entity.id,
  courtName: entity.courtName,
  pricePerHour: entity.pricePerHour,
  status: entity.status as CourtStatus,
});
