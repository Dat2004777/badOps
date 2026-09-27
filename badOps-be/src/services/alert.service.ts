import prisma from "../config/prisma";

// ==========================================
// PRISMA SELECT DEFINITIONS
// ==========================================
const sessionAlertSelect = {
  id: true,
  startTime: true,
  endTime: true,
  status: true,
  courts: {
    select: {
      court: {
        select: {
          courtName: true,
        },
      },
    },
  },
  members: {
    select: {
      id: true,
    },
  },
  shuttlesUsed: {
    select: {
      quantity: true,
      shuttle: {
        select: {
          shuttleName: true,
        },
      },
    },
  },
} as const;

const debtorAlertSelect = {
  amount: true,
  member: {
    select: {
      id: true,
      fullName: true,
    },
  },
} as const;

const shuttleStockAlertSelect = {
  id: true,
  shuttleName: true,
  remainingQuantity: true,
  piecesPerTube: true,
} as const;

// ==========================================
// ALERT SERVICE
// ==========================================
export const alertService = {
  // 1. BÁO HIỆU BUỔI CHƠI (Trước 3 ngày, WAITING_PAYMENT luôn hiện, CANCELLED chỉ trong ngày)
  getSessionAlerts: async () => {
    const now = new Date();

    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    const endOf3DaysAhead = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 3,
      23,
      59,
      59,
      999
    );

    const sessions = await prisma.playSession.findMany({
      where: {
        OR: [
          // WAITING_PAYMENT: Luôn luôn hiện
          { status: "WAITING_PAYMENT" },

          // CANCELLED: Chỉ hiện trong ngày hôm nay
          {
            status: "CANCELLED",
            startTime: {
              gte: startOfToday,
              lte: endOfToday,
            },
          },

          // UPCOMING, READY, IN_PROGRESS: Hiện trước 3 ngày
          {
            status: { in: ["UPCOMING", "READY", "IN_PROGRESS"] },
            startTime: {
              gte: startOfToday,
              lte: endOf3DaysAhead,
            },
          },
        ],
      },
      select: sessionAlertSelect,
      orderBy: { startTime: "asc" },
    });

    return sessions.map((session) => ({
      id: session.id,
      courtName: session.courts.map((sc) => sc.court.courtName).join(", "),
      courts: session.courts.map((sc) => sc.court.courtName),
      startTime: session.startTime,
      endTime: session.endTime,
      status: session.status,
      totalMembers: session.members.length,
      shuttlesUsed: session.shuttlesUsed.map((su) => ({
        shuttleName: su.shuttle.shuttleName,
        quantity: su.quantity,
      })),
    }));
  },

  // 2. CẢNH BÁO CÔNG NỢ THÀNH VIÊN
  getDebtorAlerts: async () => {
    const rawDebtors = await prisma.playSessionMember.findMany({
      where: {
        isPaid: false,
        playSession: {
          status: { not: "CANCELLED" },
        },
      },
      select: debtorAlertSelect,
    });

    const debtMap = new Map<number, { fullName: string; totalDebt: number; unpaidCount: number }>();
    let totalDebtAmount = 0;

    rawDebtors.forEach((item) => {
      const mId = item.member.id;
      totalDebtAmount += item.amount;

      const current = debtMap.get(mId) || {
        fullName: item.member.fullName,
        totalDebt: 0,
        unpaidCount: 0,
      };

      current.totalDebt += item.amount;
      current.unpaidCount += 1;
      debtMap.set(mId, current);
    });

    const debtorList = Array.from(debtMap.entries())
      .map(([memberId, data]) => ({
        memberId,
        fullName: data.fullName,
        totalDebt: data.totalDebt,
        unpaidCount: data.unpaidCount,
      }))
      .sort((a, b) => b.totalDebt - a.totalDebt);

    return {
      totalDebtorCount: debtorList.length,
      totalDebtAmount,
      list: debtorList,
    };
  },

  // 3. CẢNH BÁO TỒN KHO CẦU (<= 3 ống / 36 quả hoặc <= 12 quả)
  getShuttleStockAlerts: async () => {
    const lowStockShuttles = await prisma.shuttle.findMany({
      where: {
        isDeleted: false,
        remainingQuantity: { lte: 36 },
      },
      select: shuttleStockAlertSelect,
      orderBy: { remainingQuantity: "asc" },
    });

    const list = lowStockShuttles.map((shuttle) => ({
      id: shuttle.id,
      shuttleName: shuttle.shuttleName,
      remainingQuantity: shuttle.remainingQuantity,
      piecesPerTube: shuttle.piecesPerTube,
      remainingTubes: Number((shuttle.remainingQuantity / shuttle.piecesPerTube).toFixed(1)),
    }));

    return {
      alertCount: list.length,
      list,
    };
  },
};