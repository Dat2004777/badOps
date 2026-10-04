# Yêu Cầu Kỹ Thuật: Module Dashboard & Analytics Vận Hành (badOps)

## 1. Tổng quan & Định hướng Triển khai
Xây dựng màn hình Dashboard & Analytics tổng hợp tình hình vận hành cho ứng dụng **badOps**.
> **Lưu ý kiến trúc UI quan trọng:** 
> - **Tái sử dụng (Duplicate/Reuse)** tối đa các component đã có từ màn **Đặt Lịch** (danh sách phiên đánh cầu) và màn **Cầu** (khối tồn kho cầu) để tiết kiệm thời gian phát triển và đảm bảo tính đồng bộ giao diện.

---

## 2. Chi tiết các thành phần giao diện & Logic

### A. Nhóm Cảnh báo & Phiên chơi sắp tới (Alerts & Upcoming Sessions)

1. **Khối Tồn kho cầu (Duplicate từ màn Cầu):**
   - **Tái sử dụng:** Sao chép (duplicate) Card tổng quan `TỒN KHO CẦU` màu xanh đậm ở màn Quản lý Cầu (hiện tổng số quả và số ống quy đổi tương đương).
   - **Cơ chế cảnh báo (Badge/Border):**
     - Mức bình thường: Giữ nguyên theme xanh gốc.
     - Cảnh báo vàng: Tồn kho $\le 24$ quả.
     - Cảnh báo đỏ (nguy cấp): Tồn kho $\le 12$ quả (hoặc chạm ngưỡng min của loại cầu).
   - **Tương tác:** Nhấp trực tiếp vào Card để chuyển nhanh sang màn Quản lý Cầu (`/shuttles`).

2. **Các phiên đánh cầu sắp tới trong 3 ngày (Duplicate từ màn Đặt Lịch):**
   - **Tái sử dụng:** Sao chép Card hiển thị phiên đánh cầu (`PlaySessionCard`) từ màn Đặt Lịch (gồm Ngày, Badge trạng thái như `Chờ thanh toán`, `Hôm nay`, khung giờ, tiền sân, tiền cầu, tổng tiền, tỉ lệ đã trả `x/y đã trả`).
   - **Bộ lọc dữ liệu:**
     - Lọc các session có ngày nằm trong khoảng từ hôm nay ($T$) đến 3 ngày tới ($T \le \text{date} \le T+3$).
     - Sắp xếp tăng dần theo thời gian diễn ra.
   - **Tương tác:** Giữ nguyên nút `Chi tiết >` trỏ vào `PlaySessionDetail`.

3. **Danh sách thành viên còn nợ tiền (Debt Tracker):**
   - **Nguồn dữ liệu:** `SessionParticipant` join với `PlaySession`.
   - **Điều kiện:** `session.status IN ['WAITING_PAYMENT', 'COMPLETED']` AND `isPaid = false` AND `allocatedAmount > 0`.
   - **Hiển thị:** 
     - Tên thành viên / khách nợ.
     - Tổng số tiền nợ lũy kế gộp tất cả các buổi.
     - Nút thao tác nhanh: "Thu tiền" (mở QR / đánh dấu `isPaid = true`).

---

### B. Chỉ số Tài chính & Dòng tiền (Financial Metrics)

Thiết kế 3 Stat Cards tổng quan (hỗ trợ chọn mốc thời gian: *Tất cả / Tháng này / Tháng trước*):

1. **Tổng tiền các buổi chơi đã hoàn thành:**
   - **Công thức:** $\sum \text{session.totalCost}$ của các session có `status = 'COMPLETED'`.
2. **Tổng doanh thu bán cầu:**
   - **Công thức:** $\sum (\text{usage.quantity} \times \text{usage.pieceSellPrice})$ thu từ các buổi chơi.
3. **Lãi gộp từ chênh lệch tiền cầu:**
   - **Công thức:** $\sum [\text{usage.quantity} \times (\text{usage.pieceSellPrice} - \text{usage.pieceCostPrice})]$.

---

### C. Thống kê Kho cầu & Tiêu thụ (Inventory & Consumption)

1. **Biểu đồ biến động giá vốn nhập cầu (Line Chart):**
   - **Nguồn dữ liệu:** Bảng `ShuttleReceipt` (phiếu nhập kho).
   - **Trực quan hóa:** Dùng **Recharts** vẽ biểu đồ đường:
     - Trục X: Ngày nhập kho.
     - Trục Y: Đơn giá nhập/quả (hoặc đơn giá/ống).
     - Đường line phân loại theo từng tên loại cầu (`TC77`, `test`...).

2. **Thống kê lời/lỗ & tiêu thụ theo từng loại cầu:**
   - **Trực quan hóa:** Bảng phân tích chi tiết (Data Table) hiển thị:
     - **Tên loại cầu**
     - **Tổng số quả đã đánh**
     - **Tồn kho hiện tại**
     - **Doanh thu tạo ra** ($\text{Đã đánh} \times \text{pieceSellPrice}$)
     - **Giá vốn tương ứng** ($\text{Đã đánh} \times \text{pieceCostPrice}$)
     - **Lợi nhuận gộp** ($\text{Doanh thu} - \text{Giá vốn}$)

---

## 3. Yêu Cầu Kỹ Thuật Cho Agent

### 3.1. Tái sử dụng Component (Frontend)
- Tìm component thẻ phiên chơi tại màn Đặt Lịch (ví dụ: `SessionCard.tsx` hoặc tương đương) và thẻ tồn kho tại màn Cầu (`StockSummaryCard.tsx`) để import hoặc trích xuất thành component dùng chung (`shared/components`), tránh viết lại CSS/HTML từ đầu.

### 3.2. Backend Endpoints (Express + Prisma)
Tạo `analytics.controller.ts` & `analytics.service.ts`:
- `GET /api/analytics/dashboard-summary`: Trả về dữ liệu cho khối Tồn kho, Session 3 ngày tới, Thành viên nợ tiền.
- `GET /api/analytics/financials?range=...`: Trả về 3 chỉ số tài chính (Doanh thu session, Doanh thu cầu, Lãi gộp).
- `GET /api/analytics/shuttle-analytics`: Trả về lịch sử giá nhập (cho Recharts) và bảng lời/lỗ tiêu thụ theo loại cầu.