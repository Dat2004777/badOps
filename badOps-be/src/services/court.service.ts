import prisma from "../config/prisma";
import { CreateCourtDto, UpdateCourtDto } from "../schema/court.schema";
import { CourtResponseDto } from "../types/dtos/court.dto";
import { toCourtResponse } from "../types/mappers/court.mapper";
import { findActiveById } from "../utils/prisma.utils";

export const courtService = {
  getAll: async (): Promise<CourtResponseDto[]> => {
    const court = await prisma.court.findMany({
      orderBy: { createdAt: "desc" },
    });
    return court.map(toCourtResponse);
  },

  getById: async (id: number): Promise<CourtResponseDto | null> => {
    const court = await findActiveById("court", id);
    return court ? toCourtResponse(court) : null;
  },

  create: async (data: CreateCourtDto): Promise<CourtResponseDto> => {
    const court = await prisma.court.create({
      data,
    });
    return toCourtResponse(court);
  },

  update: async (id: number, data: UpdateCourtDto): Promise<CourtResponseDto | null> => {
    const existing = await findActiveById("court", id);
    if (!existing) return null;

    const court = await prisma.court.update({
      where: { id },
      data,
    });

    return toCourtResponse(court);
  },

  delete: async (id: number): Promise<CourtResponseDto | null> => {
    const existing = await findActiveById("court", id);
    if (!existing) return null;

    const court = await prisma.court.delete({
      where: { id },
    });

    return toCourtResponse(court);
  },
};
