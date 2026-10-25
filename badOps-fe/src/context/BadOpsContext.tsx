import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  Court,
  Member,
  PlaySession,
  Shuttle,
  ShuttleReceipt,
  MainTabType,
  ShuttleSubTabType,
  SessionCourtItem,
  SessionStatus,
  FinancialSummaryData,
  ShuttleStatsData,
  TimeRangeFilter,
  RealtimeAlertsData,
  ShuttleAudit,
} from '@/types';

import { ToastType } from '@/components/ui/toast';
import { memberApi } from '@/services/memberApi';
import { courtApi } from '@/services/courtApi';
import { shuttleApi } from '@/services/shuttleApi';
import { shuttleReceiptApi } from '@/services/shuttleReceiptApi';
import { shuttleAuditApi } from '@/services/shuttleAuditApi';
import { playSessionApi, UpdatePlaySessionPayload } from '@/services/playSessionApi';
import { analyticsApi } from '@/services/analyticsApi';
import { calculateDurationHours } from '@/utils/formatters';

export interface SessionDetailSavePayload {
  note?: string;
  totalServiceFee?: number;
  courtRates?: number[];
  shuttleUpdates?: { quantity: number; pricePerPiece: number }[];
  memberNotes?: Record<number, string>;
  memberAllocations?: Array<{ amount: number; isManual: boolean; isPaid?: boolean }>;
}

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
  isStockAuditModalOpen: boolean;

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
  openStockAuditModal: () => void;
  closeStockAuditModal: () => void;

  // Sessions Actions
  createSession: (data: {
    courts?: Array<{ courtId: number; courtName: string; pricePerHour: number }>;
    courtNames?: string[];
    date: string;
    startTime: string;
    endTime: string;
    note?: string;
    totalServiceFee?: number;
    members?: Array<{
      memberId?: number;
      guestName?: string;
      fullName: string;
      amount?: number;
      isPaid?: boolean;
      note?: string;
    }>;
    memberNames?: string[];
    shuttlesUsed?: Array<{
      shuttleId: number;
      shuttleName?: string;
      quantity: number;
      pricePerPiece?: number;
    }>;
  }) => Promise<PlaySession | undefined>;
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
  transitionSessionStatus: (sessionId: number, sessionUpdates?: Partial<PlaySession>) => Promise<boolean>;
  cancelSession: (sessionId: number) => void;
  deleteSession: (sessionId: number) => Promise<void>;
  saveSessionDetail: (sessionId: number, payload: SessionDetailSavePayload) => Promise<boolean>;
  refreshSessions: () => Promise<void>;
  isLoadingSessions: boolean;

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

  // Stock Audits
  audits: ShuttleAudit[];
  isLoadingAudits: boolean;
  refreshAudits: (silent?: boolean) => Promise<void>;
  createAudit: (data: {
    shuttleId: number;
    adjustmentType: 'INCREASE' | 'DECREASE';
    quantityChanged: number;
  }) => Promise<void>;

  // Helper
  getCourtName: (courtId: number) => string;
  getSessionCourtsDisplay: (session: PlaySession) => string;

  // Financial Subtab Cache
  getCachedFinancial: (timeRange: TimeRangeFilter, targetDate: Date | string) => FinancialSummaryData | undefined;
  setCachedFinancial: (timeRange: TimeRangeFilter, targetDate: Date | string, data: FinancialSummaryData) => void;
  getCachedShuttleStats: (timeRange: TimeRangeFilter, targetDate: Date | string) => ShuttleStatsData | undefined;
  setCachedShuttleStats: (timeRange: TimeRangeFilter, targetDate: Date | string, data: ShuttleStatsData) => void;
  invalidateFinancialCache: () => void;

  // Realtime Alerts Cache (Dashboard Subtabs: Phiên & Cầu, Công nợ)
  realtimeAlerts: RealtimeAlertsData | null;
  isLoadingRealtimeAlerts: boolean;
  refreshRealtimeAlerts: (silent?: boolean) => Promise<void>;
}

export const getPeriodCacheKey = (range: TimeRangeFilter, targetDate: Date | string): string => {
  const d = new Date(targetDate);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const date = d.getDate();

  switch (range) {
    case 'month':
      return `month_${year}-${month}`;
    case 'year':
      return `year_${year}`;
    case 'all':
      return 'all';
    case 'day':
    default:
      return `day_${year}-${month}-${date}`;
  }
};

const BadOpsContext = createContext<BadOpsContextType | undefined>(undefined);

function recalculateSession(session: PlaySession): PlaySession {
  const dur = calculateDurationHours(session.startTime, session.endTime);

  const updatedCourts: SessionCourtItem[] = (session.courts || []).map((c) => ({
    ...c,
    totalCourtFee: Math.round(dur * c.pricePerHour),
  }));

  const totalCourtFee = updatedCourts.reduce((sum, c) => sum + c.totalCourtFee, 0);
  const shuttleFee = (session.shuttlesUsed || []).reduce((sum, item) => sum + item.totalPrice, 0);
  const grandTotal = totalCourtFee + shuttleFee + (session.totalServiceFee || 0);
  const count = (session.members || []).length;

  const hasManual = (session.members || []).some((m) => m.isManual);

  let updatedMembers = session.members || [];
  if (!hasManual && count > 0) {
    const autoShare = Math.ceil(grandTotal / count / 1000) * 1000;
    updatedMembers = (session.members || []).map((m) => ({
      ...m,
      amount: autoShare,
      isManual: false,
    }));
  }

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

export const BadOpsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courts, setCourts] = useState<Court[]>([]);
  const [isLoadingCourts, setIsLoadingCourts] = useState(false);
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoadingMembers, setIsLoadingMembers] = useState(false);
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [isLoadingShuttles, setIsLoadingShuttles] = useState(false);
  const [receipts, setReceipts] = useState<ShuttleReceipt[]>([]);
  const [isLoadingReceipts, setIsLoadingReceipts] = useState(false);
  const [audits, setAudits] = useState<ShuttleAudit[]>([]);
  const [isLoadingAudits, setIsLoadingAudits] = useState(false);
  const [sessions, setSessions] = useState<PlaySession[]>([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);

  const [activeTab, setActiveTab] = useState<MainTabType>('dashboard');
  const [shuttleSubTab, setShuttleSubTab] = useState<ShuttleSubTabType>('list');

  // Modal states
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  const [isNewSessionModalOpen, setIsNewSessionModalOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<number | 'new' | null>(null);
  const [editingCourtId, setEditingCourtId] = useState<number | 'new' | null>(null);
  const [editingShuttleId, setEditingShuttleId] = useState<number | 'new' | null>(null);
  const [isNewReceiptModalOpen, setIsNewReceiptModalOpen] = useState(false);
  const [isStockAuditModalOpen, setIsStockAuditModalOpen] = useState(false);

  // Toast
  const [toast, setToast] = useState<ToastState>({
    message: null,
    type: 'success',
    isVisible: false,
  });

  const loadedEntitiesRef = useRef({
    members: false,
    courts: false,
    shuttles: false,
    receipts: false,
    audits: false,
    sessions: false,
  });

  // Financial & Shuttle Stats in-memory cache
  const financialCacheRef = useRef<Map<string, FinancialSummaryData>>(new Map());
  const shuttleStatsCacheRef = useRef<Map<string, ShuttleStatsData>>(new Map());

  const getCachedFinancial = useCallback((timeRange: TimeRangeFilter, targetDate: Date | string) => {
    const key = getPeriodCacheKey(timeRange, targetDate);
    return financialCacheRef.current.get(key);
  }, []);

  const setCachedFinancial = useCallback((timeRange: TimeRangeFilter, targetDate: Date | string, data: FinancialSummaryData) => {
    const key = getPeriodCacheKey(timeRange, targetDate);
    financialCacheRef.current.set(key, data);
  }, []);

  const getCachedShuttleStats = useCallback((timeRange: TimeRangeFilter, targetDate: Date | string) => {
    const key = getPeriodCacheKey(timeRange, targetDate);
    return shuttleStatsCacheRef.current.get(key);
  }, []);

  const setCachedShuttleStats = useCallback((timeRange: TimeRangeFilter, targetDate: Date | string, data: ShuttleStatsData) => {
    const key = getPeriodCacheKey(timeRange, targetDate);
    shuttleStatsCacheRef.current.set(key, data);
  }, []);

  const invalidateFinancialCache = useCallback(() => {
    financialCacheRef.current.clear();
    shuttleStatsCacheRef.current.clear();
  }, []);

  // Realtime Alerts SWR Cache
  const [realtimeAlerts, setRealtimeAlerts] = useState<RealtimeAlertsData | null>(null);
  const [isLoadingRealtimeAlerts, setIsLoadingRealtimeAlerts] = useState(false);
  const realtimeAlertsRef = useRef<RealtimeAlertsData | null>(null);

  const refreshRealtimeAlerts = useCallback(async (silent = false) => {
    try {
      if (!silent && !realtimeAlertsRef.current) {
        setIsLoadingRealtimeAlerts(true);
      }
      const data = await analyticsApi.getRealtimeAlerts();
      realtimeAlertsRef.current = data;
      setRealtimeAlerts(data);
    } catch (err: any) {
      console.error('Lỗi tải realtime alerts từ BE:', err);
    } finally {
      setIsLoadingRealtimeAlerts(false);
    }
  }, []);

  const refreshMembers = useCallback(async () => {
    try {
      setIsLoadingMembers(true);
      const data = await memberApi.getAll();
      setMembers(data);
      loadedEntitiesRef.current.members = true;
    } catch (err: any) {
      console.error('Lỗi tải thành viên từ BE:', err);
    } finally {
      setIsLoadingMembers(false);
    }
  }, []);

  const refreshCourts = useCallback(async () => {
    try {
      setIsLoadingCourts(true);
      const data = await courtApi.getAll();
      setCourts(data);
      loadedEntitiesRef.current.courts = true;
    } catch (err: any) {
      console.error('Lỗi tải danh sách sân từ BE:', err);
    } finally {
      setIsLoadingCourts(false);
    }
  }, []);

  const refreshShuttles = useCallback(async () => {
    try {
      setIsLoadingShuttles(true);
      const data = await shuttleApi.getAll();
      setShuttles(data);
      loadedEntitiesRef.current.shuttles = true;
    } catch (err: any) {
      console.error('Lỗi tải danh sách cầu từ BE:', err);
    } finally {
      setIsLoadingShuttles(false);
    }
  }, []);

  const refreshReceipts = useCallback(async () => {
    try {
      setIsLoadingReceipts(true);
      const data = await shuttleReceiptApi.getAll();
      setReceipts(data);
      loadedEntitiesRef.current.receipts = true;
    } catch (err: any) {
      console.error('Lỗi tải danh sách phiếu nhập từ BE:', err);
    } finally {
      setIsLoadingReceipts(false);
    }
  }, []);

  const refreshAudits = useCallback(async (silent = false) => {
    try {
      if (!silent && !loadedEntitiesRef.current.audits) {
        setIsLoadingAudits(true);
      }
      const data = await shuttleAuditApi.getAll();
      setAudits(data);
      loadedEntitiesRef.current.audits = true;
    } catch (err: any) {
      console.error('Lỗi tải lịch sử kiểm kho từ BE:', err);
    } finally {
      setIsLoadingAudits(false);
    }
  }, []);

  const refreshSessions = useCallback(async () => {
    try {
      setIsLoadingSessions(true);
      const data = await playSessionApi.getAll();
      const sortedData = data.sort(
        (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
      );
      setSessions(sortedData);
      loadedEntitiesRef.current.sessions = true;
    } catch (err: any) {
      console.error('Lỗi tải danh sách phiên đánh từ BE:', err);
    } finally {
      setIsLoadingSessions(false);
    }
  }, []);

  // Lazy loaders: fetch on-demand only when not yet loaded
  const ensureMembersLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.members) {
      refreshMembers();
    }
  }, [refreshMembers]);

  const ensureCourtsLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.courts) {
      refreshCourts();
    }
  }, [refreshCourts]);

  const ensureShuttlesLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.shuttles) {
      refreshShuttles();
    }
  }, [refreshShuttles]);

  const ensureReceiptsLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.receipts) {
      refreshReceipts();
    }
  }, [refreshReceipts]);

  const ensureAuditsLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.audits) {
      refreshAudits();
    } else {
      refreshAudits(true);
    }
  }, [refreshAudits]);

  const ensureSessionsLoaded = useCallback(() => {
    if (!loadedEntitiesRef.current.sessions) {
      refreshSessions();
    }
  }, [refreshSessions]);

  // Clean old storage artifacts on initial boot
  useEffect(() => {
    try {
      localStorage.removeItem(STORAGE_PREFIX + 'members');
      localStorage.removeItem(STORAGE_PREFIX + 'courts');
      localStorage.removeItem(STORAGE_PREFIX + 'shuttles');
      localStorage.removeItem(STORAGE_PREFIX + 'receipts');
      localStorage.removeItem(STORAGE_PREFIX + 'sessions');
    } catch {}
  }, []);

  // Lazy-load APIs based on active tab
  useEffect(() => {
    switch (activeTab) {
      case 'booking':
        ensureSessionsLoaded();
        ensureCourtsLoaded();
        ensureMembersLoaded();
        ensureShuttlesLoaded();
        break;
      case 'shuttlecock':
        ensureShuttlesLoaded();
        if (shuttleSubTab === 'receipts') {
          ensureReceiptsLoaded();
        } else if (shuttleSubTab === 'audit') {
          ensureAuditsLoaded();
        }
        break;
      case 'court':
        ensureCourtsLoaded();
        break;
      case 'members':
        ensureMembersLoaded();
        break;
      case 'dashboard':
      default:
        // Dashboard realtime alerts: SWR (silent if already cached, spinner only on initial cold boot)
        refreshRealtimeAlerts(realtimeAlertsRef.current !== null);
        break;
    }
  }, [
    activeTab,
    shuttleSubTab,
    ensureSessionsLoaded,
    ensureCourtsLoaded,
    ensureMembersLoaded,
    ensureShuttlesLoaded,
    ensureReceiptsLoaded,
    refreshRealtimeAlerts,
  ]);

  // Lazy-load APIs when modals are opened on-demand
  useEffect(() => {
    if (selectedSessionId !== null || isNewSessionModalOpen) {
      ensureSessionsLoaded();
      ensureCourtsLoaded();
      ensureMembersLoaded();
      ensureShuttlesLoaded();
    }
    if (editingMemberId !== null) {
      ensureMembersLoaded();
    }
    if (editingCourtId !== null) {
      ensureCourtsLoaded();
    }
    if (editingShuttleId !== null) {
      ensureShuttlesLoaded();
    }
    if (isNewReceiptModalOpen) {
      ensureShuttlesLoaded();
      ensureReceiptsLoaded();
    }
    if (isStockAuditModalOpen) {
      ensureShuttlesLoaded();
      ensureAuditsLoaded();
    }
  }, [
    selectedSessionId,
    isNewSessionModalOpen,
    editingMemberId,
    editingCourtId,
    editingShuttleId,
    isNewReceiptModalOpen,
    isStockAuditModalOpen,
    ensureSessionsLoaded,
    ensureCourtsLoaded,
    ensureMembersLoaded,
    ensureShuttlesLoaded,
    ensureReceiptsLoaded,
    ensureAuditsLoaded,
  ]);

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
        } else if (shuttleSubTab === 'audit') {
          setIsStockAuditModalOpen(true);
        } else {
          setEditingShuttleId('new');
        }
        break;
      case 'dashboard':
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

  const openStockAuditModal = () => setIsStockAuditModalOpen(true);
  const closeStockAuditModal = () => setIsStockAuditModalOpen(false);

  const getCourtName = (courtId: number) => {
    const court = courts.find((c) => c.id === courtId);
    return court ? court.courtName : `Sân #${courtId}`;
  };

  const getSessionCourtsDisplay = (session: PlaySession): string => {
    if (!session.courts || session.courts.length === 0) return 'Chưa có sân';
    return session.courts.map((c) => c.courtName).join(', ');
  };

  // --- SESSIONS ---
  const syncSessionToBackend = async (sessionToSync: PlaySession): Promise<PlaySession | null> => {
    try {
      const payload: UpdatePlaySessionPayload = {
        courts: sessionToSync.courts.map((c) => ({
          courtId: c.courtId,
          pricePerHour: c.pricePerHour,
        })),
        startTime: new Date(sessionToSync.startTime).toISOString(),
        endTime: new Date(sessionToSync.endTime).toISOString(),
        totalServiceFee: sessionToSync.totalServiceFee,
        status: sessionToSync.status,
        note: sessionToSync.note || null,
        members: sessionToSync.members.map((m) => {
          const hasValidMemberId = typeof m.memberId === 'number' && m.memberId > 0;
          return {
            memberId: hasValidMemberId ? m.memberId : undefined,
            guestName: !hasValidMemberId ? m.fullName : undefined,
            amount: m.amount,
            isPaid: m.isPaid,
            isManual: Boolean(m.isManual),
            note: m.note || null,
          };
        }),
        shuttlesUsed: sessionToSync.shuttlesUsed.map((s) => ({
          shuttleId: s.shuttleId,
          quantity: s.quantity,
        })),
      };

      const updated = await playSessionApi.update(sessionToSync.id, payload);
      setSessions((prev) => prev.map((s) => (s.id === sessionToSync.id ? updated : s)));
      return updated;
    } catch (err: any) {
      console.error('Lỗi đồng bộ phiên đánh với BE:', err);
      showToast(err.message || 'Lỗi cập nhật phiên đánh!', 'error');
      return null;
    }
  };

  const createSession = async (data: {
    courts?: Array<{ courtId: number; courtName: string; pricePerHour: number }>;
    courtNames?: string[];
    date: string;
    startTime: string;
    endTime: string;
    note?: string;
    totalServiceFee?: number;
    members?: Array<{
      memberId?: number;
      guestName?: string;
      fullName: string;
      amount?: number;
      isPaid?: boolean;
      note?: string;
    }>;
    memberNames?: string[];
    shuttlesUsed?: Array<{
      shuttleId: number;
      shuttleName?: string;
      quantity: number;
      pricePerPiece?: number;
    }>;
  }): Promise<PlaySession | undefined> => {
    try {
      // 1. Resolve Courts
      const seenCourtIds = new Set<number>();
      const courtsPayload: Array<{ courtId: number; pricePerHour?: number }> = [];

      if (data.courts && data.courts.length > 0) {
        for (const c of data.courts) {
          let courtId = c.courtId;
          let rate = c.pricePerHour;
          if (courtId <= 0) {
            let matched = courts.find((existing) => existing.courtName.toLowerCase() === c.courtName.toLowerCase().trim());
            if (!matched) {
              matched = await courtApi.create(c.courtName.trim(), rate || 120000);
              setCourts((prev) => [...prev, matched!]);
            }
            courtId = matched.id;
            rate = matched.pricePerHour;
          }
          if (!seenCourtIds.has(courtId)) {
            seenCourtIds.add(courtId);
            courtsPayload.push({
              courtId,
              pricePerHour: rate,
            });
          }
        }
      } else if (data.courtNames && data.courtNames.length > 0) {
        for (const name of data.courtNames) {
          let matched = courts.find((c) => c.courtName.toLowerCase() === name.toLowerCase().trim());
          if (!matched) {
            const created = await courtApi.create(name.trim(), 120000);
            matched = created;
            setCourts((prev) => [...prev, created]);
          }
          if (matched && !seenCourtIds.has(matched.id)) {
            seenCourtIds.add(matched.id);
            courtsPayload.push({
              courtId: matched.id,
              pricePerHour: matched.pricePerHour,
            });
          }
        }
      }

      if (courtsPayload.length === 0) {
        showToast('Vui lòng chọn ít nhất 1 sân!', 'error');
        return undefined;
      }

      // 2. Resolve Members
      const seenMemberIds = new Set<number>();
      const membersPayload: Array<{
        memberId?: number;
        guestName?: string;
        amount?: number;
        isPaid?: boolean;
        note?: string | null;
      }> = [];

      if (data.members && data.members.length > 0) {
        for (const m of data.members) {
          if (m.memberId) {
            if (!seenMemberIds.has(m.memberId)) {
              seenMemberIds.add(m.memberId);
              membersPayload.push({
                memberId: m.memberId,
                amount: m.amount,
                isPaid: Boolean(m.isPaid),
                note: m.note?.trim() || null,
              });
            }
          } else {
            const guestName = (m.guestName || m.fullName || '').trim();
            if (guestName.length >= 1) {
              membersPayload.push({
                guestName,
                amount: m.amount,
                isPaid: Boolean(m.isPaid),
                note: m.note?.trim() || null,
              });
            }
          }
        }
      } else if (data.memberNames && data.memberNames.length > 0) {
        for (const name of data.memberNames) {
          const trimmed = name.trim();
          if (!trimmed) continue;
          const match = members.find((m) => m.fullName.toLowerCase() === trimmed.toLowerCase());
          if (match) {
            if (!seenMemberIds.has(match.id)) {
              seenMemberIds.add(match.id);
              membersPayload.push({ memberId: match.id });
            }
          } else if (trimmed.length >= 1) {
            membersPayload.push({ guestName: trimmed });
          }
        }
      }

      // 3. Resolve Shuttles
      const shuttlesPayload: Array<{ shuttleId: number; quantity: number }> = [];
      for (const s of (data.shuttlesUsed || [])) {
        if (s.quantity <= 0) continue;
        let sId = s.shuttleId;
        if (sId <= 0 && s.shuttleName) {
          const sName = s.shuttleName.trim();
          let matched = shuttles.find(
            (existing) => existing.shuttleName.toLowerCase() === sName.toLowerCase()
          );
          if (!matched) {
            matched = await shuttleApi.create(sName, s.pricePerPiece || 25000);
            setShuttles((prev) => [...prev, matched!]);
          }
          sId = matched.id;
        }
        shuttlesPayload.push({
          shuttleId: sId,
          quantity: s.quantity,
        });
      }

      // 4. Time range validation
      const startDateTime = new Date(`${data.date}T${data.startTime}:00`);
      let endDateTime = new Date(`${data.date}T${data.endTime}:00`);

      if (isNaN(startDateTime.getTime()) || isNaN(endDateTime.getTime())) {
        showToast('Thời gian không hợp lệ!', 'error');
        return undefined;
      }

      if (endDateTime.getTime() <= startDateTime.getTime()) {
        // Hỗ trợ đánh qua đêm (vd: 23:00 đến 01:00 hôm sau)
        endDateTime.setDate(endDateTime.getDate() + 1);
      }

      const startIso = startDateTime.toISOString();
      const endIso = endDateTime.toISOString();

      const newSession = await playSessionApi.create({
        courts: courtsPayload,
        startTime: startIso,
        endTime: endIso,
        totalServiceFee: data.totalServiceFee || 0,
        note: data.note?.trim() || null,
        members: membersPayload,
        shuttlesUsed: shuttlesPayload,
      });

      setSessions((prev) =>
        [newSession, ...prev].sort(
          (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
        )
      );
      setIsNewSessionModalOpen(false);
      showToast(`Đã tạo phiên đánh mới với ${newSession.courts.length} sân!`);
      refreshMembers();
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      return newSession;
    } catch (err: any) {
      console.error('Lỗi tạo phiên đánh:', err);
      showToast(err.message || 'Lỗi khi tạo phiên đánh!', 'error');
      return undefined;
    }
  };

  const updateSessionNote = (sessionId: number, noteVal: string) => {
    setSessions((prev) =>
      prev.map((s) => (s.id === sessionId ? { ...s, note: noteVal } : s))
    );
  };

  const updateSessionServiceFee = (sessionId: number, fee: number) => {
    setSessions((prev) =>
      prev.map((s) => {
        if (s.id !== sessionId) return s;
        return recalculateSession({ ...s, totalServiceFee: fee });
      })
    );
  };

  const saveSessionDetail = async (
    sessionId: number,
    payload: SessionDetailSavePayload
  ): Promise<boolean> => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return false;
    const dur = calculateDurationHours(current.startTime, current.endTime);

    const updatedCourts = current.courts.map((c, idx) => {
      const rate =
        payload.courtRates && payload.courtRates[idx] !== undefined
          ? payload.courtRates[idx]
          : c.pricePerHour;
      return {
        ...c,
        pricePerHour: rate,
        totalCourtFee: Math.round(dur * rate),
      };
    });

    const updatedShuttles = current.shuttlesUsed.map((s, idx) => {
      const u = payload.shuttleUpdates && payload.shuttleUpdates[idx];
      const qty = u && u.quantity !== undefined ? u.quantity : s.quantity;
      const price = u && u.pricePerPiece !== undefined ? u.pricePerPiece : s.pricePerPiece;
      return {
        ...s,
        quantity: qty,
        pricePerPiece: price,
        totalPrice: qty * price,
      };
    });

    const updatedMembers = current.members.map((m, idx) => {
      const noteVal =
        payload.memberNotes && payload.memberNotes[idx] !== undefined
          ? payload.memberNotes[idx]
          : m.note;
      const alloc = payload.memberAllocations && payload.memberAllocations[idx];
      return {
        ...m,
        note: noteVal,
        amount: alloc !== undefined ? alloc.amount : m.amount,
        isManual: alloc !== undefined ? alloc.isManual : Boolean(m.isManual),
        isPaid: alloc?.isPaid !== undefined ? alloc.isPaid : m.isPaid,
      };
    });

    const updated = recalculateSession({
      ...current,
      note: payload.note !== undefined ? payload.note : current.note,
      totalServiceFee:
        payload.totalServiceFee !== undefined ? payload.totalServiceFee : current.totalServiceFee,
      courts: updatedCourts,
      shuttlesUsed: updatedShuttles,
      members: updatedMembers,
    });

    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) {
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      showToast('Đã lưu thông tin phiên đánh!');
      return true;
    }
    return false;
  };

  const updateSessionCourtRate = async (sessionId: number, courtIndex: number, rate: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const dur = calculateDurationHours(current.startTime, current.endTime);
    const updatedCourts = [...current.courts];
    const item = updatedCourts[courtIndex];
    if (!item) return;

    updatedCourts[courtIndex] = {
      ...item,
      pricePerHour: rate,
      totalCourtFee: Math.round(dur * rate),
    };

    const updated = recalculateSession({
      ...current,
      courts: updatedCourts,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast('Đã cập nhật giá sân / giờ!');
  };

  const addCourtToSession = async (sessionId: number, courtName: string) => {
    let matched = courts.find((c) => c.courtName.toLowerCase() === courtName.toLowerCase().trim());
    if (!matched) {
      try {
        matched = await courtApi.create(courtName.trim(), 120000);
        setCourts((prev) => [...prev, matched!]);
      } catch (err: any) {
        showToast(err.message || 'Lỗi tạo sân mới', 'error');
        return;
      }
    }

    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    if (current.courts.some((c) => c.courtId === matched!.id)) {
      showToast('Sân này đã có trong phiên đánh!', 'error');
      return;
    }

    const dur = calculateDurationHours(current.startTime, current.endTime);
    const newCourtItem: SessionCourtItem = {
      courtId: matched!.id,
      courtName: matched!.courtName,
      pricePerHour: matched!.pricePerHour,
      totalCourtFee: Math.round(dur * matched!.pricePerHour),
    };

    const updated = recalculateSession({
      ...current,
      courts: [...current.courts, newCourtItem],
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast(`Đã thêm sân "${matched!.courtName}" vào phiên!`);
  };

  const removeCourtFromSession = async (sessionId: number, courtIndex: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    if (current.courts.length <= 1) {
      showToast('Buổi chơi cần ít nhất 1 sân!', 'error');
      return;
    }

    const removedName = current.courts[courtIndex]?.courtName;
    const updatedCourts = current.courts.filter((_, idx) => idx !== courtIndex);
    const updated = recalculateSession({
      ...current,
      courts: updatedCourts,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast(`Đã gỡ sân "${removedName}"!`);
  };

  const addShuttleToSession = async (sessionId: number, shuttleName: string, quantity: number) => {
    const trimmed = shuttleName.trim();
    const existingDb = shuttles.find(
      (s) => s.shuttleName.toLowerCase() === trimmed.toLowerCase()
    );
    if (!existingDb) {
      showToast(`Loại cầu "${trimmed}" không tồn tại trong kho! Vui lòng lập phiếu nhập kho trước.`, 'error');
      return;
    }

    if (existingDb.remainingQuantity <= 0) {
      showToast(`Loại cầu "${existingDb.shuttleName}" đã hết (tồn kho: 0 quả)! Không thể thêm vào buổi chơi.`, 'error');
      return;
    }

    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;

    const existsInSession = current.shuttlesUsed.find(
      (s) => s.shuttleId === existingDb.id
    );

    const currentQty = existsInSession ? existsInSession.quantity : 0;
    if (currentQty + quantity > existingDb.remainingQuantity) {
      showToast(
        `Kho chỉ còn ${existingDb.remainingQuantity} quả "${existingDb.shuttleName}" (phiên đã chọn: ${currentQty}). Không đủ số lượng!`,
        'error'
      );
      return;
    }

    let newShuttles;
    if (existsInSession) {
      newShuttles = current.shuttlesUsed.map((s) => {
        if (s.shuttleId === existingDb!.id) {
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
        ...current.shuttlesUsed,
        {
          id: Date.now(),
          shuttleId: existingDb.id,
          shuttleName: existingDb.shuttleName,
          quantity,
          pricePerPiece: existingDb.pieceSellPrice,
          totalPrice: quantity * existingDb.pieceSellPrice,
        },
      ];
    }

    const updated = recalculateSession({
      ...current,
      shuttlesUsed: newShuttles,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast(`Đã thêm ${quantity} quả ${existingDb.shuttleName}!`);
  };

  const removeShuttleFromSession = async (sessionId: number, shuttleIndex: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedShuttles = current.shuttlesUsed.filter((_, idx) => idx !== shuttleIndex);
    const updated = recalculateSession({
      ...current,
      shuttlesUsed: updatedShuttles,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast('Đã xóa loại cầu khỏi phiên!');
  };

  const changeShuttleQuantity = async (sessionId: number, shuttleIndex: number, delta: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedShuttles = [...current.shuttlesUsed];
    const item = updatedShuttles[shuttleIndex];
    if (!item) return;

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

    const updated = recalculateSession({
      ...current,
      shuttlesUsed: updatedShuttles,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    await syncSessionToBackend(updated);
  };

  const setShuttleQuantityDirect = async (sessionId: number, shuttleIndex: number, quantity: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedShuttles = [...current.shuttlesUsed];
    const item = updatedShuttles[shuttleIndex];
    if (!item) return;

    if (quantity <= 0) {
      updatedShuttles.splice(shuttleIndex, 1);
    } else {
      updatedShuttles[shuttleIndex] = {
        ...item,
        quantity,
        totalPrice: quantity * item.pricePerPiece,
      };
    }

    const updated = recalculateSession({
      ...current,
      shuttlesUsed: updatedShuttles,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    await syncSessionToBackend(updated);
  };

  const updateShuttleUnitPrice = async (sessionId: number, shuttleIndex: number, unitPrice: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedShuttles = current.shuttlesUsed.map((s, idx) => {
      if (idx !== shuttleIndex) return s;
      return {
        ...s,
        pricePerPiece: unitPrice,
        totalPrice: s.quantity * unitPrice,
      };
    });
    const updated = recalculateSession({
      ...current,
      shuttlesUsed: updatedShuttles,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) showToast('Đã cập nhật đơn giá cầu!');
  };

  const addMemberToSession = async (sessionId: number, fullName: string, note?: string) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    if (
      current.members.some(
        (m) => m.fullName.toLowerCase() === fullName.toLowerCase().trim()
      )
    ) {
      showToast('Thành viên này đã có trong phiên!', 'error');
      return;
    }

    const existingDb = members.find(
      (m) => m.fullName.toLowerCase() === fullName.toLowerCase().trim()
    );

    const newMembers = [
      ...current.members,
      {
        id: Date.now(),
        memberId: existingDb ? existingDb.id : 0,
        fullName: fullName.trim(),
        amount: 0,
        note: note || '',
        isPaid: false,
      },
    ];

    const updated = recalculateSession({
      ...current,
      members: newMembers,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) {
      showToast(`Đã thêm "${fullName}" vào phiên!`);
      refreshMembers();
    }
  };

  const removeMemberFromSession = async (sessionId: number, memberIndex: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const removed = current.members[memberIndex];
    const updatedMembers = current.members.filter((_, idx) => idx !== memberIndex);
    const updated = recalculateSession({
      ...current,
      members: updatedMembers,
    });
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res && removed) showToast(`Đã gỡ "${removed.fullName}" khỏi phiên!`);
  };

  const toggleMemberPaidStatus = async (sessionId: number, memberIndex: number) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedMembers = current.members.map((m, idx) => {
      if (idx !== memberIndex) return m;
      return { ...m, isPaid: !m.isPaid };
    });
    const updated = { ...current, members: updatedMembers };
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    await syncSessionToBackend(updated);
  };

  const updateMemberNoteInSession = async (sessionId: number, memberIndex: number, memberNote: string) => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return;
    const updatedMembers = current.members.map((m, idx) => {
      if (idx !== memberIndex) return m;
      return { ...m, note: memberNote };
    });
    const updated = { ...current, members: updatedMembers };
    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    await syncSessionToBackend(updated);
    refreshRealtimeAlerts(true);
  };

  const transitionSessionStatus = async (
    sessionId: number,
    sessionUpdates?: Partial<PlaySession>
  ): Promise<boolean> => {
    const current = sessions.find((s) => s.id === sessionId);
    if (!current) return false;

    const base = sessionUpdates ? { ...current, ...sessionUpdates } : current;

    let nextStatus: SessionStatus = base.status;
    let toastMsg = '';
    let updatedMembers = [...base.members];

    if (base.status === 'UPCOMING' || base.status === 'READY') {
      nextStatus = 'IN_PROGRESS';
      toastMsg = 'Đã bắt đầu phiên đánh!';
    } else if (base.status === 'IN_PROGRESS') {
      nextStatus = 'WAITING_PAYMENT';
      toastMsg = 'Đã kết thúc phiên, chuyển sang chờ thanh toán!';
    } else if (base.status === 'WAITING_PAYMENT') {
      const totalAllocated = updatedMembers.reduce((sum, m) => sum + (m.amount || 0), 0);
      if (updatedMembers.length > 0 && totalAllocated < base.grandTotal) {
        const missing = base.grandTotal - totalAllocated;
        showToast(`Tổng tiền thu còn thiếu ${missing.toLocaleString('vi-VN')}đ so với hóa đơn!`, 'error');
        return false;
      }
      nextStatus = 'COMPLETED';
      toastMsg = 'Đã chốt thanh toán & hoàn tất phiên!';
      updatedMembers = updatedMembers.map((m) => ({ ...m, isPaid: true }));
    }

    const updated: PlaySession = {
      ...base,
      status: nextStatus,
      members: updatedMembers,
    };

    setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
    const res = await syncSessionToBackend(updated);
    if (res) {
      showToast(toastMsg);
      if (nextStatus === 'COMPLETED') {
        refreshShuttles();
      }
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      return true;
    }
    return false;
  };

  const cancelSession = async (sessionId: number) => {
    try {
      const updated = await playSessionApi.cancel(sessionId);
      setSessions((prev) => prev.map((s) => (s.id === sessionId ? updated : s)));
      setSelectedSessionId(null);
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      showToast('Đã hủy phiên đánh cầu!');
    } catch (err: any) {
      console.error('Lỗi khi hủy phiên:', err);
      showToast(err.message || 'Lỗi khi hủy phiên đánh!', 'error');
    }
  };

  const deleteSession = async (sessionId: number) => {
    try {
      await playSessionApi.delete(sessionId);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (selectedSessionId === sessionId) {
        setSelectedSessionId(null);
      }
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      showToast('Đã xóa phiên đánh cầu!');
    } catch (err: any) {
      console.error('Lỗi khi xóa phiên:', err);
      showToast(err.message || 'Lỗi khi xóa phiên đánh!', 'error');
    }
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
      refreshRealtimeAlerts(true);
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
      refreshRealtimeAlerts(true);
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
      refreshRealtimeAlerts(true);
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
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      setIsNewReceiptModalOpen(false);
      showToast('Đã lưu phiếu nhập cầu!');
    } catch (err: any) {
      console.error('Error creating receipt:', err);
      showToast(err.message || 'Lỗi khi tạo phiếu nhập cầu!', 'error');
      throw err;
    }
  };

  // --- AUDITS ---
  const createAudit = async ({
    shuttleId,
    adjustmentType,
    quantityChanged,
  }: {
    shuttleId: number;
    adjustmentType: 'INCREASE' | 'DECREASE';
    quantityChanged: number;
  }) => {
    try {
      const newAudit = await shuttleAuditApi.create({
        shuttleId,
        adjustmentType,
        quantityChanged,
      });

      setAudits((prev) => [newAudit, ...prev]);
      setShuttles((prev) =>
        prev.map((s) =>
          s.id === shuttleId ? { ...s, remainingQuantity: newAudit.newQuantity } : s
        )
      );
      invalidateFinancialCache();
      refreshRealtimeAlerts(true);
      setIsStockAuditModalOpen(false);
      showToast(
        adjustmentType === 'INCREASE'
          ? `Đã tăng ${quantityChanged} quả cho "${newAudit.shuttleName || 'loại cầu'}"!`
          : `Đã giảm ${quantityChanged} quả cho "${newAudit.shuttleName || 'loại cầu'}"!`
      );
    } catch (err: any) {
      console.error('Error creating audit:', err);
      showToast(err.message || 'Lỗi khi kiểm kho!', 'error');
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
        deleteSession,
        saveSessionDetail,
        refreshSessions,
        isLoadingSessions,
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
        audits,
        isLoadingAudits,
        isStockAuditModalOpen,
        openStockAuditModal,
        closeStockAuditModal,
        refreshAudits,
        createAudit,
        getCourtName,
        getSessionCourtsDisplay,
        getCachedFinancial,
        setCachedFinancial,
        getCachedShuttleStats,
        setCachedShuttleStats,
        invalidateFinancialCache,
        realtimeAlerts,
        isLoadingRealtimeAlerts,
        refreshRealtimeAlerts,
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
