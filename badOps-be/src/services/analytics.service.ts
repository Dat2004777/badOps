import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";

// ==========================================
// DATE RANGE HELPER
// ==========================================
export type TimeRangeType = "day" | "week" | "month" | "year" | "all";

export function getDateRange(
  timeRange: string = "month",
  targetDateStr?: string
): { startDate?: Date; endDate?: Date } {
  if (timeRange === "all") {
    return {};
  }

  const base = targetDateStr ? new Date(targetDateStr) : new Date();
  const target = isNaN(base.getTime()) ? new Date() : base;

  const year = target.getFullYear();
  const month = target.getMonth();
  const date = target.getDate();

  if (timeRange === "day") {
    const startDate = new Date(year, month, date, 0, 0, 0, 0);
    const endDate = new Date(year, month, date, 23, 59, 59, 999);
    return { startDate, endDate };
  }

  if (timeRange === "week") {
    // Thứ 2 đến Chủ Nhật của tuần chứa targetDate
    const day = target.getDay(); // 0 is Sunday, 1 is Monday, ...
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(year, month, date + diffToMonday, 0, 0, 0, 0);
    const sunday = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + 6,
      23,
      59,
      59,
      999
    );
    return { startDate: monday, endDate: sunday };
  }

  if (timeRange === "month") {
    const startDate = new Date(year, month, 1, 0, 0, 0, 0);
    const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
    return { startDate, endDate };
  }

  if (timeRange === "year") {
    const startDate = new Date(year, 0, 1, 0, 0, 0, 0);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);
    return { startDate, endDate };
  }

  // Fallback month
  const startDate = new Date(year, month, 1, 0, 0, 0, 0);
  const endDate = new Date(year, month + 1, 0, 23, 59, 59, 999);
  return { startDate, endDate };
}

// PRISMA SELECT DEFINITIONS
const playSessionDetailedSelect = {
  id: true,
  startTime: true,
  endTime: true,
  totalCourtFee: true,
  totalShuttlecockFee: true,
  totalServiceFee: true,
  grandTotal: true,
  note: true,
  status: true,
  createdAt: true,
  courts: {
    select: {
      id: true,
      courtId: true,
      pricePerHour: true,
      totalCourtFee: true,
      court: {
        select: {
          id: true,
          courtName: true,
          pricePerHour: true,
        },
      },
    },
  },
  members: {
    select: {
      id: true,
      memberId: true,
      amount: true,
      isManual: true,
      note: true,
      isPaid: true,
      member: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
  },
  shuttlesUsed: {
    select: {
      id: true,
      shuttleId: true,
      quantity: true,
      pricePerPiece: true,
      totalPrice: true,
      shuttle: {
        select: {
          id: true,
          shuttleName: true,
          pieceCostPrice: true,
          pieceSellPrice: true,
        },
      },
    },
  },
} as const;

// ==========================================
// ANALYTICS SERVICE
// ==========================================
export const analyticsService = {
  // 1. REALTIME ALERTS (Nhóm A - Realtime: Tồn kho, Session 3 ngày tới, Thành viên nợ)
  getRealtimeAlerts: async (options?: { debtorPage?: number; debtorLimit?: number }) => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOf3DaysAhead = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 3,
      23,
      59,
      59,
      999
    );

    // Truy vấn song song 3 khối dữ liệu độc lập bằng Promise.all
    const [shuttles, rawSessions, unpaidMembers] = await Promise.all([
      // 1.1 Khối Tồn kho cầu (Stock Summary)
      prisma.shuttle.findMany({
        where: { isDeleted: false },
        orderBy: { id: "asc" },
      }),
      // 1.2 Các phiên đánh cầu từ hôm nay đến 3 ngày tới (loại trừ CANCELLED)
      prisma.playSession.findMany({
        where: {
          startTime: {
            gte: startOfToday,
            lte: endOf3DaysAhead,
          },
          status: { not: "CANCELLED" },
        },
        select: playSessionDetailedSelect,
        orderBy: { startTime: "asc" },
      }),
      // 1.3 Danh sách thành viên còn nợ tiền (Debt Tracker)
      // Điều kiện: session.status IN ['WAITING_PAYMENT', 'COMPLETED'] AND isPaid = false AND allocatedAmount > 0
      prisma.playSessionMember.findMany({
        where: {
          isPaid: false,
          amount: { gt: 0 },
          playSession: {
            status: { in: ["WAITING_PAYMENT", "COMPLETED"] },
          },
        },
        include: {
          member: true,
          playSession: {
            select: {
              id: true,
              startTime: true,
              endTime: true,
              status: true,
              grandTotal: true,
            },
          },
        },
        orderBy: {
          playSession: { startTime: "desc" },
        },
      }),
    ]);

    // 1.1 Xử lý dữ liệu Tồn kho cầu
    const totalPieces = shuttles.reduce((sum, s) => sum + (s.remainingQuantity || 0), 0);
    const totalTubes = Number((totalPieces / 12).toFixed(1));
    let alertLevel: "normal" | "warning" | "danger" = "normal";
    if (totalPieces <= 12) {
      alertLevel = "danger";
    } else if (totalPieces <= 24) {
      alertLevel = "warning";
    }
    const lowStockCount = shuttles.filter((s) => s.remainingQuantity <= 24).length;

    const stockSummary = {
      totalPieces,
      totalTubes,
      alertLevel,
      lowStockCount,
      shuttles: shuttles.map((s) => ({
        id: s.id,
        shuttleName: s.shuttleName,
        remainingQuantity: s.remainingQuantity,
        piecesPerTube: s.piecesPerTube,
        pieceCostPrice: s.pieceCostPrice,
        pieceSellPrice: s.pieceSellPrice,
      })),
    };

    // 1.2 Xử lý dữ liệu Phiên đánh cầu
    const upcomingSessions = rawSessions.map((s) => ({
      id: s.id,
      startTime: s.startTime.toISOString(),
      endTime: s.endTime.toISOString(),
      totalCourtFee: s.totalCourtFee,
      totalShuttlecockFee: s.totalShuttlecockFee,
      totalServiceFee: s.totalServiceFee,
      grandTotal: s.grandTotal,
      note: s.note || "",
      status: s.status,
      createdAt: s.createdAt.toISOString(),
      courts: s.courts.map((c) => ({
        id: c.id,
        courtId: c.court?.id ?? c.courtId,
        courtName: c.court?.courtName ?? `Sân #${c.courtId}`,
        pricePerHour: c.pricePerHour,
        totalCourtFee: c.totalCourtFee,
      })),
      shuttlesUsed: s.shuttlesUsed.map((su) => ({
        id: su.id,
        shuttleId: su.shuttle?.id ?? su.shuttleId,
        shuttleName: su.shuttle?.shuttleName ?? `Cầu #${su.shuttleId}`,
        quantity: su.quantity,
        pricePerPiece: su.pricePerPiece,
        totalPrice: su.totalPrice,
      })),
      members: s.members.map((m) => ({
        id: m.id,
        memberId: m.member?.id ?? m.memberId,
        fullName: m.member?.fullName ?? `Khách #${m.id}`,
        amount: m.amount,
        note: m.note || "",
        isPaid: Boolean(m.isPaid),
        isManual: Boolean(m.isManual),
      })),
    }));

    const debtorMap = new Map<
      number,
      {
        memberId: number;
        fullName: string;
        totalDebt: number;
        unpaidCount: number;
        sessions: Array<{
          sessionId: number;
          sessionMemberId: number;
          startTime: string;
          endTime: string;
          amount: number;
          status: string;
          note?: string | null;
        }>;
      }
    >();

    let totalDebtAmount = 0;
    unpaidMembers.forEach((item) => {
      const mId = item.member.id;
      totalDebtAmount += item.amount;

      const current = debtorMap.get(mId) || {
        memberId: mId,
        fullName: item.member.fullName,
        totalDebt: 0,
        unpaidCount: 0,
        sessions: [],
      };

      current.totalDebt += item.amount;
      current.unpaidCount += 1;
      current.sessions.push({
        sessionId: item.playSession.id,
        sessionMemberId: item.id,
        startTime: item.playSession.startTime.toISOString(),
        endTime: item.playSession.endTime.toISOString(),
        amount: item.amount,
        status: item.playSession.status,
        note: item.note,
      });

      debtorMap.set(mId, current);
    });

    const debtorList = Array.from(debtorMap.values()).sort((a, b) => b.totalDebt - a.totalDebt);
    const totalDebtors = debtorList.length;
    let paginatedDebtors = debtorList;
    let debtorPage = 1;
    let debtorLimit = 10;
    let totalPages = Math.ceil(totalDebtors / debtorLimit) || 1;

    if (options?.debtorPage !== undefined) {
      debtorPage = Math.max(1, Number(options.debtorPage) || 1);
      debtorLimit = Math.max(1, Number(options?.debtorLimit) || 10);
      totalPages = Math.ceil(totalDebtors / debtorLimit) || 1;
      paginatedDebtors = debtorList.slice((debtorPage - 1) * debtorLimit, debtorPage * debtorLimit);
    }

    const debtParticipants = {
      totalDebtAmount,
      debtorCount: totalDebtors,
      debtors: paginatedDebtors,
      pagination: {
        page: debtorPage,
        limit: debtorLimit,
        total: totalDebtors,
        totalPages,
      },
    };

    return {
      stockSummary,
      upcomingSessions,
      debtParticipants,
    };
  },

  // 1.4 GET DEBTORS WITH PAGINATION
  getDebtors: async (page: number = 1, limit: number = 10) => {
    const unpaidMembers = await prisma.playSessionMember.findMany({
      where: {
        isPaid: false,
        amount: { gt: 0 },
        playSession: {
          status: { in: ["WAITING_PAYMENT", "COMPLETED"] },
        },
      },
      include: {
        member: true,
        playSession: {
          select: {
            id: true,
            startTime: true,
            endTime: true,
            status: true,
            grandTotal: true,
          },
        },
      },
      orderBy: {
        playSession: { startTime: "desc" },
      },
    });

    const debtorMap = new Map<
      number,
      {
        memberId: number;
        fullName: string;
        totalDebt: number;
        unpaidCount: number;
        sessions: Array<{
          sessionId: number;
          sessionMemberId: number;
          startTime: string;
          endTime: string;
          amount: number;
          status: string;
          note?: string | null;
        }>;
      }
    >();

    let totalDebtAmount = 0;
    unpaidMembers.forEach((item) => {
      const mId = item.member.id;
      totalDebtAmount += item.amount;

      const current = debtorMap.get(mId) || {
        memberId: mId,
        fullName: item.member.fullName,
        totalDebt: 0,
        unpaidCount: 0,
        sessions: [],
      };

      current.totalDebt += item.amount;
      current.unpaidCount += 1;
      current.sessions.push({
        sessionId: item.playSession.id,
        sessionMemberId: item.id,
        startTime: item.playSession.startTime.toISOString(),
        endTime: item.playSession.endTime.toISOString(),
        amount: item.amount,
        status: item.playSession.status,
        note: item.note,
      });

      debtorMap.set(mId, current);
    });

    const debtorList = Array.from(debtorMap.values()).sort((a, b) => b.totalDebt - a.totalDebt);
    const safePage = Math.max(1, Number(page) || 1);
    const safeLimit = Math.max(1, Number(limit) || 10);
    const total = debtorList.length;
    const totalPages = Math.ceil(total / safeLimit) || 1;
    const paginatedDebtors = debtorList.slice((safePage - 1) * safeLimit, safePage * safeLimit);

    return {
      totalDebtAmount,
      debtorCount: total,
      debtors: paginatedDebtors,
      pagination: {
        page: safePage,
        limit: safeLimit,
        total,
        totalPages,
      },
    };
  },

  // 2. FINANCIAL SUMMARY (Nhóm B - Chỉ số Tài chính & Dòng tiền)
  getFinancialSummary: async (timeRange: string = "month", targetDateStr?: string) => {
    const { startDate, endDate } = getDateRange(timeRange, targetDateStr);

    const sessionWhere: Prisma.PlaySessionWhereInput = {
      status: { not: "CANCELLED" },
    };

    if (startDate && endDate) {
      sessionWhere.startTime = {
        gte: startDate,
        lte: endDate,
      };
    }

    const sessions = await prisma.playSession.findMany({
      where: sessionWhere,
      include: {
        shuttlesUsed: {
          include: {
            shuttle: true,
          },
        },
      },
      orderBy: { startTime: "asc" },
    });

    let totalCompletedCost = 0;
    let completedSessionsCount = 0;
    let totalShuttleRevenue = 0;
    let totalShuttleCost = 0;
    let totalCourtFee = 0;
    let totalPiecesUsed = 0;

    sessions.forEach((session) => {
      if (session.status === "COMPLETED") {
        totalCompletedCost += session.grandTotal;
        completedSessionsCount += 1;
      }
      totalCourtFee += session.totalCourtFee;

      // Tính tiền cầu phát sinh trong các buổi đã chơi/đang thu tiền/đã chốt
      if (["COMPLETED", "WAITING_PAYMENT", "IN_PROGRESS"].includes(session.status)) {
        session.shuttlesUsed.forEach((su) => {
          const qty = su.quantity;
          const sellPrice = su.pricePerPiece;
          const costPrice = su.shuttle.pieceCostPrice || 0;

          totalPiecesUsed += qty;
          totalShuttleRevenue += qty * sellPrice;
          totalShuttleCost += qty * costPrice;
        });
      }
    });

    const grossShuttleProfit = totalShuttleRevenue - totalShuttleCost;

    return {
      totalCompletedCost,
      totalShuttleRevenue,
      grossShuttleProfit,
      totalShuttleCost,
      totalCourtFee,
      totalPiecesUsed,
      completedSessionsCount,
      timeRange,
      startDate: startDate ? startDate.toISOString() : null,
      endDate: endDate ? endDate.toISOString() : null,
    };
  },

  // 3. SHUTTLE STATS & CONSUMPTION (Nhóm C - Biểu đồ giá nhập & Bảng phân tích tiêu thụ)
  getShuttleStats: async (timeRange: string = "month", targetDateStr?: string) => {
    const { startDate, endDate } = getDateRange(timeRange, targetDateStr);

    // 3. Truy vấn song song cả 3 nguồn: Phiên nhập kho, Danh mục cầu, và Tiêu thụ cầu trong phiên
    const receiptWhere: Prisma.ShuttleReceiptWhereInput = {};
    if (startDate && endDate) {
      receiptWhere.importDate = {
        gte: startDate,
        lte: endDate,
      };
    }

    const sessionShuttleWhere: Prisma.SessionShuttleWhereInput = {
      playSession: {
        status: { in: ["COMPLETED", "WAITING_PAYMENT", "IN_PROGRESS"] },
        ...(startDate && endDate
          ? {
              startTime: {
                gte: startDate,
                lte: endDate,
              },
            }
          : {}),
      },
    };

    const [receipts, shuttles, sessionShuttles] = await Promise.all([
      // 3.1 Nguồn phiếu nhập kho ShuttleReceipt
      prisma.shuttleReceipt.findMany({
        where: receiptWhere,
        include: {
          shuttle: true,
        },
        orderBy: { importDate: "asc" },
      }),
      // 3.2 Danh mục các loại cầu
      prisma.shuttle.findMany({
        where: { isDeleted: false },
        orderBy: { id: "asc" },
      }),
      // 3.3 Cầu đã dùng trong các phiên chơi
      prisma.sessionShuttle.findMany({
        where: sessionShuttleWhere,
        include: {
          shuttle: true,
        },
      }),
    ]);

    // Gom nhóm biểu đồ biến động giá vốn:
    // Nếu chọn 'all' hoặc 'year': gom nhóm theo từng tháng (MM/YYYY)
    // Nếu chọn 'day', 'week', 'month': gom nhóm theo ngày (DD/MM)
    const isMonthlyGroup = timeRange === "all" || timeRange === "year";
    const dateMap = new Map<
      string,
      {
        date: string;
        timestamp: number;
        counts: Record<string, { totalCost: number; count: number; tubePrice: number }>;
      }
    >();

    const shuttleNameSet = new Set<string>();

    receipts.forEach((r) => {
      const sName = r.shuttle.shuttleName;
      shuttleNameSet.add(sName);

      const d = new Date(r.importDate);
      const key = isMonthlyGroup
        ? `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`
        : `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;

      if (!dateMap.has(key)) {
        dateMap.set(key, {
          date: key,
          timestamp: d.getTime(),
          counts: {},
        });
      }

      const point = dateMap.get(key)!;
      if (!point.counts[sName]) {
        point.counts[sName] = { totalCost: 0, count: 0, tubePrice: 0 };
      }

      point.counts[sName].totalCost += r.pieceCost;
      point.counts[sName].tubePrice += r.tubePrice;
      point.counts[sName].count += 1;
    });

    const priceHistory = Array.from(dateMap.values())
      .sort((a, b) => a.timestamp - b.timestamp)
      .map((point) => {
        const row: Record<string, any> = { date: point.date };
        for (const sName of Object.keys(point.counts)) {
          const item = point.counts[sName];
          row[sName] = Math.round(item.totalCost / item.count);
        }
        return row;
      });

    const shuttleNames = Array.from(shuttleNameSet);

    const usageMap = new Map<number, { totalUsed: number; revenue: number; cost: number }>();
    sessionShuttles.forEach((su) => {
      const current = usageMap.get(su.shuttleId) || { totalUsed: 0, revenue: 0, cost: 0 };
      const costPrice = su.shuttle.pieceCostPrice || 0;

      current.totalUsed += su.quantity;
      current.revenue += su.totalPrice;
      current.cost += su.quantity * costPrice;

      usageMap.set(su.shuttleId, current);
    });

    const consumptionBreakdown = shuttles.map((s) => {
      const usage = usageMap.get(s.id) || { totalUsed: 0, revenue: 0, cost: 0 };
      const revenue = usage.revenue;
      const cost = usage.cost;
      const grossProfit = revenue - cost;

      return {
        shuttleId: s.id,
        shuttleName: s.shuttleName,
        remainingQuantity: s.remainingQuantity,
        piecesPerTube: s.piecesPerTube,
        currentPieceCost: s.pieceCostPrice || 0,
        currentPieceSellPrice: s.pieceSellPrice || 0,
        totalUsed: usage.totalUsed,
        revenue,
        cost,
        grossProfit,
      };
    });

    return {
      priceHistory,
      shuttleNames,
      consumptionBreakdown,
      rawReceipts: receipts.map((r) => ({
        id: r.id,
        importDate: r.importDate.toISOString(),
        shuttleName: r.shuttle.shuttleName,
        pieceCost: r.pieceCost,
        tubePrice: r.tubePrice,
        tubeQuantity: r.tubeQuantity,
        totalAmount: r.totalAmount,
      })),
      timeRange,
      startDate: startDate ? startDate.toISOString() : null,
      endDate: endDate ? endDate.toISOString() : null,
    };
  },

  // Backward-compatible methods
  getFinancialAnalytics: async (period: any = "month") => {
    return analyticsService.getFinancialSummary(period);
  },

  getShuttleConsumptionAnalytics: async () => {
    return analyticsService.getShuttleStats("month");
  },
};