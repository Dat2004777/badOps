import prisma from "../config/prisma";
import { CreateMemberDto, UpdateMemberDto } from "../schema/member.schema";
import { MemberResponseDto } from "../types/dtos/member.dto";
import { toMemberResponse } from "../types/mappers/member.mapper";
import { findActiveById } from "../utils/prisma.utils";

export const memberService = {
  getAll: async (): Promise<MemberResponseDto[]> => {
    const member = await prisma.member.findMany({
      orderBy: { createdAt: "desc" },
    });
    return member.map(toMemberResponse);
  },

  getById: async (id: number): Promise<MemberResponseDto | null> => {
    const member = await findActiveById("member", id);
    return member ? toMemberResponse(member) : null;
  },

  create: async (data: CreateMemberDto): Promise<MemberResponseDto> => {
    const member = await prisma.member.create({
      data,
    });
    return toMemberResponse(member);
  },

  update: async (id: number, data: UpdateMemberDto): Promise<MemberResponseDto | null> => {
    const existing = await findActiveById("member", id);
    if (!existing) return null;

    const member = await prisma.member.update({
      where: { id },
      data,
    });

    return toMemberResponse(member);
  },

  delete: async (id: number): Promise<MemberResponseDto | null> => {
    const existing = await findActiveById("member", id);
    if (!existing) return null;

    const member = await prisma.member.delete({
      where: { id },
    });
    return toMemberResponse(member);
  },
};
