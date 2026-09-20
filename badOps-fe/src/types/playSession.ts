export type SessionStatus = 
  | "UPCOMING" 
  | "READY" 
  | "IN_PROGRESS" 
  | "WAITING_PAYMENT" 
  | "COMPLETED" 
  | "CANCELLED";

export interface CourtSnapshot {
  id: number;
  courtName: string;
  pricePerHour: number;
}

export interface MemberSnapshot {
  id: number;
  fullName: string;
}

export interface PlaySessionMemberItem {
  id?: number;
  memberId?: number;
  member?: MemberSnapshot;
  amount: number;
  isPaid: boolean;
  note?: string | null;
}

export interface ShuttleSnapshot {
  id: number;
  shuttleName: string;
  pieceSellPrice?: number;
}

export interface SessionShuttleItem {
  id?: number;
  shuttleId?: number;
  shuttle?: ShuttleSnapshot;
  quantity: number;
  pricePerPiece?: number;
  totalPrice?: number;
}

export interface PlaySession {
  id: number;
  courtId: number;
  court?: CourtSnapshot;
  startTime: string;
  endTime: string;
  totalCourtFee: number;
  totalShuttlecockFee: number;
  totalServiceFee: number;
  grandTotal: number;
  note?: string | null;
  status: SessionStatus;
  createdAt?: string;
  members: PlaySessionMemberItem[];
  shuttlesUsed: SessionShuttleItem[];
}

export interface UpdatePlaySessionPayload {
  courtId: number;
  startTime: string;
  endTime: string;
  totalServiceFee: number;
  note?: string | null;
  status: SessionStatus;
  members: {
    memberId: number;
    amount: number;
    isPaid: boolean;
    note?: string | null;
  }[];
  shuttlesUsed: {
    shuttleId: number;
    quantity: number;
  }[];
}

export interface CreatePlaySessionPayload {
  courtId: number;
  startTime: string;
  endTime: string;
  totalServiceFee?: number;
  note?: string | null;
  members: {
    memberId?: number;
    fullName?: string;
    amount?: number;
    isPaid?: boolean;
    note?: string | null;
  }[];
  shuttlesUsed: {
    shuttleId: number;
    quantity: number;
  }[];
}

export interface StatusConfig {
  label: string;
  shortLabel: string;
  badgeClass: string;
  borderClass: string;
  dotClass: string;
  barColor: string;
}

export const STATUS_CONFIG: Record<SessionStatus, StatusConfig> = {
  UPCOMING: {
    label: "Sắp diễn ra",
    shortLabel: "Sắp tới",
    badgeClass: "bg-blue-50 text-blue-700 border-blue-200",
    borderClass: "border-blue-200/80",
    dotClass: "bg-blue-500",
    barColor: "bg-blue-500",
  },
  READY: {
    label: "Sẵn sàng",
    shortLabel: "Sẵn sàng",
    badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    borderClass: "border-amber-200/80",
    dotClass: "bg-amber-500",
    barColor: "bg-amber-500",
  },
  IN_PROGRESS: {
    label: "Đang diễn ra",
    shortLabel: "Đang chơi",
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200 animate-pulse",
    borderClass: "border-emerald-300 shadow-emerald-100",
    dotClass: "bg-emerald-500 animate-ping",
    barColor: "bg-emerald-500",
  },
  WAITING_PAYMENT: {
    label: "Chờ thu tiền",
    shortLabel: "Chờ thu",
    badgeClass: "bg-purple-50 text-purple-700 border-purple-200",
    borderClass: "border-purple-200/80",
    dotClass: "bg-purple-500",
    barColor: "bg-purple-500",
  },
  COMPLETED: {
    label: "Đã hoàn tất",
    shortLabel: "Hoàn tất",
    badgeClass: "bg-slate-100 text-slate-800 border-slate-300",
    borderClass: "border-slate-200",
    dotClass: "bg-slate-500",
    barColor: "bg-slate-500",
  },
  CANCELLED: {
    label: "Đã hủy bỏ",
    shortLabel: "Đã hủy",
    badgeClass: "bg-rose-50 text-rose-700 border-rose-200",
    borderClass: "border-rose-200/80",
    dotClass: "bg-rose-500",
    barColor: "bg-rose-400",
  },
};

export interface StatusMetricItem {
  status: SessionStatus;
  count: number;
  percentage: number;
}
