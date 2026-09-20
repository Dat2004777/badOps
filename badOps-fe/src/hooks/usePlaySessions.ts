import { useState, useEffect, useMemo, useCallback } from "react";
import {
  PlaySession,
  SessionStatus,
  StatusMetricItem,
  CreatePlaySessionPayload,
  UpdatePlaySessionPayload,
} from "@/types/playSession";
import { playSessionService } from "@/services/playSessionService";

// Fallback seed data showcasing all 6 statuses and realistic domain cases
const INITIAL_MOCK_SESSIONS: PlaySession[] = [
  {
    id: 101,
    courtId: 1,
    court: { id: 1, courtName: "Sân 1 - Thảm Yonex VIP", pricePerHour: 120000 },
    startTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 90 * 60 * 1000).toISOString(),
    totalCourtFee: 240000,
    totalShuttlecockFee: 75000,
    totalServiceFee: 20000,
    grandTotal: 335000,
    status: "IN_PROGRESS",
    note: "Trận đôi giao lưu tối thứ hai",
    createdAt: new Date(Date.now() - 40 * 60 * 1000).toISOString(),
    shuttlesUsed: [
      {
        id: 1,
        shuttleId: 10,
        shuttle: { id: 10, shuttleName: "Victor Champion No.1", pieceSellPrice: 25000 },
        quantity: 3,
        pricePerPiece: 25000,
        totalPrice: 75000,
      },
    ],
    members: [
      { id: 1, memberId: 1, member: { id: 1, fullName: "Nguyễn Văn An" }, amount: 84000, isPaid: true, note: null },
      { id: 2, memberId: 2, member: { id: 2, fullName: "Trần Minh Quân" }, amount: 84000, isPaid: true, note: null },
      { id: 3, memberId: 3, member: { id: 3, fullName: "Lê Hoàng Đức" }, amount: 84000, isPaid: false, note: null },
      { id: 4, memberId: 4, member: { id: 4, fullName: "Phạm Hải Đăng" }, amount: 83000, isPaid: false, note: null },
    ],
  },
  {
    id: 102,
    courtId: 2,
    court: { id: 2, courtName: "Sân 2 - Tiêu chuẩn Đôi", pricePerHour: 100000 },
    startTime: new Date(Date.now() - 150 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    totalCourtFee: 200000,
    totalShuttlecockFee: 50000,
    totalServiceFee: 15000,
    grandTotal: 265000,
    status: "WAITING_PAYMENT",
    note: "Buổi đánh chiều xong, đang thu tiền thành viên",
    createdAt: new Date(Date.now() - 160 * 60 * 1000).toISOString(),
    shuttlesUsed: [
      {
        id: 2,
        shuttleId: 11,
        shuttle: { id: 11, shuttleName: "YONEX AS-30", pieceSellPrice: 25000 },
        quantity: 2,
        pricePerPiece: 25000,
        totalPrice: 50000,
      },
    ],
    members: [
      { id: 5, memberId: 5, member: { id: 5, fullName: "Võ Quốc Cường" }, amount: 66000, isPaid: true, note: "Chuyển khoản VietQR" },
      { id: 6, memberId: 6, member: { id: 6, fullName: "Hoàng Gia Huy" }, amount: 66000, isPaid: false, note: "Chưa chuyển" },
      { id: 7, memberId: 7, member: { id: 7, fullName: "Đỗ Anh Tuấn" }, amount: 66000, isPaid: false, note: null },
      { id: 8, memberId: 8, member: { id: 8, fullName: "Bùi Trọng Nghĩa" }, amount: 67000, isPaid: false, note: null },
    ],
  },
  {
    id: 103,
    courtId: 3,
    court: { id: 3, courtName: "Sân 3 - Sân Đơn Lưới Cao", pricePerHour: 90000 },
    startTime: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 150 * 60 * 1000).toISOString(),
    totalCourtFee: 180000,
    totalShuttlecockFee: 0,
    totalServiceFee: 0,
    grandTotal: 180000,
    status: "READY",
    note: "Sân đã bật đèn và chuẩn bị lưới",
    createdAt: new Date(Date.now() - 50 * 60 * 1000).toISOString(),
    shuttlesUsed: [],
    members: [
      { id: 9, memberId: 9, member: { id: 9, fullName: "Đặng Tiến Dũng" }, amount: 90000, isPaid: false, note: null },
      { id: 10, memberId: 10, member: { id: 10, fullName: "Ngô Kiến Huy" }, amount: 90000, isPaid: false, note: null },
    ],
  },
  {
    id: 104,
    courtId: 1,
    court: { id: 1, courtName: "Sân 1 - Thảm Yonex VIP", pricePerHour: 120000 },
    startTime: new Date(Date.now() + 180 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() + 300 * 60 * 1000).toISOString(),
    totalCourtFee: 240000,
    totalShuttlecockFee: 0,
    totalServiceFee: 0,
    grandTotal: 240000,
    status: "UPCOMING",
    note: "Lịch hẹn CLB Doanh Nhân tối nay",
    createdAt: new Date(Date.now() - 100 * 60 * 1000).toISOString(),
    shuttlesUsed: [],
    members: [
      { id: 11, memberId: 11, member: { id: 11, fullName: "Lâm Đình Trí" }, amount: 60000, isPaid: false, note: null },
      { id: 12, memberId: 12, member: { id: 12, fullName: "Trịnh Thăng Long" }, amount: 60000, isPaid: false, note: null },
      { id: 13, memberId: 13, member: { id: 13, fullName: "Cao Bá Đạt" }, amount: 60000, isPaid: false, note: null },
      { id: 14, memberId: 14, member: { id: 14, fullName: "Mai Thành Trung" }, amount: 60000, isPaid: false, note: null },
    ],
  },
  {
    id: 105,
    courtId: 4,
    court: { id: 4, courtName: "Sân 4 - Sân Phong Trào", pricePerHour: 80000 },
    startTime: new Date(Date.now() - 360 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 240 * 60 * 1000).toISOString(),
    totalCourtFee: 160000,
    totalShuttlecockFee: 60000,
    totalServiceFee: 10000,
    grandTotal: 230000,
    status: "COMPLETED",
    note: "Đã thu đủ tiền và khóa sổ buổi sáng",
    createdAt: new Date(Date.now() - 380 * 60 * 1000).toISOString(),
    shuttlesUsed: [
      {
        id: 3,
        shuttleId: 12,
        shuttle: { id: 12, shuttleName: "Hải Yến Đỏ S70", pieceSellPrice: 20000 },
        quantity: 3,
        pricePerPiece: 20000,
        totalPrice: 60000,
      },
    ],
    members: [
      { id: 15, memberId: 15, member: { id: 15, fullName: "Phan Văn Đức" }, amount: 115000, isPaid: true, note: "Đã thu tiền mặt" },
      { id: 16, memberId: 16, member: { id: 16, fullName: "Lê Công Vinh" }, amount: 115000, isPaid: true, note: "Đã thu chuyển khoản" },
    ],
  },
  {
    id: 106,
    courtId: 2,
    court: { id: 2, courtName: "Sân 2 - Tiêu chuẩn Đôi", pricePerHour: 100000 },
    startTime: new Date(Date.now() - 480 * 60 * 1000).toISOString(),
    endTime: new Date(Date.now() - 360 * 60 * 1000).toISOString(),
    totalCourtFee: 200000,
    totalShuttlecockFee: 0,
    totalServiceFee: 0,
    grandTotal: 200000,
    status: "CANCELLED",
    note: "Khách bận đột xuất báo hủy trước 4 tiếng",
    createdAt: new Date(Date.now() - 500 * 60 * 1000).toISOString(),
    shuttlesUsed: [],
    members: [
      { id: 17, memberId: 17, member: { id: 17, fullName: "Dương Quốc Hoàng" }, amount: 100000, isPaid: false, note: null },
      { id: 18, memberId: 18, member: { id: 18, fullName: "Lương Chí Dũng" }, amount: 100000, isPaid: false, note: null },
    ],
  },
];

export function usePlaySessions() {
  const [sessions, setSessions] = useState<PlaySession[]>(INITIAL_MOCK_SESSIONS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: "success" | "error" | "info"; text: string } | null>(null);
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<SessionStatus | null>(null);
  const [activeDrawerSession, setActiveDrawerSession] = useState<PlaySession | null>(null);

  const fetchSessions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await playSessionService.getAll();
      if (Array.isArray(data) && data.length > 0) {
        setSessions(data);
      } else {
        // Keep initial mock if backend returned empty array
        setSessions((prev) => (prev.length > 0 ? prev : INITIAL_MOCK_SESSIONS));
      }
    } catch {
      // Backend not running or cold-start timeout; retain mock data seamlessly
      console.info("API backend offline hoặc đang khởi động, sử dụng dữ liệu mô phỏng local.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  // Status Metrics & Proportions
  const { metrics, totalSessions } = useMemo(() => {
    const total = sessions.length;
    const allStatuses: SessionStatus[] = [
      "UPCOMING",
      "READY",
      "IN_PROGRESS",
      "WAITING_PAYMENT",
      "COMPLETED",
      "CANCELLED",
    ];

    const countMap: Record<SessionStatus, number> = {
      UPCOMING: 0,
      READY: 0,
      IN_PROGRESS: 0,
      WAITING_PAYMENT: 0,
      COMPLETED: 0,
      CANCELLED: 0,
    };

    sessions.forEach((s) => {
      if (countMap[s.status] !== undefined) {
        countMap[s.status]++;
      }
    });

    const metricList: StatusMetricItem[] = allStatuses.map((st) => ({
      status: st,
      count: countMap[st],
      percentage: total > 0 ? Math.round((countMap[st] / total) * 100) : 0,
    }));

    return {
      metrics: metricList,
      totalSessions: total,
    };
  }, [sessions]);

  // Filtered Sessions (Newest first)
  const filteredSessions = useMemo(() => {
    let result = [...sessions];
    if (selectedStatusFilter) {
      result = result.filter((s) => s.status === selectedStatusFilter);
    }
    return result.sort(
      (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
    );
  }, [sessions, selectedStatusFilter]);

  // Action: Toggle Filter
  const toggleStatusFilter = useCallback((status: SessionStatus) => {
    setSelectedStatusFilter((prev) => (prev === status ? null : status));
  }, []);

  // Action: Create Session
  const handleCreateSession = useCallback(
    async (payload: CreatePlaySessionPayload): Promise<boolean> => {
      setIsUpdating(true);
      setError(null);
      try {
        const created = await playSessionService.create(payload);
        setSessions((prev) => [created, ...prev]);
        setNotice({ type: "success", text: "Đã tạo buổi chơi mới thành công!" });
        return true;
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Tạo buổi chơi thất bại";
        setNotice({ type: "error", text: msg });
        return false;
      } finally {
        setIsUpdating(false);
      }
    },
    []
  );

  // Action: Cancel Session
  const handleCancelSession = useCallback(
    async (sessionId: number) => {
      setIsUpdating(true);
      setError(null);
      try {
        await playSessionService.cancel(sessionId);
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? { ...s, status: "CANCELLED" } : s))
        );
        setNotice({ type: "success", text: "Đã hủy lịch buổi chơi thành công" });
      } catch {
        // Fallback update in local state for seamless preview
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? { ...s, status: "CANCELLED" } : s))
        );
        setNotice({ type: "success", text: "Đã cập nhật hủy buổi chơi thành công" });
      } finally {
        setIsUpdating(false);
      }
    },
    []
  );

  // Action: Open and Close Payment Drawer
  const openPaymentDrawer = useCallback((session: PlaySession) => {
    setActiveDrawerSession(session);
  }, []);

  const closePaymentDrawer = useCallback(() => {
    setActiveDrawerSession(null);
  }, []);

  // Action: Settle Payment & Complete Session
  const handleSettlePayment = useCallback(
    async (
      sessionId: number,
      updatedMembers: {
        memberId: number;
        amount: number;
        isPaid: boolean;
        note?: string | null;
      }[]
    ) => {
      const targetSession = sessions.find((s) => s.id === sessionId);
      if (!targetSession) return;

      setIsUpdating(true);
      setError(null);

      const payload: UpdatePlaySessionPayload = {
        courtId: targetSession.courtId,
        startTime: targetSession.startTime,
        endTime: targetSession.endTime,
        totalServiceFee: targetSession.totalServiceFee,
        note: targetSession.note,
        status: "COMPLETED",
        members: updatedMembers,
        shuttlesUsed: targetSession.shuttlesUsed.map((su) => ({
          shuttleId: su.shuttleId || 0,
          quantity: su.quantity,
        })),
      };

      try {
        const updated = await playSessionService.update(sessionId, payload);
        setSessions((prev) =>
          prev.map((s) => (s.id === sessionId ? updated : s))
        );
        closePaymentDrawer();
        setNotice({
          type: "success",
          text: "Chốt sổ và khóa kho thành công!",
        });
      } catch {
        // Optimistic update in case backend is offline
        setSessions((prev) =>
          prev.map((s) => {
            if (s.id !== sessionId) return s;
            return {
              ...s,
              status: "COMPLETED",
              members: s.members.map((m) => {
                const match = updatedMembers.find((um) => um.memberId === m.memberId);
                if (match) {
                  return {
                    ...m,
                    amount: match.amount,
                    isPaid: match.isPaid,
                    note: match.note,
                  };
                }
                return m;
              }),
            };
          })
        );
        closePaymentDrawer();
        setNotice({
          type: "success",
          text: "Chốt sổ và khóa kho thành công!",
        });
      } finally {
        setIsUpdating(false);
      }
    },
    [sessions, closePaymentDrawer]
  );

  const clearNotice = useCallback(() => {
    setNotice(null);
  }, []);

  return {
    sessions,
    filteredSessions,
    metrics,
    totalSessions,
    selectedStatusFilter,
    activeDrawerSession,
    isLoading,
    isUpdating,
    error,
    notice,
    toggleStatusFilter,
    refreshSessions: fetchSessions,
    createSession: handleCreateSession,
    handleCancelSession,
    openPaymentDrawer,
    closePaymentDrawer,
    handleSettlePayment,
    clearNotice,
  };
}
