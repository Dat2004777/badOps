import { Member } from "@prisma/client";
import { MemberResponseDto } from "../dtos";

export const toMemberResponse = (entity: Member): MemberResponseDto => ({
  id: entity.id,
  fullName: entity.fullName,
});
