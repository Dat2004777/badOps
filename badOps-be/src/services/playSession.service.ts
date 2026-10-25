import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";
import { CreatePlaySessionDto, UpdatePlaySessionDto } from "../schema/play-session.schema";
import resolveMemberId from "../utils/resolveMemberId.util";
import calculateEqualSplit from "../utils/calculateEqualSplit.util";

const playSessionSelect = {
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
      quantity: true,
      pricePerPiece: true,
      totalPrice: true,

      shuttle: {
        select: {
          id: true,
          shuttleName: true,
          pieceSellPrice: true,
        },
      },
    },
  },
} as const;

export const playSessionService = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 5);
      const skip = (page - 1) * limit;

      const [total, data] = await Promise.all([
        prisma.playSession.count(),
        prisma.playSession.findMany({
          select: playSessionSelect,
          skip,
          take: limit,
          orderBy: [{ startTime: "desc" }, { createdAt: "desc" }],
        }),
      ]);

      return {
        data,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit) || 1,
        },
      };
    }

    return await prisma.playSession.findMany({
      select: playSessionSelect,
      orderBy: [{ startTime: "desc" }, { createdAt: "desc" }],
    });
  },

  getById: async (id: number) => {
    const session = await prisma.playSession.findUnique({
      select: playSessionSelect,
      where: { id },
    });

    if (!session) {
      throw new Error("Buổi chơi không tồn tại");
    }

    return session;
  },

  create: async (data: CreatePlaySessionDto) => {
    return await prisma.$transaction(async (tx) => {
      // 1. Kiểm tra danh sách sân và tính tiền từng sân dựa trên thời lượng thực tế
      const start = new Date(data.startTime).getTime();
      const end = new Date(data.endTime).getTime();
      const durationHours = (end - start) / (1000 * 60 * 60);

      // 1. Kiểm tra trùng lặp ID đầu vào
      const seenCourtIds = new Set<number>();
      for (const item of data.courts) {
        if (seenCourtIds.has(item.courtId)) {
          throw new Error(`Sân ID ${item.courtId} bị chọn trùng lặp`);
        }
        seenCourtIds.add(item.courtId);
      }

      const seenShuttleIds = new Set<number>();
      for (const item of data.shuttlesUsed) {
        if (seenShuttleIds.has(item.shuttleId)) {
          throw new Error(`Loại cầu ID ${item.shuttleId} bị chọn trùng lặp`);
        }
        seenShuttleIds.add(item.shuttleId);
      }

      // 2. Chạy song song xác thực sân, kiểm tra cầu và resolve danh tính thành viên
      const [courtResults, shuttleResults, resolvedMemberIds] = await Promise.all([
        Promise.all(
          data.courts.map(async (item) => {
            const court = await tx.court.findUnique({
              select: { id: true, courtName: true, pricePerHour: true, isDeleted: true },
              where: { id: item.courtId },
            });

            if (!court) {
              throw new Error(`Sân ID ${item.courtId} không tồn tại`);
            }

            if (court.isDeleted) {
              throw new Error(`Sân "${court.courtName}" đã bị xóa khỏi hệ thống`);
            }

            const rate = item.pricePerHour !== undefined ? item.pricePerHour : court.pricePerHour;
            const courtFee = Math.round(durationHours * rate);

            return {
              itemToCreate: {
                courtId: item.courtId,
                pricePerHour: rate,
                totalCourtFee: courtFee,
              },
              courtFee,
            };
          })
        ),
        Promise.all(
          data.shuttlesUsed.map(async (item) => {
            const shuttle = await tx.shuttle.findUnique({
              select: { id: true, shuttleName: true, pieceSellPrice: true, remainingQuantity: true, isDeleted: true },
              where: { id: item.shuttleId },
            });

            if (!shuttle) {
              throw new Error(`Loại cầu ID ${item.shuttleId} không tồn tại`);
            }

            if (shuttle.isDeleted) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" đã bị ngừng sử dụng`);
            }

            if (shuttle.remainingQuantity <= 0) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" đã hết trong kho (tồn: 0 quả)`);
            }

            if (shuttle.remainingQuantity < item.quantity) {
              throw new Error(`Kho không đủ cầu "${shuttle.shuttleName}" (tồn kho: ${shuttle.remainingQuantity}, yêu cầu: ${item.quantity})`);
            }

            if (shuttle.pieceSellPrice === null || shuttle.pieceSellPrice === undefined) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" chưa được cấu hình giá bán (pieceSellPrice)`);
            }

            const unitPrice = shuttle.pieceSellPrice;
            const itemTotal = item.quantity * unitPrice;

            return {
              itemToCreate: {
                shuttleId: item.shuttleId,
                quantity: item.quantity,
                pricePerPiece: unitPrice,
                totalPrice: itemTotal,
              },
              itemTotal,
            };
          })
        ),
        Promise.all(data.members.map((m) => resolveMemberId(tx, m))),
      ]);

      const courtItemsToCreate = courtResults.map((r) => r.itemToCreate);
      const totalCourtFee = courtResults.reduce((sum, r) => sum + r.courtFee, 0);

      const shuttleItemsToCreate = shuttleResults.map((r) => r.itemToCreate);
      const totalShuttlecockFee = shuttleResults.reduce((sum, r) => sum + r.itemTotal, 0);

      // 3. Tính tổng chi phí buổi chơi
      const grandTotal = totalCourtFee + totalShuttlecockFee + data.totalServiceFee;

      // 4. Tính toán chia tiền (tự chia nếu không nhập tay hoặc can thiệp isManual)
      const memberCount = data.members.length;
      const manualMembers = data.members.filter((m) => m.isManual && typeof m.amount === "number");
      const totalManualAmount = manualMembers.reduce((sum, m) => sum + (m.amount ?? 0), 0);
      const autoCount = data.members.filter((m) => !m.isManual).length;
      const remainingCost = Math.max(0, grandTotal - totalManualAmount);
      const autoShare = autoCount > 0 ? Math.ceil(remainingCost / autoCount / 1000) * 1000 : 0;

      const memberItemsToCreate = [];
      const seenMemberIds = new Set<number>();

      for (let i = 0; i < memberCount; i++) {
        const m = data.members[i];
        const resolvedId = resolvedMemberIds[i];

        if (seenMemberIds.has(resolvedId)) {
          throw new Error(`Thành viên ID ${resolvedId} bị trùng lặp trong buổi chơi`);
        }
        seenMemberIds.add(resolvedId);

        const isManual = Boolean(m.isManual);
        const finalAmount = isManual ? (m.amount ?? 0) : (typeof m.amount === "number" ? m.amount : autoShare);

        memberItemsToCreate.push({
          memberId: resolvedId,
          amount: finalAmount,
          isManual,
          isPaid: m.isPaid ?? false,
          note: m.note ?? null,
        });
      }

      // 5. Lưu vào DB và trả ra theo playSessionSelect
      return await tx.playSession.create({
        data: {
          startTime: new Date(data.startTime),
          endTime: new Date(data.endTime),
          totalCourtFee,
          totalShuttlecockFee,
          totalServiceFee: data.totalServiceFee,
          grandTotal,
          note: data.note ?? null,
          status: "UPCOMING",
          courts: {
            create: courtItemsToCreate,
          },
          members: {
            create: memberItemsToCreate,
          },
          shuttlesUsed: {
            create: shuttleItemsToCreate,
          },
        },
        select: playSessionSelect,
      });
    });
  },

  update: async (id: number, data: UpdatePlaySessionDto) => {
    return await prisma.$transaction(async (tx) => {
      // 1. Kiểm tra trạng thái hiện tại
      const currentSession = await tx.playSession.findUnique({
        where: { id },
      });

      if (!currentSession) {
        throw new Error(`Buổi chơi ID ${id} không tồn tại`);
      }

      // KHÓA CỨNG: Nếu đã chốt sổ (COMPLETED) hoặc hủy (CANCELLED) thì cấm sửa
      if (currentSession.status === "COMPLETED") {
        throw new Error("Buổi chơi này đã hoàn tất và chốt sổ, không thể chỉnh sửa");
      }

      if (currentSession.status === "CANCELLED") {
        throw new Error("Buổi chơi này đã bị hủy, không thể chỉnh sửa");
      }

      // 2. Kiểm tra danh sách sân và tính tiền sân
      const start = new Date(data.startTime).getTime();
      const end = new Date(data.endTime).getTime();
      const durationHours = (end - start) / (1000 * 60 * 60);

      // 1. Kiểm tra trùng lặp ID đầu vào
      const seenCourtIds = new Set<number>();
      for (const item of data.courts) {
        if (seenCourtIds.has(item.courtId)) {
          throw new Error(`Sân ID ${item.courtId} bị chọn trùng lặp`);
        }
        seenCourtIds.add(item.courtId);
      }

      const seenShuttleIds = new Set<number>();
      for (const item of data.shuttlesUsed) {
        if (seenShuttleIds.has(item.shuttleId)) {
          throw new Error(`Loại cầu ID ${item.shuttleId} bị chọn trùng lặp`);
        }
        seenShuttleIds.add(item.shuttleId);
      }

      // 2. Chạy song song xác thực sân, kiểm tra cầu và resolve danh tính thành viên
      const [courtResults, shuttleResults, resolvedMemberIds] = await Promise.all([
        Promise.all(
          data.courts.map(async (item) => {
            const court = await tx.court.findUnique({
              select: { id: true, courtName: true, pricePerHour: true, isDeleted: true },
              where: { id: item.courtId },
            });

            if (!court) {
              throw new Error(`Sân ID ${item.courtId} không tồn tại`);
            }

            if (court.isDeleted) {
              throw new Error(`Sân "${court.courtName}" đã bị xóa khỏi hệ thống`);
            }

            const rate = item.pricePerHour !== undefined ? item.pricePerHour : court.pricePerHour;
            const courtFee = Math.round(durationHours * rate);

            return {
              itemToCreate: {
                courtId: item.courtId,
                pricePerHour: rate,
                totalCourtFee: courtFee,
              },
              courtFee,
            };
          })
        ),
        Promise.all(
          data.shuttlesUsed.map(async (item) => {
            const shuttle = await tx.shuttle.findUnique({
              select: {
                id: true,
                shuttleName: true,
                pieceSellPrice: true,
                remainingQuantity: true,
                isDeleted: true,
              },
              where: { id: item.shuttleId },
            });

            if (!shuttle) {
              throw new Error(`Loại cầu ID ${item.shuttleId} không tồn tại`);
            }

            if (shuttle.isDeleted) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" đã bị ngừng sử dụng`);
            }

            if (shuttle.pieceSellPrice === null || shuttle.pieceSellPrice === undefined) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" chưa được cấu hình giá bán`);
            }

            // Kiểm tra tồn kho
            if (shuttle.remainingQuantity <= 0) {
              throw new Error(`Loại cầu "${shuttle.shuttleName}" đã hết trong kho (tồn: 0 quả)`);
            }

            if (shuttle.remainingQuantity < item.quantity) {
              throw new Error(`Kho không đủ cầu "${shuttle.shuttleName}" (tồn kho: ${shuttle.remainingQuantity}, cần: ${item.quantity})`);
            }

            const unitPrice = shuttle.pieceSellPrice;
            const itemTotal = item.quantity * unitPrice;

            return {
              itemToCreate: {
                shuttleId: item.shuttleId,
                quantity: item.quantity,
                pricePerPiece: unitPrice,
                totalPrice: itemTotal,
              },
              itemTotal,
            };
          })
        ),
        Promise.all(data.members.map((m) => resolveMemberId(tx, m))),
      ]);

      const courtItemsToCreate = courtResults.map((r) => r.itemToCreate);
      const totalCourtFee = courtResults.reduce((sum, r) => sum + r.courtFee, 0);

      const shuttleItemsToCreate = shuttleResults.map((r) => r.itemToCreate);
      const totalShuttlecockFee = shuttleResults.reduce((sum, r) => sum + r.itemTotal, 0);

      // Trừ kho song song nếu chuyển sang COMPLETED
      if (data.status === "COMPLETED") {
        await Promise.all(
          data.shuttlesUsed.map((item) =>
            tx.shuttle.update({
              where: { id: item.shuttleId },
              data: {
                remainingQuantity: { decrement: item.quantity },
              },
            })
          )
        );
      }

      // 4. Tính tổng chi phí
      const grandTotal = totalCourtFee + totalShuttlecockFee + data.totalServiceFee;

      // 5. Xử lý chia tiền thành viên (Tự chia hoặc nhận số nhập tay)
      const memberCount = data.members.length;
      const manualMembers = data.members.filter((m) => m.isManual && typeof m.amount === "number");
      const totalManualAmount = manualMembers.reduce((sum, m) => sum + (m.amount ?? 0), 0);
      const autoCount = data.members.filter((m) => !m.isManual).length;
      const remainingCost = Math.max(0, grandTotal - totalManualAmount);
      const autoShare = autoCount > 0 ? Math.ceil(remainingCost / autoCount / 1000) * 1000 : 0;

      const memberItemsToCreate = [];
      const seenMemberIds = new Set<number>();
      let totalAllocated = 0;

      for (let i = 0; i < memberCount; i++) {
        const m = data.members[i];
        const resolvedId = resolvedMemberIds[i];

        if (seenMemberIds.has(resolvedId)) {
          throw new Error(`Thành viên ID ${resolvedId} bị trùng lặp trong buổi chơi`);
        }
        seenMemberIds.add(resolvedId);

        const isManual = Boolean(m.isManual);
        const finalAmount = isManual ? (m.amount ?? 0) : (typeof m.amount === "number" ? m.amount : autoShare);
        totalAllocated += finalAmount;

        memberItemsToCreate.push({
          memberId: resolvedId,
          amount: finalAmount,
          isManual,
          isPaid: m.isPaid ?? false,
          note: m.note ?? null,
        });
      }

      // Validation Gate: Bổ sung validation chặn không cho cập nhật nếu tổng tiền các participants nhỏ hơn tổng chi phí thực tế của session
      if (memberCount > 0 && totalAllocated < grandTotal) {
        const missing = grandTotal - totalAllocated;
        throw new Error(
          `Tổng tiền phân bổ (${totalAllocated.toLocaleString("vi-VN")}đ) còn thiếu ${missing.toLocaleString("vi-VN")}đ so với tổng chi phí (${grandTotal.toLocaleString("vi-VN")}đ)`,
        );
      }

      // 6. Làm mới quan hệ con - chạy song song bằng Promise.all
      await Promise.all([
        tx.playSessionCourt.deleteMany({ where: { playSessionId: id } }),
        tx.playSessionMember.deleteMany({ where: { playSessionId: id } }),
        tx.sessionShuttle.deleteMany({ where: { playSessionId: id } }),
      ]);

      // 7. Cập nhật bản ghi cha
      return await tx.playSession.update({
        where: { id },
        data: {
          startTime: new Date(data.startTime),
          endTime: new Date(data.endTime),
          totalCourtFee,
          totalShuttlecockFee,
          totalServiceFee: data.totalServiceFee,
          grandTotal,
          status: data.status,
          note: data.note ?? null,
          courts: {
            create: courtItemsToCreate,
          },
          members: {
            create: memberItemsToCreate,
          },
          shuttlesUsed: {
            create: shuttleItemsToCreate,
          },
        },
        select: playSessionSelect,
      });
    });
  },

  cancel: async (id: number) => {
    return await prisma.$transaction(async (tx) => {
      const session = await tx.playSession.findUnique({
        where: { id },
      });

      if (!session) {
        throw new Error(`Buổi chơi ID ${id} không tồn tại`);
      }

      if (session.status === "COMPLETED") {
        throw new Error("Buổi chơi đã hoàn tất chốt sổ, không thể hủy");
      }

      if (session.status === "CANCELLED") {
        throw new Error("Buổi chơi này đã được hủy trước đó");
      }

      return await tx.playSession.update({
        where: { id },
        data: {
          status: "CANCELLED",
        },
        select: playSessionSelect,
      });
    });
  },

  delete: async (id: number) => {
    return await prisma.$transaction(async (tx) => {
      const session = await tx.playSession.findUnique({
        where: { id },
      });

      if (!session) {
        throw new Error(`Buổi chơi ID ${id} không tồn tại`);
      }

      if (session.status !== "CANCELLED") {
        throw new Error("Chỉ có thể xóa các buổi chơi đã hủy");
      }

      await Promise.all([
        tx.playSessionCourt.deleteMany({ where: { playSessionId: id } }),
        tx.playSessionMember.deleteMany({ where: { playSessionId: id } }),
        tx.sessionShuttle.deleteMany({ where: { playSessionId: id } }),
      ]);

      return await tx.playSession.delete({
        where: { id },
      });
    });
  },
};
