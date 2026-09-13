import { PrismaClient } from "@prisma/client";

const prismaBase = new PrismaClient();

export const prisma = prismaBase.$extends({
  query: {
    $allModels: {
      // 1. Tự động thêm điều kiện isDeleted: false khi findMany
      async findMany({ args, query }) {
        args.where = { ...args.where, isDeleted: false };
        return query(args);
      },

      // 2. Tự động thêm điều kiện isDeleted: false khi findFirst
      async findFirst({ args, query }) {
        args.where = { ...args.where, isDeleted: false };
        return query(args);
      },

      // 3. Chuyển thao tác delete() thành soft delete
      async delete({ model, args }) {
        // model là tên bảng dạng camelCase (member, court, shuttle, ...)
        const modelName = model.charAt(0).toLowerCase() + model.slice(1);

        return (prismaBase as any)[modelName].update({
          where: args.where,
          data: { isDeleted: true },
        });
      },
    },
  },
});

export default prisma;