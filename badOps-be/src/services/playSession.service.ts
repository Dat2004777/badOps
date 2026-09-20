import { Prisma } from "@prisma/client";
import prisma from "../config/prisma";
import { CreatePlaySessionDto, PlaySessionMemberInputDto, UpdatePlaySessionDto } from "../schema/play-session.schema";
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

  court: {
    select: {
      id: true,
      courtName: true,
      pricePerHour: true,
    },
  },
  members: {
    select: {
      id: true,
      amount: true,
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
  getAll: async () => {
    return await prisma.playSession.findMany({
      select: playSessionSelect,
      orderBy: { createdAt: "desc" },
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
      // 1. Kiểm tra sân và lấy đơn giá giờ
      const court = await tx.court.findUnique({
        select: { id: true, pricePerHour: true, isDeleted: true },
        where: { id: data.courtId },
      });

      if (!court) {
        throw new Error("Sân không tồn tại");
      }

      if (court.isDeleted) {
        throw new Error("Sân đã bị xóa khỏi hệ thống");
      }

      // 2. Tính tiền sân dựa trên thời lượng thực tế
      const start = new Date(data.startTime).getTime();
      const end = new Date(data.endTime).getTime();
      const durationHours = (end - start) / (1000 * 60 * 60);
      const totalCourtFee = Math.round(durationHours * court.pricePerHour);

      // 3. Lấy giá bán gốc từ bảng Shuttle và snapshot vào SessionShuttle
      let totalShuttlecockFee = 0;
      const shuttleItemsToCreate = [];
      const seenShuttleIds = new Set<number>();

      for (const item of data.shuttlesUsed) {
        if (seenShuttleIds.has(item.shuttleId)) {
          throw new Error(`Loại cầu ID ${item.shuttleId} bị chọn trùng lặp`);
        }
        seenShuttleIds.add(item.shuttleId);

        const shuttle = await tx.shuttle.findUnique({
          select: { id: true, pieceSellPrice: true, isDeleted: true },
          where: { id: item.shuttleId },
        });

        if (!shuttle) {
          throw new Error(`Loại cầu ID ${item.shuttleId} không tồn tại`);
        }

        if (shuttle.isDeleted) {
          throw new Error(`Loại cầu ID ${item.shuttleId} đã bị ngừng sử dụng`);
        }

        if (shuttle.pieceSellPrice === null || shuttle.pieceSellPrice === undefined) {
          throw new Error(`Loại cầu ID ${item.shuttleId} chưa được cấu hình giá bán (pieceSellPrice)`);
        }

        const unitPrice = shuttle.pieceSellPrice;
        const itemTotal = item.quantity * unitPrice;
        totalShuttlecockFee += itemTotal;

        shuttleItemsToCreate.push({
          shuttleId: item.shuttleId,
          quantity: item.quantity,
          pricePerPiece: unitPrice,
          totalPrice: itemTotal,
        });
      }

      // 4. Tính tổng chi phí buổi chơi
      const grandTotal = totalCourtFee + totalShuttlecockFee + data.totalServiceFee;

      // 5. Tính toán chia tiền (tự chia nếu không nhập tay)
      const memberCount = data.members.length;
      const isManualInput = data.members.every((m) => typeof m.amount === "number" && m.amount >= 0);
      const autoShares = !isManualInput ? calculateEqualSplit(grandTotal, memberCount) : [];

      const memberItemsToCreate = [];
      const seenMemberIds = new Set<number>();

      for (let i = 0; i < memberCount; i++) {
        const m = data.members[i];
        const resolvedId = await resolveMemberId(tx, m);

        if (seenMemberIds.has(resolvedId)) {
          throw new Error(`Thành viên ID ${resolvedId} bị trùng lặp trong buổi chơi`);
        }
        seenMemberIds.add(resolvedId);

        const finalAmount = isManualInput ? (m.amount ?? 0) : autoShares[i];

        memberItemsToCreate.push({
          memberId: resolvedId,
          amount: finalAmount,
          isPaid: m.isPaid ?? false,
          note: m.note ?? null,
        });
      }

      // 6. Lưu vào DB và trả ra theo playSessionSelect
      return await tx.playSession.create({
        data: {
          courtId: data.courtId,
          startTime: new Date(data.startTime),
          endTime: new Date(data.endTime),
          totalCourtFee,
          totalShuttlecockFee,
          totalServiceFee: data.totalServiceFee,
          grandTotal,
          note: data.note ?? null,
          status: "UPCOMING",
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

      // 2. Kiểm tra sân
      const court = await tx.court.findUnique({
        select: { id: true, pricePerHour: true, isDeleted: true },
        where: { id: data.courtId },
      });

      if (!court) {
        throw new Error("Sân không tồn tại");
      }

      if (court.isDeleted) {
        throw new Error("Sân đã bị xóa khỏi hệ thống");
      }

      // 3. Tính tiền sân
      const start = new Date(data.startTime).getTime();
      const end = new Date(data.endTime).getTime();
      const durationHours = (end - start) / (1000 * 60 * 60);
      const totalCourtFee = Math.round(durationHours * court.pricePerHour);

      // 4. Snapshot đơn giá & trừ kho (CHỈ trừ khi chốt sang COMPLETED)
      let totalShuttlecockFee = 0;
      const shuttleItemsToCreate = [];
      const seenShuttleIds = new Set<number>();

      for (const item of data.shuttlesUsed) {
        if (seenShuttleIds.has(item.shuttleId)) {
          throw new Error(`Loại cầu ID ${item.shuttleId} bị chọn trùng lặp`);
        }
        seenShuttleIds.add(item.shuttleId);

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

        // Kiểm tra tồn kho trước khi chốt
        if (data.status === "COMPLETED" && shuttle.remainingQuantity < item.quantity) {
          throw new Error(`Kho không đủ cầu "${shuttle.shuttleName}" để chốt sổ (tồn: ${shuttle.remainingQuantity}, cần: ${item.quantity})`);
        }

        const unitPrice = shuttle.pieceSellPrice;
        const itemTotal = item.quantity * unitPrice;
        totalShuttlecockFee += itemTotal;

        shuttleItemsToCreate.push({
          shuttleId: item.shuttleId,
          quantity: item.quantity,
          pricePerPiece: unitPrice,
          totalPrice: itemTotal,
        });

        // Chính thức trừ kho
        if (data.status === "COMPLETED") {
          await tx.shuttle.update({
            where: { id: item.shuttleId },
            data: {
              remainingQuantity: { decrement: item.quantity },
            },
          });
        }
      }

      // 5. Tính tổng chi phí
      const grandTotal = totalCourtFee + totalShuttlecockFee + data.totalServiceFee;

      // 6. Xử lý chia tiền thành viên (Tự chia hoặc nhận số nhập tay)
      const memberCount = data.members.length;
      const isManualInput = data.members.every((m) => typeof m.amount === "number" && m.amount >= 0);
      const autoShares = !isManualInput ? calculateEqualSplit(grandTotal, memberCount) : [];

      const memberItemsToCreate = [];
      const seenMemberIds = new Set<number>();
      let totalAllocated = 0;

      for (let i = 0; i < memberCount; i++) {
        const m = data.members[i];
        const resolvedId = await resolveMemberId(tx, m);

        if (seenMemberIds.has(resolvedId)) {
          throw new Error(`Thành viên ID ${resolvedId} bị trùng lặp trong buổi chơi`);
        }
        seenMemberIds.add(resolvedId);

        const finalAmount = isManualInput ? (m.amount ?? 0) : autoShares[i];
        totalAllocated += finalAmount;

        memberItemsToCreate.push({
          memberId: resolvedId,
          amount: finalAmount,
          isPaid: m.isPaid ?? false,
          note: m.note ?? null,
        });
      }

      // Khóa sổ COMPLETED: bắt buộc tổng tiền chia phải bằng grandTotal
      if (data.status === "COMPLETED" && totalAllocated !== grandTotal) {
        throw new Error(
          `Tổng tiền phân bổ (${totalAllocated.toLocaleString("vi-VN")}đ) không khớp với chi phí thực tế (${grandTotal.toLocaleString("vi-VN")}đ)`,
        );
      }

      // 7. Làm mới quan hệ con
      await tx.playSessionMember.deleteMany({ where: { playSessionId: id } });
      await tx.sessionShuttle.deleteMany({ where: { playSessionId: id } });

      // 8. Cập nhật bản ghi cha
      return await tx.playSession.update({
        where: { id },
        data: {
          courtId: data.courtId,
          startTime: new Date(data.startTime),
          endTime: new Date(data.endTime),
          totalCourtFee,
          totalShuttlecockFee,
          totalServiceFee: data.totalServiceFee,
          grandTotal,
          status: data.status,
          note: data.note ?? null,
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
};
