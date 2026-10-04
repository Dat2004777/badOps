# Yêu Cầu Kỹ Thuật: Module Dashboard & Analytics Vận Hành (badOps)

## 1. Tổng quan & Định hướng Triển khai
Xây dựng màn hình Dashboard & Analytics tổng hợp tình hình vận hành cho ứng dụng **badOps**.
> **Lưu ý kiến trúc UI & Tái sử dụng:**
> - **Tái sử dụng (Duplicate/Reuse):** Tận dụng tối đa component thẻ phiên chơi từ màn **Đặt Lịch** (`PlaySessionCard`) và thẻ tồn kho từ màn **Cầu** (`StockSummaryCard`).
> - **Bộ lọc thời gian toàn cục (Global Time Filter):** Hỗ trợ lọc đa chiều xuyên suốt các chỉ số tài chính và biểu đồ tiêu thụ.

---

## 2. Đặc Tả Bộ Lọc Thời Gian (Time Filter Specification)

Đặt một thanh điều khiển bộ lọc (Segmented Control / Tabs / Select dropdown) ở đầu màn hình Dashboard với 5 chế độ:

| Chế độ | Phạm vi thời gian (`startDate` -> `endDate`) | Mô tả hành vi |
| :--- | :--- | :--- |
| **Ngày** (`day`) | `00:00:00` đến `23:59:59` của ngày được chọn (mặc định là hôm nay) | Có nút điều hướng `< Ngày trước` và `Ngày sau >` |
| **Tuần** (`week`) | Đầu tuần (Thứ 2) đến cuối tuần (Chủ Nhật) của tuần hiện tại | Theo dõi nhịp đánh cầu theo tuần |
| **Tháng** (`month`) | Ngày 1 đến ngày cuối cùng của tháng được chọn (mặc định tháng hiện tại) | Có bộ chọn tháng/năm |
| **Năm** (`year`) | `01/01` đến `31/12` của năm được chọn | Đánh giá tổng kết năm |
| **Tổng** (`all`) | Toàn bộ dữ liệu từ trước đến nay (không áp điều kiện thời gian) | Xem bức tranh tài chính lũy kế |

> **Phạm vi tác động của bộ lọc:**
> - Tác động trực tiếp lên **Nhóm B (Chỉ số Tài chính)** và **Nhóm C (Thống kê tiêu thụ kho cầu)**.
> - **Nhóm A (Cảnh báo)**: Giữ cố định hiển thị thời gian thực (Lịch 3 ngày tới, nợ hiện tại, tồn kho hiện tại) không bị ảnh hưởng bởi bộ lọc lịch sử.

---

## 3. Chi tiết các thành phần giao diện & Logic

### A. Nhóm Cảnh báo & Phiên chơi sắp tới (Alerts & Upcoming Sessions)
*(Dữ liệu thời gian thực - Realtime)*

1. **Khối Tồn kho cầu (Duplicate từ màn Cầu):**
   - **Tái sử dụng:** Sao chép Card tổng quan `TỒN KHO CẦU` màu xanh đậm ở màn Quản lý Cầu (hiện tổng số quả và số ống quy đổi tương đương).
   - **Mức cảnh báo:**
     - Bình thường: Theme xanh chuẩn.
     - Cảnh báo vàng: Tồn kho $\le 24$ quả.
     - Cảnh báo đỏ: Tồn kho $\le 12$ quả.
   - **Tương tác:** Nhấp chuyển sang màn Quản lý Cầu (`/shuttles`).

2. **Các phiên đánh cầu sắp tới trong 3 ngày (Duplicate từ màn Đặt Lịch):**
   - **Tái sử dụng:** Sao chép Card hiển thị phiên đánh cầu (`PlaySessionCard`) từ màn Đặt Lịch (gồm ngày, badge trạng thái `Chờ thanh toán`, `Hôm nay`, khung giờ, chi phí, tỉ lệ `x/y đã trả`).
   - **Bộ lọc:** Lọc các session trong khoảng từ hôm nay ($T$) đến 3 ngày tới ($T \le \text{date} \le T+3$).

3. **Danh sách thành viên còn nợ tiền (Debt Tracker):**
   - **Nguồn:** `SessionParticipant` join với `PlaySession`.
   - **Điều kiện:** `session.status IN ['WAITING_PAYMENT', 'COMPLETED']` AND `isPaid = false` AND `allocatedAmount > 0`.
   - **Hiển thị:** Tên thành viên/khách nợ, tổng số tiền nợ lũy kế, nút thu tiền/mở QR.

---

### B. Nhóm Chỉ số Tài chính & Dòng tiền (Financial Metrics)
*(Thay đổi theo Bộ lọc Thời gian đã chọn ở Mục 2)*

1. **Tổng tiền các buổi chơi đã hoàn thành:**
   - **Công thức:** $\sum \text{session.totalCost}$ của các session có `status = 'COMPLETED'` trong khoảng thời gian lọc.
2. **Tổng tiền thu bán cầu:**
   - **Công thức:** $\sum (\text{usage.quantity} \times \text{usage.pieceSellPrice})$ phát sinh trong khoảng thời gian lọc.
3. **Lãi gộp từ chênh lệch tiền cầu:**
   - **Công thức:** $\sum [\text{usage.quantity} \times (\text{usage.pieceSellPrice} - \text{usage.pieceCostPrice})]$ phát sinh trong khoảng thời gian lọc.

---

### C. Thống kê Kho cầu & Tiêu thụ (Inventory Analytics)
*(Thay đổi theo Bộ lọc Thời gian đã chọn ở Mục 2)*

1. **Biểu đồ biến động giá vốn nhập cầu (Line Chart - Recharts):**
   - **Nguồn:** `ShuttleReceipt` (phiếu nhập kho).
   - **Trục hoành (X):** Ngày nhập.
   - **Trục tung (Y):** Đơn giá nhập/quả (hoặc theo ống).
   - **Phân line:** Từng loại cầu (`TC77`, `test`...).
   - Nếu chọn `all` hoặc `year`: Gom nhóm hiển thị theo từng tháng để biểu đồ không bị dày đặc.

2. **Bảng phân tích lời/lỗ & tiêu thụ theo từng loại cầu:**
   - Bảng thống kê hiển thị:
     - **Tên loại cầu**
     - **Số quả đã đánh** (tiêu hao trong khoảng thời gian lọc)
     - **Tồn kho hiện tại** (số lượng thực tế tại thời điểm xem)
     - **Doanh thu tạo ra** ($\text{Đã đánh} \times \text{pieceSellPrice}$)
     - **Giá vốn tương ứng** ($\text{Đã đánh} \times \text{pieceCostPrice}$)
     - **Lợi nhuận gộp** ($\text{Doanh thu} - \text{Giá vốn}$)

---

## 4. Đặc Tả Kỹ Thuật Backend (API Contract)

### Query Parameters chuẩn:
Mọi endpoint tài chính & thống kê đều nhận:
- `timeRange`: `'day' | 'week' | 'month' | 'year' | 'all'`
- `targetDate`: Chuỗi ISO date (dùng để xác định ngày/tuần/tháng/năm cụ thể cần tra soát, mặc định là ngày hiện tại nếu không truyền).

### Endpoints cần cập nhật:
1. `GET /api/analytics/realtime-alerts`
   - Trả về: `{ stockSummary, upcomingSessions, debtParticipants }`.
2. `GET /api/analytics/financial-summary?timeRange=month&targetDate=2026-10-04`
   - Trả về: `{ totalCompletedCost, totalShuttleRevenue, grossShuttleProfit }`.
3. `GET /api/analytics/shuttle-stats?timeRange=month&targetDate=2026-10-04`
   - Trả về: `{ priceHistory: [], consumptionBreakdown: [] }`.
