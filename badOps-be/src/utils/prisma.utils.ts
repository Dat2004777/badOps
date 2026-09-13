// src/utils/prisma.util.ts
import prisma from "../config/prisma";
import { PrismaClient } from "@prisma/client";

// Lấy toàn bộ danh sách key của Prisma Client (loại bỏ các property nội bộ có dấu $)
type DynamicModelName = {
  [K in keyof PrismaClient]: PrismaClient[K] extends { findFirst: (...args: any[]) => any }
    ? K
    : never;
}[keyof PrismaClient];

/**
 * Tìm bản ghi theo ID (đã tự động lọc isDeleted: false thông qua Extension).
 * Tự động suy luận kiểu trả về dựa trên tên Model truyền vào.
 */
export const findActiveById = async <M extends DynamicModelName>(
  model: M,
  id: number
): Promise<NonNullable<Awaited<ReturnType<PrismaClient[M]["findFirst"]>>> | null> => {
  return (prisma as any)[model].findFirst({
    where: { id },
  });
};