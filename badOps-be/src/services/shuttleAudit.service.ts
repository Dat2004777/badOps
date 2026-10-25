import prisma from "../config/prisma";
import { CreateShuttleAuditDto } from "../schema/shuttle-audit.schema";

const shuttleAuditSelect = {
  id: true,
  shuttleId: true,
  adjustmentType: true,
  quantityChanged: true,
  previousQuantity: true,
  newQuantity: true,
  createdAt: true,
  shuttle: {
    select: {
      id: true,
      shuttleName: true,
      remainingQuantity: true,
      piecesPerTube: true,
    },
  },
} as const;

export const shuttleAuditService = {
  getAll: async (params?: { page?: number; limit?: number }) => {
    if (params?.page !== undefined || params?.limit !== undefined) {
      const page = Math.max(1, Number(params?.page) || 1);
      const limit = Math.max(1, Number(params?.limit) || 5);
      const skip = (page - 1) * limit;

      const [total, list] = await Promise.all([
        (prisma as any).shuttleAudit.count(),
        (prisma as any).shuttleAudit.findMany({
          select: shuttleAuditSelect,
          skip,
          take: limit,
          orderBy: { createdAt: "desc" },
        }),
      ]);

      const data = list.map((item: any) => ({
        ...item,
        shuttleName: item.shuttle?.shuttleName,
      }));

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

    const list = await (prisma as any).shuttleAudit.findMany({
      select: shuttleAuditSelect,
      orderBy: { createdAt: "desc" },
    });

    return list.map((item: any) => ({
      ...item,
      shuttleName: item.shuttle?.shuttleName,
    }));
  },

  create: async (data: CreateShuttleAuditDto) => {
    return await prisma.$transaction(async (tx) => {
      const shuttle = await tx.shuttle.findUnique({
        where: { id: data.shuttleId },
      });

      if (!shuttle) {
        throw new Error("Loại cầu không tồn tại");
      }

      if (shuttle.isDeleted) {
        throw new Error("Loại cầu đã bị xóa");
      }

      const previousQuantity = shuttle.remainingQuantity;
      let newQuantity = previousQuantity;

      if (data.adjustmentType === "INCREASE") {
        newQuantity = previousQuantity + data.quantityChanged;
      } else if (data.adjustmentType === "DECREASE") {
        if (previousQuantity < data.quantityChanged) {
          throw new Error("Số lượng giảm không thể vượt quá số lượng tồn hiện tại");
        }
        newQuantity = previousQuantity - data.quantityChanged;
      } else {
        throw new Error("Loại điều chỉnh không hợp lệ");
      }

      // Cập nhật số lượng tồn của cầu
      await tx.shuttle.update({
        where: { id: data.shuttleId },
        data: { remainingQuantity: newQuantity },
      });

      // Tạo bản ghi lịch sử kiểm kho
      const audit = await (tx as any).shuttleAudit.create({
        data: {
          shuttleId: data.shuttleId,
          adjustmentType: data.adjustmentType,
          quantityChanged: data.quantityChanged,
          previousQuantity,
          newQuantity,
        },
        select: shuttleAuditSelect,
      });

      return {
        ...audit,
        shuttleName: audit.shuttle?.shuttleName,
      };
    });
  },
};
