import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Court,
  Member,
  PlaySession,
  Shuttle,
  ShuttleReceipt,
  MainTabType,
  ShuttleSubTabType,
  SessionCourtItem,
} from '@/types';
import {
  INITIAL_SESSIONS,
} from '@/utils/initialData';
import { ToastType } from '@/components/ui/toast';
import { memberApi } from '@/services/memberApi';
import { courtApi } from '@/services/courtApi';
import { shuttleApi } from '@/services/shuttleApi';
import { shuttleReceiptApi } from '@/services/shuttleReceiptApi';

interface ToastState {
  message: string | null;
  type: ToastType;
  isVisible: boolean;
}

interface BadOpsContextType {
  // State
  courts: Court[];
  members: Member[];
  shuttles: Shuttle[];
  receipts: ShuttleReceipt[];
  sessions: PlaySession[];
  activeTab: MainTabType;
  shuttleSubTab: ShuttleSubTabType;
  toast: ToastState;

  // Active Modals
  selectedSessionId: number | null;
  isNewSessionModalOpen: boolean;
  editingMemberId: number | 'new' | null;
  editingCourtId: number | 'new' | null;
  editingShuttleId: number | 'new' | null;
  isNewReceiptModalOpen: boolean;

  // Navigation & Toast Actions
  setActiveTab: (tab: MainTabType) => void;
  setShuttleSubTab: (subTab: ShuttleSubTabType) => void;
  showToast: (message: string, type?: ToastType) => void;
  openHeaderAddAction: () => void;

  // Modal Openers / Closers
  openSessionDetail: (id: number) => void;
  closeSessionDetail: () => void;
  openNewSessionModal: () => void;
  closeNewSessionModal: () => void;
  openMemberModal: (id: number | 'new') => void;
  closeMemberModal: () => void;
  openCourtModal: (id: number | 'new') => void;
  closeCourtModal: () => void;
  openShuttleModal: (id: number | 'new') => void;
  closeShuttleModal: () => void;
  openNewReceiptModal: () => void;
  closeNewReceiptModal: () => void;

  // Sessions Actions
  createSession: (data: {
    courtNames: string[];
    date: string;
    startTime: string;
    endTime: string;
    note?: string;
    memberNames: string[];
  }) => void;
  updateSessionNote: (sessionId: number, note: string) => void;
  updateSessionCourtRate: (sessionId: number, courtIndex: number, rate: number) => void;
  addCourtToSession: (sessionId: number, courtName: string) => void;
  removeCourtFromSession: (sessionId: number, courtIndex: number) => void;
  updateSessionServiceFee: (sessionId: number, fee: number) => void;
  addShuttleToSession: (sessionId: number, shuttleName: string, quantity: number) => void;
  updateShuttleUnitPrice: (sessionId: number, shuttleIndex: number, unitPrice: number) => void;
  changeShuttleQuantity: (sessionId: number, shuttleIndex: number, delta: number) => void;
  setShuttleQuantityDirect: (sessionId: number, shuttleIndex: number, quantity: number) => void;
  removeShuttleFromSession: (sessionId: number, shuttleIndex: number) => void;
  addMemberToSession: (sessionId: number, fullName: string, note?: string) => void;
  toggleMemberPaidStatus: (sessionId: number, memberIndex: number) => void;
  updateMemberNoteInSession: (sessionId: number, memberIndex: number, note: string) => void;
  removeMemberFromSession: (sessionId: number, memberIndex: number) => void;
  transitionSessionStatus: (sessionId: number) => void;
  cancelSession: (sessionId: number) => void;

  // Members Actions
  createMember: (fullName: string) => Promise<void>;
  updateMember: (id: number, fullName: string) => Promise<void>;
  deleteMember: (id: number) => Promise<void>;
  refreshMembers: () => Promise<void>;
  isLoadingMembers: boolean;

  // Courts Actions
  createCourt: (courtName: string, pricePerHour: number) => Promise<void>;
  updateCourt: (id: number, courtName: string, pricePerHour: number, status?: 'IN_USE' | 'STOPPED') => Promise<void>;
  deleteCourt: (id: number) => Promise<void>;
  refreshCourts: () => Promise<void>;
  isLoadingCourts: boolean;

  // Shuttles Actions
  createShuttle: (shuttleName: string, sellPrice: number) => Promise<void>;
  updateShuttle: (id: number, shuttleName: string, sellPrice: number, status?: string) => Promise<void>;
  deleteShuttle: (id: number) => Promise<void>;
  refreshShuttles: () => Promise<void>;
  isLoadingShuttles: boolean;

  // Receipts Actions
  createReceipt: (data: {
    shuttleId: number;
    tubeQuantity: number;
    totalAmount: number;
    importDate: string;
  }) => Promise<void>;
  refreshReceipts: () => Promise<void>;
  isLoadingReceipts: boolean;

  // Helper
  getCourtName: (courtId: number) => string;
  getSessionCourtsDisplay: (session: PlaySession) => string;
}

const BadOpsContext = createContext<BadOpsContextType | undefined>(undefined);

function calculateDurationHours(startIso: string, endIso: string): number {
  try {
    const s = new Date(startIso);
    const e = new Date(endIso);
    const sHours = s.getHours() + s.getMinutes() / 60;
    const eHours = e.getHours() + e.getMinutes() / 60;
    let dur = eHours - sHours;
    if (dur <= 0) dur = 2;
    return dur;
  } catch {
    return 2;
  }
}

function recalculateSession(session: PlaySession): PlaySession {
  const dur = calculateDurationHours(session.startTime, session.endTime);

  const updatedCourts: SessionCourtItem[] = (session.courts || []).map((c) => ({
    ...c,
    totalCourtFee: Math.round(dur * c.pricePerHour),
  }));

  const totalCourtFee = updatedCourts.reduce((sum, c) => sum + c.totalCourtFee, 0);
  const shuttleFee = session.shuttlesUsed.reduce((sum, item) => sum + item.totalPrice, 0);
  const grandTotal = totalCourtFee + shuttleFee + session.totalServiceFee;
  const count = session.members.length;
  const splitAmount = count > 0 ? Math.round(grandTotal / count) : 0;

  const updatedMembers = session.members.map((m) => ({
    ...m,
    amount: splitAmount,
  }));

  return {
    ...session,
    courts: updatedCourts,
    totalCourtFee,
    totalShuttlecockFee: shuttleFee,
    grandTotal,
    members: updatedMembers,
  };
}

const STORAGE_PREFIX = 'badops_';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(STORAGE_PREFIX + key);
    if (!item) return fallback;
    const parsed = JSON.parse(item);

    // Migration for sessions if stored with old single-court schema
    if (key === 'sessions' && Array.isArray(parsed)) {
      return parsed.map((s: any) => {
        if (!s.courts || s.courts.length === 0) {
          const cId = s.courtId || 1;
          const rate = s.courtRate || 120000;
          return {
            ...s,
            courts: [
              {
                id: Date.now(),
                courtId: cId,
                courtName: s.courtName || `Sân #${cId}`,
                pricePerHour: rate,
                totalCourtFee: s.totalCourtFee || 220000,
              },
            ],
          };
        }
        return s;
      }) as unknown as T;
    }

    return parsed;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (err) {
    console.error('Failed to save to localStorage:', err);
  }
}

export const BadOpsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courts, setCourts] = useState<Court[]>([]);
  const [isLoadingCourts, setIsLoadingCourts] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [isLoadingShuttles, setIsLoadingShuttles] = useState(false);
  const [receipts, setReceipts] = useState<ShuttleReceipt[]>([]);
  const [isLoadingReceipts, setIsLoadingReceipts] = useState(false);
  const [sessions, setSessions] = useState<PlaySession[]>(() => loadFromStorage('sessions', INITIAL_SESSIONS));

  const [activeTab, setActiveTab] = useState<MainTabType>('booking');
  const [shuttleSubTab, setShuttleSubTab] = useState<ShuttleSubTabType>('list');

  // Modal states
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<number | 'new' | null>(null);
  const [editingCourtId, setEditingCourtId] = useState<number | 'new' | null>(null);
  const [editingShuttleId, setEditingShuttleId] = useState<number | 'new' | null>(null);
  const [isNewReceiptModalOpen, setIsNewReceiptModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<ToastState>({
    message: null,
    type: 'success',
    isVisible: false,
  });

  const refreshMembers = async () => {
    try {
      setIsLoadingMembers(true);
      const data = await memberApi.getAll();
      setMembers(data);
    } catch (err: any) {
      console.error('Lỗi tải thành viên từ BE:', err);
    } finally {
      setIsLoadingMembers(false);
    }
  };

  const refreshCourts = async () => {
    try {
      setIsLoadingCourts(true);
      const data = await courtApi.getAll();
      setCourts(data);
    } catch (err: any) {
      console.error('Lỗi tải danh sách sân từ BE:', err);
    } finally {
      setIsLoadingCourts(false);
    }
  };

  const refreshShuttles = async () => {
    try {
      setIsLoadingShuttles(true);
      const data = await shuttleApi.getAll();
      setShuttles(data);
    } catch (err: any) {
      console.error('Lỗi tải danh sách cầu từ BE:', err);
    } finally {
      setIsLoadingShuttles(false);
    }
  };

  const refreshReceipts = async () => {
    try {
      setIsLoadingReceipts(true);
      const data = await shuttleReceiptApi.getAll();
      setReceipts(data);
    } catch (err: any) {
      console.error('Lỗi tải danh sách phiếu nhập từ BE:', err);
    } finally {
      setIsLoadingReceipts(false);
    }
  };

  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_PREFIX + 'members');
      localStorage.removeItem(STORAGE_PREFIX + 'courts');
      localStorage.removeItem(STORAGE_PREFIX + 'shuttles');
      localStorage.removeItem(STORAGE_PREFIX + 'receipts');
    } catch {}
    refreshMembers();
    refreshCourts();
    refreshShuttles();
    refreshReceipts();
  }, []);

  // Sync to storage
  useEffect(() => saveToStorage('sessions', sessions), [sessions]);

  const showToast = (message: string, type: ToastType = 'success') => {
    setToast({ message, type, isVisible: true });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, isVisible: false }));
    }, 2600);
  };

  const openHeaderAddAction = () => {
    switch (activeTab) {
      case 'members':
        setEditingMemberId('new');
        break;
      case 'court':
        setEditingCourtId('new');
        break;
      case 'shuttlecock':
        if (shuttleSubTab === 'receipts') {
          setIsNewReceiptModalOpen(true);
        } else {
          setEditingShuttleId('new');
        }
        break;
      case 'booking':
      default:
        setIsNewSessionModalOpen(true);
        break;
    }
  };

  const openSessionDetail = (id: number) => setSelectedSessionId(id);
  const closeSessionDetail = () => setSelectedSessionId(null);

  const openNewSessionModal = () => setIsNewSessionModalOpen(true);
  const closeNewSessionModal = () => setIsNewSessionModalOpen(false);

  const openMemberModal = (id: number | 'new') => setEditingMemberId(id);
  const closeMemberModal = () => setEditingMemberId(null);

  const openCourtModal = (id: number | 'new') => setEditingCourtId(id);
  const closeCourtModal = () => setEditingCourtId(null);

  const openShuttleModal = (id: number | 'new') => setEditingShuttleId(id);
  const closeShuttleModal = () => setEditingShuttleId(null);

  const openNewReceiptModal = () => setIsNewReceiptModalOpen(true);
  const closeNewReceiptModal = () => setIsNewReceiptModalOpen(false);

  const getCourtName = (courtId: number) => {
    const court = courts.find((c) => c.id === courtId);
    return court ? court.courtName : `Sân #${courtId}`;
  };

  const getSessionCourtsDisplay = (session: PlaySession): string => {
    if (!session.courts || session.courts.length === 0) return 'Chưa có sân';
    return session.courts.map((c) => c.courtName).join(', ');
  };

  // --- SESSIONS ---
  const createSession = ({
    courtNames,
    date,
    startTime,
    endTime,
    note,
    memberNames,
  }: {
    courtNames: string[];
    date: string;
    startTime: string;
    endTime: string;
    note?: string;
    memberNames: string[];
  }) => {
    const [sH, sM] = startTime.split(':').map(Number);
    const [eH, eM] = endTime.split(':').map(Number);
    let durationHours = eH + eM / 60 - (sH + sM / 60);
    if (durationHours <= 0) durationHours = 2;

    const sessionCourts: SessionCourtItem[] = courtNames.map((name) => {
      let matched = courts.find((c) => c.courtName.toLowerCase() === name.toLowerCase().trim());
      if (!matched) {
        matched = {
          id: Date.now() + Math.random(),
          courtName: name.trim(),
          pricePerHour: 120000,
          status: 'IN_USE',
        };
        setCourts((prev) => [...prev, matched!]);
      }

      const totalFee = Math.round(durationHours * matched.pricePerHour);
      return {
        id: Date.now() + Math.random(),
        courtId: matched.id,
        courtName: matched.courtName,
        pricePerHour: matched.pricePerHour,
        totalCourtFee: totalFee,
      };
    });

    const totalCourtFee = sessionCourts.reduce((sum, c) => sum + c.totalCourtFee, 0);

    const sessionMembers = memberNames.map((name) => {
      const match = members.find((m) => m.fullName.toLowerCase() === name.toLowerCase().trim());
      return {
        id: Date.now() + Math.random(),
        memberId: match ? match.id : Date.now(),
        fullName: name.trim(),
        amount: 0,
        note: '',
        isPaid: false,
      };
    });

    const splitAmount = sessionMembers.length > 0 ? Math.round(totalCourtFee / sessionMembers.length) : 0;
    sessionMembers.forEach((m) => (m.amount = splitAmount));

    const newSession: PlaySession = {
      id: Date.now(),
      startTime: `${date}T${startTime}:00`,
      endTime: `${date}T${endTime}:00`,
      totalCourtFee,
      totalShuttlecockFee: 0,
      totalServiceFee: 0,
      grandTotal: totalCourtFee,
      note: note || '',
      status: 'UPCOMING',
      courts: sessionCourts,
      shuttlesUsed: [],
      members: sessionMembers,
    };

    setSessions((prev) => [newSession, ...prev]);
    setIsNewSessionModalOpen(false);
    showToast(`Đã tạo phiên đánh mới với ${sessionCourts.length} sân!`);
  };

  const updateSessionNote = (sessionId: number, note: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, note } : s))
    );
  };

  const updateSessionCourtRate = (sessionId: number, courtIndex: number, rate: number) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const dur = calculateDurationHours(s.startTime, s.endTime);
        const updatedCourts = [...s.courts];
        const item = updatedCourts[courtIndex];
        if (!item) return s;

        updatedCourts[courtIndex] = {
          ...item,
          pricePerHour: rate,
          totalCourtFee: Math.round(dur * rate),
        };

        return recalculateSession({
          ...s,
          courts: updatedCourts,
        });
      })
    );
    showToast('Đã cập nhật giá sân / giờ!');
  };

  const addCourtToSession = (sessionId: number, courtName: string) => {
    let matched = courts.find((c) => c.courtName.toLowerCase() === courtName.toLowerCase().trim());
    if (!matched) {
      matched = {
        id: Date.now() + Math.random(),
        courtName: courtName.trim(),
        pricePerHour: 120000,
        status: 'IN_USE',
      };
      setCourts((prev) => [...prev, matched!]);
    }

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        if (session.courts.some((c) => c.courtId === matched!.id)) {
          showToast('Sân này đã có trong phiên đánh!', 'error');
          return session;
        }

        const dur = calculateDurationHours(session.startTime, session.endTime);
        const newCourtItem: SessionCourtItem = {
          id: Date.now(),
          courtId: matched!.id,
          courtName: matched!.courtName,
          pricePerHour: matched!.pricePerHour,
          totalCourtFee: Math.round(dur * matched!.pricePerHour),
        };

        const updated = {
          ...session,
          courts: [...session.courts, newCourtItem],
        };
        showToast(`Đã thêm sân "${matched!.courtName}" vào phiên!`);
        return recalculateSession(updated);
      })
    );
  };

  const removeCourtFromSession = (sessionId: number, courtIndex: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        if (session.courts.length <= 1) {
          showToast('Buổi chơi cần ít nhất 1 sân!', 'error');
          return session;
        }

        const removedName = session.courts[courtIndex]?.courtName;
        const updatedCourts = session.courts.filter((_, idx) => idx !== courtIndex);
        showToast(`Đã gỡ sân "${removedName}"!`);
        return recalculateSession({
          ...session,
          courts: updatedCourts,
        });
      })
    );
  };

  const updateSessionServiceFee = (sessionId: number, fee: number) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        const updated = { ...s, totalServiceFee: fee };
        return recalculateSession(updated);
      })
    );
    showToast('Đã cập nhật tiền dịch vụ!');
  };

  const addShuttleToSession = (sessionId: number, shuttleName: string, quantity: number) => {
    const existingDb = shuttles.find(
      (s) => s.shuttleName.toLowerCase() === shuttleName.toLowerCase().trim()
    );
    const shuttleId = existingDb ? existingDb.id : Date.now();
    const sellPrice = existingDb?.pieceSellPrice || 23000;

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;

        const existsInSession = session.shuttlesUsed.find(
          (s) => s.shuttleName.toLowerCase() === shuttleName.toLowerCase().trim()
        );

        let newShuttles;
        if (existsInSession) {
          newShuttles = session.shuttlesUsed.map((s) => {
            if (s.shuttleName.toLowerCase() === shuttleName.toLowerCase().trim()) {
              const newQty = s.quantity + quantity;
              return {
                ...s,
                quantity: newQty,
                totalPrice: newQty * s.pricePerPiece,
              };
            }
            return s;
          });
        } else {
          newShuttles = [
            ...session.shuttlesUsed,
            {
              id: Date.now(),
              shuttleId,
              shuttleName: existingDb ? existingDb.shuttleName : shuttleName.trim(),
              quantity,
              pricePerPiece: sellPrice,
              totalPrice: quantity * sellPrice,
            },
          ];
        }

        return recalculateSession({
          ...session,
          shuttlesUsed: newShuttles,
        });
      })
    );
    showToast(`Đã thêm ${quantity} quả ${shuttleName}!`);
  };

  const updateShuttleUnitPrice = (sessionId: number, shuttleIndex: number, unitPrice: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedShuttles = session.shuttlesUsed.map((s, idx) => {
          if (idx !== shuttleIndex) return s;
          return {
            ...s,
            pricePerPiece: unitPrice,
            totalPrice: s.quantity * unitPrice,
          };
        });
        return recalculateSession({
          ...session,
          shuttlesUsed: updatedShuttles,
        });
      })
    );
    showToast('Đã cập nhật đơn giá cầu!');
  };

  const changeShuttleQuantity = (sessionId: number, shuttleIndex: number, delta: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedShuttles = [...session.shuttlesUsed];
        const item = updatedShuttles[shuttleIndex];
        if (!item) return session;

        const newQty = item.quantity + delta;
        if (newQty <= 0) {
          updatedShuttles.splice(shuttleIndex, 1);
        } else {
          updatedShuttles[shuttleIndex] = {
            ...item,
            quantity: newQty,
            totalPrice: newQty * item.pricePerPiece,
          };
        }
        return recalculateSession({
          ...session,
          shuttlesUsed: updatedShuttles,
        });
      })
    );
  };

  const setShuttleQuantityDirect = (sessionId: number, shuttleIndex: number, quantity: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedShuttles = [...session.shuttlesUsed];
        const item = updatedShuttles[shuttleIndex];
        if (!item) return session;

        if (quantity <= 0) {
          updatedShuttles.splice(shuttleIndex, 1);
        } else {
          updatedShuttles[shuttleIndex] = {
            ...item,
            quantity,
            totalPrice: quantity * item.pricePerPiece,
          };
        }
        return recalculateSession({
          ...session,
          shuttlesUsed: updatedShuttles,
        });
      })
    );
  };

  const removeShuttleFromSession = (sessionId: number, shuttleIndex: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedShuttles = session.shuttlesUsed.filter((_, idx) => idx !== shuttleIndex);
        return recalculateSession({
          ...session,
          shuttlesUsed: updatedShuttles,
        });
      })
    );
    showToast('Đã xóa loại cầu khỏi phiên!');
  };

  const addMemberToSession = (sessionId: number, fullName: string, note?: string) => {
    const existingDb = members.find(
      (m) => m.fullName.toLowerCase() === fullName.toLowerCase().trim()
    );
    const memberId = existingDb ? existingDb.id : Date.now();

    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        if (
          session.members.some(
            (m) => m.fullName.toLowerCase() === fullName.toLowerCase().trim()
          )
        ) {
          return session;
        }

        const newMembers = [
          ...session.members,
          {
            id: Date.now(),
            memberId,
            fullName: fullName.trim(),
            amount: 0,
            note: note || '',
            isPaid: false,
          },
        ];

        return recalculateSession({
          ...session,
          members: newMembers,
        });
      })
    );
    showToast(`Đã thêm "${fullName}" vào phiên!`);
  };

  const toggleMemberPaidStatus = (sessionId: number, memberIndex: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedMembers = session.members.map((m, idx) => {
          if (idx !== memberIndex) return m;
          return { ...m, isPaid: !m.isPaid };
        });
        return { ...session, members: updatedMembers };
      })
    );
  };

  const updateMemberNoteInSession = (sessionId: number, memberIndex: number, note: string) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const updatedMembers = session.members.map((m, idx) => {
          if (idx !== memberIndex) return m;
          return { ...m, note };
        });
        return { ...session, members: updatedMembers };
      })
    );
  };

  const removeMemberFromSession = (sessionId: number, memberIndex: number) => {
    let removedName = '';
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        const removed = session.members[memberIndex];
        if (removed) removedName = removed.fullName;
        const updatedMembers = session.members.filter((_, idx) => idx !== memberIndex);
        return recalculateSession({
          ...session,
          members: updatedMembers,
        });
      })
    );
    if (removedName) showToast(`Đã gỡ "${removedName}" khỏi phiên!`);
  };

  const transitionSessionStatus = (sessionId: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;

        if (session.status === 'UPCOMING' || session.status === 'READY') {
          showToast('Đã bắt đầu phiên đánh!');
          return { ...session, status: 'IN_PROGRESS' };
        } else if (session.status === 'IN_PROGRESS') {
          showToast('Đã kết thúc phiên, chuyển sang chờ thanh toán!');
          return { ...session, status: 'WAITING_PAYMENT' };
        } else if (session.status === 'WAITING_PAYMENT') {
          showToast('Đã chốt thanh toán & hoàn tất phiên!');
          return {
            ...session,
            status: 'COMPLETED',
            members: session.members.map((m) => ({ ...m, isPaid: true })),
          };
        }
        return session;
      })
    );
  };

  const cancelSession = (sessionId: number) => {
    setSessions((prev) =>
      prev.map((session) => {
        if (session.id !== sessionId) return session;
        return { ...session, status: 'CANCELLED' };
      })
    );
    setSelectedSessionId(null);
    showToast('Đã hủy phiên đánh cầu!');
  };

  // --- MEMBERS ---
  const createMember = async (fullName: string) => {
    const trimmed = fullName.trim();
    if (!trimmed) return;
    try {
      const newMember = await memberApi.create(trimmed);
      setMembers((prev) => [newMember, ...prev.filter((m) => m.id !== newMember.id)]);
      setEditingMemberId(null);
      showToast(`Đã thêm thành viên "${newMember.fullName}"!`);
    } catch (err: any) {
      console.error('Error creating member:', err);
      showToast(err.message || 'Lỗi khi tạo thành viên!', 'error');
    }
  };

  const updateMember = async (id: number, fullName: string) => {
    const trimmed = fullName.trim();
    if (!trimmed) return;
    try {
      const updated = await memberApi.update(id, trimmed);
      setMembers((prev) =>
        prev.map((m) => (m.id === id ? updated : m))
      );
      setEditingMemberId(null);
      showToast(`Đã cập nhật tên "${updated.fullName}"!`);
    } catch (err: any) {
      console.error('Error updating member:', err);
      showToast(err.message || 'Lỗi khi cập nhật thành viên!', 'error');
    }
  };

  const deleteMember = async (id: number) => {
    try {
      await memberApi.delete(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setEditingMemberId(null);
      showToast('Đã xóa thành viên!');
    } catch (err: any) {
      console.error('Error deleting member:', err);
      showToast(err.message || 'Lỗi khi xóa thành viên!', 'error');
    }
  };

  // --- COURTS ---
  const createCourt = async (courtName: string, pricePerHour: number) => {
    const trimmed = courtName.trim();
    if (!trimmed || pricePerHour <= 0) return;
    try {
      const newCourt = await courtApi.create(trimmed, pricePerHour);
      setCourts((prev) => [newCourt, ...prev.filter((c) => c.id !== newCourt.id)]);
      setEditingCourtId(null);
      showToast(`Đã thêm sân "${newCourt.courtName}"!`);
    } catch (err: any) {
      console.error('Error creating court:', err);
      showToast(err.message || 'Lỗi khi tạo sân!', 'error');
    }
  };

  const updateCourt = async (
    id: number,
    courtName: string,
    pricePerHour: number,
    status: 'IN_USE' | 'STOPPED' = 'IN_USE'
  ) => {
    const trimmed = courtName.trim();
    if (!trimmed || pricePerHour <= 0) return;
    try {
      const updated = await courtApi.update(id, trimmed, pricePerHour, status);
      setCourts((prev) =>
        prev.map((c) => (c.id === id ? updated : c))
      );
      setEditingCourtId(null);
      showToast(`Đã cập nhật sân "${updated.courtName}"!`);
    } catch (err: any) {
      console.error('Error updating court:', err);
      showToast(err.message || 'Lỗi khi cập nhật sân!', 'error');
    }
  };

  const deleteCourt = async (id: number) => {
    try {
      await courtApi.delete(id);
      setCourts((prev) => prev.filter((c) => c.id !== id));
      setEditingCourtId(null);
      showToast('Đã xóa sân!');
    } catch (err: any) {
      console.error('Error deleting court:', err);
      showToast(err.message || 'Lỗi khi xóa sân!', 'error');
    }
  };

  // --- SHUTTLES ---
  const createShuttle = async (shuttleName: string, sellPrice: number) => {
    const trimmed = shuttleName.trim();
    if (!trimmed || sellPrice <= 0) return;
    try {
      const newShuttle = await shuttleApi.create(trimmed, sellPrice);
      setShuttles((prev) => [newShuttle, ...prev.filter((s) => s.id !== newShuttle.id)]);
      setEditingShuttleId(null);
      showToast(`Đã thêm loại cầu "${newShuttle.shuttleName}"!`);
    } catch (err: any) {
      console.error('Error creating shuttle:', err);
      showToast(err.message || 'Lỗi khi tạo loại cầu!', 'error');
    }
  };

  const updateShuttle = async (
    id: number,
    shuttleName: string,
    sellPrice: number,
    status: string = 'IN_USE'
  ) => {
    const trimmed = shuttleName.trim();
    if (!trimmed || sellPrice <= 0) return;
    try {
      const updated = await shuttleApi.update(id, trimmed, sellPrice, status);
      setShuttles((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updated } : s))
      );
      setEditingShuttleId(null);
      showToast(`Đã cập nhật loại cầu "${updated.shuttleName}"!`);
    } catch (err: any) {
      console.error('Error updating shuttle:', err);
      showToast(err.message || 'Lỗi khi cập nhật loại cầu!', 'error');
    }
  };

  const deleteShuttle = async (id: number) => {
    try {
      await shuttleApi.delete(id);
      setShuttles((prev) => prev.filter((s) => s.id !== id));
      setEditingShuttleId(null);
      showToast('Đã xóa loại cầu!');
    } catch (err: any) {
      console.error('Error deleting shuttle:', err);
      showToast(err.message || 'Lỗi khi xóa loại cầu!', 'error');
    }
  };

  // --- RECEIPTS ---
  const createReceipt = async ({
    shuttleId,
    tubeQuantity,
    totalAmount,
    importDate,
  }: {
    shuttleId: number;
    tubeQuantity: number;
    totalAmount: number;
    importDate: string;
  }) => {
    try {
      const newReceipt = await shuttleReceiptApi.create({
        shuttleId,
        tubeQuantity,
        totalAmount,
        importDate: new Date(importDate).toISOString(),
      });
      setReceipts((prev) => [newReceipt, ...prev]);
      await refreshShuttles();
      setIsNewReceiptModalOpen(false);
      showToast('Đã lưu phiếu nhập cầu!');
    } catch (err: any) {
      console.error('Error creating receipt:', err);
      showToast(err.message || 'Lỗi khi tạo phiếu nhập cầu!', 'error');
      throw err;
    }
  };

  return (
    <BadOpsContext.Provider
      value={{
        courts,
        members,
        shuttles,
        receipts,
        sessions,
        activeTab,
        shuttleSubTab,
        toast,
        selectedSessionId,
        isNewSessionModalOpen,
        editingMemberId,
        editingCourtId,
        editingShuttleId,
        isNewReceiptModalOpen,
        setActiveTab,
        setShuttleSubTab,
        showToast,
        openHeaderAddAction,
        openSessionDetail,
        closeSessionDetail,
        openNewSessionModal,
        closeNewSessionModal,
        openMemberModal,
        closeMemberModal,
        openCourtModal,
        closeCourtModal,
        openShuttleModal,
        closeShuttleModal,
        openNewReceiptModal,
        closeNewReceiptModal,
        createSession,
        updateSessionNote,
        updateSessionCourtRate,
        addCourtToSession,
        removeCourtFromSession,
        updateSessionServiceFee,
        addShuttleToSession,
        updateShuttleUnitPrice,
        changeShuttleQuantity,
        setShuttleQuantityDirect,
        removeShuttleFromSession,
        addMemberToSession,
        toggleMemberPaidStatus,
        updateMemberNoteInSession,
        removeMemberFromSession,
        transitionSessionStatus,
        cancelSession,
        createMember,
        updateMember,
        deleteMember,
        refreshMembers,
        isLoadingMembers,
        createCourt,
        updateCourt,
        deleteCourt,
        refreshCourts,
        isLoadingCourts,
        createShuttle,
        updateShuttle,
        deleteShuttle,
        refreshShuttles,
        isLoadingShuttles,
        createReceipt,
        refreshReceipts,
        isLoadingReceipts,
        getCourtName,
        getSessionCourtsDisplay,
      }}
    >
      {children}
    </BadOpsContext.Provider>
  );
};

export const useBadOps = () => {
  const context = useContext(BadOpsContext);
  if (!context) {
    throw new Error('useBadOps must be used within a BadOpsProvider');
  }
  return context;
};
