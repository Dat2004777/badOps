import { apiClient } from './apiClient';
import { PlaySession, SessionStatus } from '@/types';

export interface PlaySessionCourtInput {
  courtId: number;
  pricePerHour?: number;
}

export interface PlaySessionMemberInput {
  memberId?: number;
  guestName?: string;
  amount?: number;
  isPaid?: boolean;
  isManual?: boolean;
  note?: string | null;
}

export interface SessionShuttleInput {
  shuttleId: number;
  quantity: number;
}

export interface CreatePlaySessionPayload {
  courts: PlaySessionCourtInput[];
  startTime: string; // ISO 8601
  endTime: string; // ISO 8601
  totalServiceFee: number;
  note?: string | null;
  members?: PlaySessionMemberInput[];
  shuttlesUsed?: SessionShuttleInput[];
}

export interface UpdatePlaySessionPayload {
  courts: PlaySessionCourtInput[];
  startTime: string; // ISO 8601
  endTime: string; // ISO 8601
  totalServiceFee: number;
  status: SessionStatus;
  note?: string | null;
  members: PlaySessionMemberInput[];
  shuttlesUsed: SessionShuttleInput[];
}

export function mapBackendPlaySession(raw: any): PlaySession {
  return {
    id: raw.id,
    startTime: raw.startTime,
    endTime: raw.endTime,
    totalCourtFee: raw.totalCourtFee,
    totalShuttlecockFee: raw.totalShuttlecockFee,
    totalServiceFee: raw.totalServiceFee,
    grandTotal: raw.grandTotal,
    note: raw.note || '',
    status: raw.status as SessionStatus,
    createdAt: raw.createdAt,
    courts: (raw.courts || []).map((c: any) => ({
      id: c.id,
      courtId: c.court?.id ?? c.courtId,
      courtName: c.court?.courtName ?? `Sân #${c.courtId}`,
      pricePerHour: c.pricePerHour,
      totalCourtFee: c.totalCourtFee,
    })),
    shuttlesUsed: (raw.shuttlesUsed || []).map((s: any) => ({
      id: s.id,
      shuttleId: s.shuttle?.id ?? s.shuttleId,
      shuttleName: s.shuttle?.shuttleName ?? `Cầu #${s.shuttleId}`,
      quantity: s.quantity,
      pricePerPiece: s.pricePerPiece,
      totalPrice: s.totalPrice,
    })),
    members: (raw.members || []).map((m: any) => ({
      id: m.id,
      memberId: m.member?.id ?? m.memberId,
      fullName: m.member?.fullName ?? `Khách #${m.id}`,
      amount: m.amount,
      note: m.note || '',
      isPaid: Boolean(m.isPaid),
      isManual: Boolean(m.isManual),
    })),
  };
}

export const playSessionApi = {
  getAll: async (params?: { page?: number; limit?: number }): Promise<PlaySession[]> => {
    const res = await apiClient.get<any>('/play-sessions', { params });
    const list = Array.isArray(res.data) ? res.data : (res.data?.data || []);
    return list.map(mapBackendPlaySession);
  },

  getPaginated: async (
    page: number = 1,
    limit: number = 5
  ): Promise<{ data: PlaySession[]; pagination: any }> => {
    const res = await apiClient.get<any>('/play-sessions', { params: { page, limit } });
    if (res.data && Array.isArray(res.data.data)) {
      return {
        data: res.data.data.map(mapBackendPlaySession),
        pagination: res.data.pagination,
      };
    }
    const list = (Array.isArray(res.data) ? res.data : []).map(mapBackendPlaySession);
    return {
      data: list,
      pagination: {
        page,
        limit,
        total: list.length,
        totalPages: Math.ceil(list.length / limit) || 1,
      },
    };
  },

  getById: async (id: number): Promise<PlaySession> => {
    const res = await apiClient.get<any>(`/play-sessions/${id}`);
    return mapBackendPlaySession(res.data);
  },

  create: async (data: CreatePlaySessionPayload): Promise<PlaySession> => {
    const res = await apiClient.post<any>('/play-sessions', data);
    return mapBackendPlaySession(res.data);
  },

  update: async (id: number, data: UpdatePlaySessionPayload): Promise<PlaySession> => {
    const res = await apiClient.put<any>(`/play-sessions/${id}`, data);
    return mapBackendPlaySession(res.data);
  },

  cancel: async (id: number): Promise<PlaySession> => {
    const res = await apiClient.patch<any>(`/play-sessions/${id}`);
    return mapBackendPlaySession(res.data);
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/play-sessions/${id}`);
  },
};
