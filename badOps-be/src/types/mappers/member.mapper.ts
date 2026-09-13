import { Member } from "@prisma/client";
import { MemberResponseDto } from "../dtos/member.dto";

export const toMemberResponse = (entity: Member): MemberResponseDto => ({
  id: entity.id,
  fullName: entity.fullName,
});
