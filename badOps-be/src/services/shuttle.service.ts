import prisma from "../config/prisma";
import { CreateShuttleDto, UpdateShuttleDto } from "../schema/shuttle.schema";
import { ShuttleResponseDto } from "../types/dtos/shuttle.dto";
import { toShuttleResponse } from "../types/mappers/shuttle.mapper";
import { findActiveById } from "../utils/prisma.utils";

export const shuttleService = {
  getAll: async (): Promise<ShuttleResponseDto[]> => {
    const shuttle = await prisma.shuttle.findMany({
      orderBy: { createdAt: "desc" },
    });
    return shuttle.map(toShuttleResponse);
  },

  getById: async (id: number): Promise<ShuttleResponseDto | null> => {
    const shuttle = await findActiveById("shuttle", id);
    return shuttle ? toShuttleResponse(shuttle) : null;
  },

  create: async (data: CreateShuttleDto): Promise<ShuttleResponseDto> => {
    const shuttle = await prisma.shuttle.create({
      data: {
        ...data,
        pieceCostPrice: data.pieceCostPrice ?? null,
        pieceSellPrice: data.pieceSellPrice ?? null,
      },
    });

    return toShuttleResponse(shuttle);
  },

  update: async (id: number, data: UpdateShuttleDto): Promise<ShuttleResponseDto | null> => {
    const existing = await findActiveById("shuttle", id);
    if (!existing) return null;

    const shuttle = await prisma.shuttle.update({
      where: { id },
      data: {
        ...data,
        pieceCostPrice: data.pieceCostPrice ?? null,
        pieceSellPrice: data.pieceSellPrice ?? null,
      },
    });

    return toShuttleResponse(shuttle);
  },

  delete: async (id: number): Promise<ShuttleResponseDto | null> => {
    const existing = await findActiveById("shuttle", id);
    if (!existing) return null;

    const shuttle = await prisma.shuttle.delete({
      where: { id },
    });

    return toShuttleResponse(shuttle);
  },
};
