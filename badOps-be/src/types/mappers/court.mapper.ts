import { Court } from "@prisma/client";
import { CourtStatus } from "../../schema/court.schema";
import { CourtResponseDto } from "../dtos/court.dto";

export const toCourtResponse = (entity: Court): CourtResponseDto => ({
  id: entity.id,
  courtName: entity.courtName,
  pricePerHour: entity.pricePerHour,
  status: entity.status as CourtStatus,
});
