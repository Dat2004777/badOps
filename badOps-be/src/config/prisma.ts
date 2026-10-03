import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaLibSQL } from "@prisma/adapter-libsql";
import { createClient } from "@libsql/client";

const url = process.env.TURSO_DATABASE_URL || process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

const libsql = createClient({
  url: url!,
  authToken: authToken,
});

const adapter = new PrismaLibSQL(libsql);
const prisma = new PrismaClient({ adapter } as any);

export default prisma;