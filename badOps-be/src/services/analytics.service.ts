import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";

// ==========================================
// PRISMA SELECT DEFINITIONS
// ==========================================
const sessionAnalyticsSelect = Prisma.validator<Prisma.PlaySessionSelect>()({
  id: true,
  startTime: true,
  grandTotal: true,
  totalShuttlecockFee: true,
  shuttlesUsed: {
    select: {
      quantity: true,
      pricePerPiece: true,
      totalPrice: true,
      shuttle: {
        select: {
          shuttleName: true,
          pieceCostPrice: true,
        },
      },
    },
  },
});

const receiptAnalyticsSelect = Prisma.validator<Prisma.ShuttleReceiptSelect>()({
  id: true,
  importDate: true,
  tubePrice: true,
  pieceCost: true,
  tubeQuantity: true,
  shuttle: {
    select: {
      shuttleName: true,
    },
  },
});

// Helper định dạng nhãn thời gian cho biểu đồ
type PeriodType = "day" | "week" | "month" | "year";

const getTimeBucket = (date: Date, period: PeriodType): string => {
  const d = new Date(date);
  if (period === "day") {
    // DD/MM
    return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;
  }
  if (period === "week") {
    // Tuần W - YYYY
    const firstDayOfYear = new Date(d.getFullYear(), 0, 1);
    const pastDaysOfYear = (d.getTime() - firstDayOfYear.getTime()) / 86400000;
    const weekNumber = Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
    return `T${weekNumber}/${d.getFullYear()}`;
  }
  if (period === "month") {
    // MM/YYYY
    return `${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
  }
  // YYYY
  return `${d.getFullYear()}`;
};

const getStartDateForPeriod = (period: PeriodType): Date => {
  const now = new Date();
  if (period === "day") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6, 0, 0, 0, 0); // 7 ngày qua
  }
  if (period === "week") {
    return new Date(now.getFullYear(), now.getMonth(), now.getDate() - 28, 0, 0, 0, 0); // 4 tuần qua
  }
  if (period === "month") {
    return new Date(now.getFullYear(), now.getMonth() - 11, 1, 0, 0, 0, 0); // 12 tháng qua
  }
  return new Date(now.getFullYear() - 4, 0, 1, 0, 0, 0, 0); // 5 năm qua
};

// ==========================================
// ANALYTICS SERVICE
// ==========================================
export const analyticsService = {
  // 1. THỐNG KÊ TÀI CHÍNH & DÒNG TIỀN (KPIs + Biểu đồ theo period)
  getFinancialAnalytics: async (period: PeriodType = "month") => {
    const startDate = getStartDateForPeriod(period);

    const completedSessions = await prisma.playSession.findMany({
      where: {
        status: "COMPLETED",
        startTime: { gte: startDate },
      },
      select: sessionAnalyticsSelect,
      orderBy: { startTime: "asc" },
    });

    let totalCompletedSessionsRevenue = 0;
    let totalShuttleRevenue = 0;
    let totalShuttleCost = 0;

    // Map để gom dữ liệu theo time bucket phục vụ biểu đồ
    const timelineMap = new Map<
      string,
      {
        timeLabel: string;
        sessionRevenue: number;
        shuttleRevenue: number;
        shuttleCost: number;
        grossProfit: number;
      }
    >();

    completedSessions.forEach((session) => {
      totalCompletedSessionsRevenue += session.grandTotal;

      let sessionCost = 0;
      let sessionRevenue = 0;

      session.shuttlesUsed.forEach((su) => {
        const qty = su.quantity;
        const sellPrice = su.pricePerPiece;
        const costPrice = su.shuttle.pieceCostPrice || 0;

        const rev = qty * sellPrice;
        const cost = qty * costPrice;

        sessionRevenue += rev;
        sessionCost += cost;

        totalShuttleRevenue += rev;
        totalShuttleCost += cost;
      });

      const bucket = getTimeBucket(session.startTime, period);
      const existing = timelineMap.get(bucket) || {
        timeLabel: bucket,
        sessionRevenue: 0,
        shuttleRevenue: 0,
        shuttleCost: 0,
        grossProfit: 0,
      };

      existing.sessionRevenue += session.grandTotal;
      existing.shuttleRevenue += sessionRevenue;
      existing.shuttleCost += sessionCost;
      existing.grossProfit += sessionRevenue - sessionCost;

      timelineMap.set(bucket, existing);
    });

    const totalGrossProfit = totalShuttleRevenue - totalShuttleCost;

    return {
      kpis: {
        totalCompletedSessionsRevenue, // Tổng tiền các buổi chơi COMPLETED
        totalShuttleFee: totalShuttleRevenue, // Tiền cầu tiêu thụ
        totalShuttleRevenue, // Tổng thu bán cầu
        totalShuttleCost, // Tổng tiền chi vốn cầu
        totalGrossProfit, // Lãi gộp chênh lệch tiền cầu
      },
      chart: Array.from(timelineMap.values()),
    };
  },

  // 2. THỐNG KÊ KHO CẦU & TIÊU THỤ (Tốc độ tiêu hao + Biến động giá nhập)
  getShuttleConsumptionAnalytics: async () => {
    const [completedSessions, receipts] = await Promise.all([
      prisma.playSession.findMany({
        where: { status: "COMPLETED" },
        select: {
          id: true,
          shuttlesUsed: {
            select: {
              quantity: true,
            },
          },
        },
      }),

      prisma.shuttleReceipt.findMany({
        select: receiptAnalyticsSelect,
        orderBy: { importDate: "asc" },
      }),
    ]);

    // Tính tốc độ tiêu hao
    let totalPiecesUsed = 0;
    completedSessions.forEach((s) => {
      s.shuttlesUsed.forEach((item) => {
        totalPiecesUsed += item.quantity;
      });
    });

    const averageShuttlesPerSession =
      completedSessions.length > 0
        ? Number((totalPiecesUsed / completedSessions.length).toFixed(1))
        : 0;

    // Chuẩn hóa dữ liệu biểu đồ biến động giá từng đợt nhập
    const priceHistoryChart = receipts.map((r) => {
      const d = new Date(r.importDate);
      const dateLabel = `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
      return {
        id: r.id,
        date: dateLabel,
        shuttleName: r.shuttle.shuttleName,
        tubePrice: r.tubePrice,
        pieceCost: r.pieceCost,
        tubeQuantity: r.tubeQuantity,
      };
    });

    return {
      consumptionRate: {
        totalCompletedSessions: completedSessions.length,
        totalPiecesUsed,
        averageShuttlesPerSession, // Trung bình 1 buổi hết bao nhiêu quả
      },
      priceHistoryChart, // Dữ liệu biểu đồ biến động giá nhập qua receipts
    };
  },
};