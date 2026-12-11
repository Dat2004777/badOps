# BadmiOps

Hệ thống quản lý vận hành nhóm / câu lạc bộ cầu lông toàn diện (quản lý buổi chơi, sân, thành viên, tồn kho cầu và thống kê tài chính), được thiết kế tối ưu cho giao diện di động (mobile-first).

## Xác thực & Tài khoản đăng nhập

- **Tài khoản đăng nhập Clerk:**
  - Tài khoản: `admin`
  - Mật khẩu: `admin`
- **Môi trường phát triển (`dev`):** Xác thực Clerk được tự động bỏ qua khi Backend chạy với `NODE_ENV=development` (hoặc `dev`) và Frontend chạy ở chế độ dev của Vite (`import.meta.env.DEV`).

## Cấu trúc dự án

```text
badOps/
├── badOps-be/           # Backend REST API (Express, TypeScript, Prisma, Clerk)
├── badOps-fe/           # Frontend Web App (React, Vite, Tailwind CSS, Clerk)
└── project-knowledge/   # Tài liệu thiết kế, checklist & mockup tham khảo
```

## Công nghệ sử dụng

### Backend (`badOps-be`)
- **Runtime & Framework:** Node.js, Express 5, TypeScript (`tsx`)
- **Database & ORM:** Prisma ORM (`@prisma/client`), SQLite / Turso (`@libsql/client`, `@prisma/adapter-libsql`)
- **Authentication:** Clerk (`@clerk/express`) — bảo vệ API theo `ADMIN_CLERK_ID`
- **Validation & Scheduling:** Zod, `node-cron` (tự động cập nhật trạng thái buổi chơi)
- **API Docs:** Swagger UI (`swagger-ui-express`, `swagger-jsdoc`)

### Frontend (`badOps-fe`)
- **Framework:** React 19, TypeScript, Vite
- **Styling & UI:** Tailwind CSS, `lucide-react`, `class-variance-authority`, `clsx`, `tailwind-merge`
- **Charts & HTTP:** Recharts, Axios
- **Authentication:** `@clerk/clerk-react`
- **Linting:** Oxlint

## Tính năng chính

- **Dashboard:** Theo dõi số liệu tổng quan, biểu đồ thống kê (Recharts) và các cảnh báo vận hành.
- **Buổi chơi (`PlaySessions`):** Tạo và quản lý lịch đánh cầu, gán sân, điểm danh thành viên, ghi nhận số cầu tiêu thụ trong buổi. Trạng thái buổi chơi được cron job tự động cập nhật theo thời gian (`UPCOMING` → `READY` → `IN_PROGRESS`, ...).
- **Kho cầu (`Shuttles`):** Quản lý các loại cầu, số lượng tồn kho, lập phiếu nhập kho (`ShuttleReceipt`) và kiểm kê tồn kho (`ShuttleAudit`).
- **Sân (`Courts`):** Quản lý danh sách sân, đơn giá theo giờ và trạng thái hoạt động (`IN_USE`, `STOPPED`).
- **Thành viên (`Members`):** Quản lý danh sách người chơi tham gia các buổi đánh cầu.
- **Tài liệu API:** Tích hợp sẵn Swagger UI tại `/docs` ở môi trường phát triển.

## Yêu cầu môi trường

- Node.js (khuyến nghị v20+) và `npm`
- Tài khoản [Clerk](https://clerk.com/) để cấu hình xác thực
- SQLite cục bộ hoặc database [Turso](https://turso.tech/)

## Hướng dẫn cài đặt & chạy dự án

### 1. Cài đặt Backend (`badOps-be`)

```bash
cd badOps-be
npm install
```

Tạo file `.env` từ `.env.example` và điền các biến môi trường:

```env
PORT=5000
NODE_ENV=development

# Database (SQLite / Turso)
TURSO_DATABASE_URL=
TURSO_AUTH_TOKEN=
DATABASE_URL="file:./dev.db"

# Clerk Authentication
CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
ADMIN_CLERK_ID=
```

Khởi tạo Prisma Client và đồng bộ schema database:

```bash
npm run db:generate
npm run db:push
```

Chạy server ở chế độ phát triển:

```bash
npm run dev
```

Mặc định server chạy tại `http://localhost:5000`:
- Health check: `GET http://localhost:5000/health`
- Swagger UI: `http://localhost:5000/docs` (khả dụng khi `NODE_ENV !== "production"`)

Các script khác của Backend:
- `npm run build` — Generate Prisma Client và biên dịch TypeScript sang `dist/`
- `npm start` — Chạy bản build production (`node dist/server.js`)
- `npm run db:seed` — Chạy seed dữ liệu (`prisma/seed.ts`)
- `npm run db:studio` — Mở Prisma Studio để xem/sửa dữ liệu

---

### 2. Cài đặt Frontend (`badOps-fe`)

Mở một terminal mới:

```bash
cd badOps-fe
npm install
```

Tạo file `.env` từ `.env.example`:

```env
VITE_API_URL=http://localhost:5000/api

# Clerk
VITE_CLERK_PUBLISHABLE_KEY=
```

Chạy ứng dụng ở chế độ phát triển:

```bash
npm run dev
```

Các script khác của Frontend:
- `npm run build` — Kiểm tra TypeScript (`tsc -b`) và build Vite
- `npm run preview` — Xem trước bản build production
- `npm run lint` — Kiểm tra mã nguồn với `oxlint`

## Tổng quan API Endpoints

Tất cả endpoint dưới `/api/*` đều yêu cầu xác thực Admin qua Clerk (`requireAdmin`):

| Prefix | Mô tả |
| --- | --- |
| `/api/members` | Quản lý thành viên |
| `/api/courts` | Quản lý sân cầu lông |
| `/api/shuttles` | Quản lý danh mục & tồn kho cầu |
| `/api/shuttle-receipts` | Quản lý phiếu nhập cầu |
| `/api/shuttle-audits` | Quản lý kiểm kê tồn kho cầu |
| `/api/play-sessions` | Quản lý buổi chơi |
| `/api/analytics` | Thống kê & dữ liệu Dashboard |
| `/api/alert` | Cảnh báo hệ thống / tồn kho |
