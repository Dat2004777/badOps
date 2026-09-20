import cron from "node-cron";
import prisma from "../config/prisma";

const updateSessionStatuses = async () => {
  const now = new Date();
  const thirtyMinutesLater = new Date(now.getTime() + 30 * 60 * 1000);

  try {
    // 1. UPCOMING -> READY
    await prisma.playSession.updateMany({
      where: {
        status: "UPCOMING",
        startTime: {
          lte: thirtyMinutesLater,
          gt: now,
        },
      },
      data: { status: "READY" },
    });

    // 2. UPCOMING / READY -> IN_PROGRESS
    await prisma.playSession.updateMany({
      where: {
        status: { in: ["UPCOMING", "READY"] },
        startTime: { lte: now },
        endTime: { gt: now },
      },
      data: { status: "IN_PROGRESS" },
    });

    // 3. Hết giờ -> WAITING_PAYMENT
    await prisma.playSession.updateMany({
      where: {
        status: { in: ["UPCOMING", "READY", "IN_PROGRESS"] },
        endTime: { lte: now },
      },
      data: { status: "WAITING_PAYMENT" },
    });
  } catch (error) {
    console.error("[Session Status Cron Error]:", error);
  }
};

export const initSessionStatusJob = () => {
  // Quét ngay lập tức 1 lần khi server vừa start
  updateSessionStatuses();

  // Sau đó duy trì quét định kỳ mỗi phút
  cron.schedule("* * * * *", updateSessionStatuses);
};