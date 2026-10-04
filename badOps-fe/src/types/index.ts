export type SessionStatus =
  | 'UPCOMING'
  | 'READY'
  | 'IN_PROGRESS'
  | 'WAITING_PAYMENT'
  | 'COMPLETED'
  | 'CANCELLED';

export interface Member {
  id: number;
  fullName: string;
  isDeleted?: boolean;
  createdAt?: string;
}

export interface Court {
  id: number;
  courtName: string;
  pricePerHour: number;
  status?: 'IN_USE' | 'STOPPED';
  isDeleted?: boolean;
  createdAt?: string;
}

export interface Shuttle {
  id: number;
  shuttleName: string;
  remainingQuantity: number;
  piecesPerTube: number;
  pieceCostPrice?: number | null;
  pieceSellPrice: number;
  status?: string;
  isDeleted?: boolean;
  createdAt?: string;
}

export interface ShuttleReceipt {
  id: number;
  shuttleId: number;
  shuttleName: string;
  tubeQuantity: number;
  tubePrice: number;
  pieceCost: number;
  totalAmount: number;
  importDate: string;
  createdAt?: string;
}

export interface SessionCourtItem {
  id?: number;
  courtId: number;
  courtName: string;
  pricePerHour: number;
  totalCourtFee: number;
}

export interface SessionShuttleItem {
  id: number;
  shuttleId: number;
  shuttleName: string;
  quantity: number;
  pricePerPiece: number;
  totalPrice: number;
}

export interface SessionMemberItem {
  id: number;
  memberId: number;
  fullName: string;
  amount: number;
  note?: string;
  isPaid: boolean;
  isManual?: boolean;
}

export interface PlaySession {
  id: number;
  startTime: string; // ISO string e.g. "2026-09-27T18:00:00"
  endTime: string;
  totalCourtFee: number;
  totalShuttlecockFee: number;
  totalServiceFee: number;
  grandTotal: number;
  note?: string;
  status: SessionStatus;
  courts: SessionCourtItem[];
  shuttlesUsed: SessionShuttleItem[];
  members: SessionMemberItem[];
  createdAt?: string;
}

export type MainTabType = 'booking' | 'shuttlecock' | 'court' | 'members';
export type ShuttleSubTabType = 'list' | 'receipts';

export interface StatusMeta {
  label: string;
  bg: string;
  text: string;
  border: string;
  dotColor: string;
}
