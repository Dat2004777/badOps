export interface Member {
  id: number;
  fullName: string;
  isDeleted?: boolean;
  createdAt?: string;
  _count?: {
    sessionMembers?: number;
  };
}

export interface CreateMemberDto {
  fullName: string;
}

export interface UpdateMemberDto {
  fullName: string;
}
