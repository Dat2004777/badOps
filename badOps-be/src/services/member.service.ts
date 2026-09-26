import prisma from "../config/prisma";
import { normalizeName } from "../utils/normalizeName.util";

export const memberService = {
  createMember: async (rawFullName: string) => {
    const cleanName = normalizeName(rawFullName);

    if (!cleanName) {
      throw new Error("Tên thành viên không được để trống");
    }

    // Lấy danh sách thành viên hiện có chưa xóa
    const existingMembers = await prisma.member.findMany({
      where: { isDeleted: false },
      select: { id: true, fullName: true },
    });

    // So sánh case-insensitive an toàn tuyệt đối với SQLite & Tiếng Việt
    const isDuplicate = existingMembers.some(
      (m) => m.fullName.trim().toLowerCase() === cleanName.toLowerCase()
    );

    if (isDuplicate) {
      throw new Error(`Thành viên với tên "${cleanName}" đã tồn tại trong hệ thống`);
    }

    return await prisma.member.create({
      data: {
        fullName: cleanName,
      },
      select: {
        id: true,
        fullName: true,
      },
    });
  },

  updateMember: async (id: number, rawFullName: string) => {
    const cleanName = normalizeName(rawFullName);

    if (!cleanName) {
      throw new Error("Tên thành viên không được để trống");
    }

    // Kiểm tra xem tên mới có trùng với thành viên khác không
    const existingMembers = await prisma.member.findMany({
      where: {
        isDeleted: false,
        id: { not: id },
      },
      select: { id: true, fullName: true },
    });

    const isDuplicate = existingMembers.some(
      (m) => m.fullName.trim().toLowerCase() === cleanName.toLowerCase()
    );

    if (isDuplicate) {
      throw new Error(`Tên "${cleanName}" đã được sử dụng bởi thành viên khác`);
    }

    return await prisma.member.update({
      where: { id },
      data: { fullName: cleanName },
      select: {
        id: true,
        fullName: true,
      },
    });
  },
};