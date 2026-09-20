import apiClient from "@/lib/axios";
import { Member, CreateMemberDto, UpdateMemberDto } from "@/types/member";

export const memberService = {
  getAll: async (): Promise<Member[]> => {
    const res = await apiClient.get<Member[]>("/members");
    return res.data;
  },

  getById: async (id: number): Promise<Member> => {
    const res = await apiClient.get<Member>(`/members/${id}`);
    return res.data;
  },

  create: async (data: CreateMemberDto): Promise<Member> => {
    const res = await apiClient.post<Member>("/members", data);
    return res.data;
  },

  update: async (id: number, data: UpdateMemberDto): Promise<Member> => {
    const res = await apiClient.put<Member>(`/members/${id}`, data);
    return res.data;
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const res = await apiClient.delete<{ message: string }>(`/members/${id}`);
    return res.data;
  },
};

export default memberService;
