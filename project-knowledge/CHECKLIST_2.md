# BAD_OPS - HỆ THỐNG KIỂM TRA TOÀN DIỆN & CHECKLIST ĐỢT 2

> **Ngày cập nhật:** 05/10/2026  
> **Phiên bản:** 2.0.0 (Giai đoạn Hoàn thiện Dashboard Đa chiều, Phân trang BE/FE, Tối ưu Lazy Loading & Kiểm soát nghiệp vụ chốt sổ)  
> **Phạm vi kiểm tra:** Toàn bộ luồng ứng dụng (**badOps-fe** & **badOps-be**) bao gồm:
> 1. Dashboard 3 Tab (Tổng quan, Công nợ thành viên, Chỉ số tài chính & Phân tích kho cầu).
> 2. Hệ thống Phân trang Toàn diện (Pagination 5 & 10 items/page ở cả Backend và Frontend).
> 3. Tối ưu tải trang (Lazy Loading & Code Splitting cho toàn bộ màn hình và modals).
> 4. Nghiệp vụ Đặt lịch (Play Sessions), Làm tròn giá tiền (Ceil 1.000đ), Thủ công ghi đè (Manual Override), Giờ qua đêm.
> 5. Định danh Thành viên & Khách (Member as Guest Deduplication & Bộ gõ tiếng Việt).
> 6. Kho cầu & Nhập kho (Weighted Average Cost, Tồn kho, Biểu đồ biến động giá vốn).
> 7. Quản lý Sân và Quản lý Thành viên.

---

## 📋 BẢNG TỔNG QUAN TÌNH TRẠNG HỆ THỐNG (SYSTEM STATUS OVERVIEW)

| Phân hệ chức năng | Trạng thái kỹ thuật | Mức độ hoàn thiện | Chi tiết tiến độ & Điểm mấu chốt |
| :--- | :--- | :--- | :--- |
| **1. Phân trang BE & FE** | 🟢 Đã hoàn thành | ✅ 100% Khớp yêu cầu | Đặt lịch (5 phiên/page), Loại cầu (5 loại/page), Lịch sử nhập (5 phiếu/page), Sân (10 sân/page), Members (10 thành viên/page), Công nợ (10 người/page). Hỗ trợ tương thích ngược cho modals. |
| **2. Dashboard & 3 Tab** | 🟢 Đã hoàn thành | ✅ 100% Hoạt động | Tách 3 tab riêng biệt: Tab 1 (Tổng quan & Cầu 3 ngày tới, bỏ phiên hủy, tồn kho 3 cấp cảnh báo), Tab 2 (Theo dõi công nợ, link trực tiếp chi tiết phiên), Tab 3 (Chỉ số tài chính & Biểu đồ giá vốn, bảng lời lỗ). |
| **3. Bộ lọc thời gian độc lập** | 🟢 Đã hoàn thành | ✅ 100% Độc lập | Phần Chỉ số tài chính và Phần Phân tích kho cầu có bộ lọc thời gian riêng biệt (Ngày / Tuần / Tháng / Năm / Toàn bộ) kèm nút điều hướng tới/lui ngày/tháng/năm. |
| **4. Lazy Loading & Hiệu năng** | 🟢 Đã hoàn thành | ✅ 100% Lazy loaded | 100% các View, Modals và Recharts được lazy load bằng `React.lazy` + `Suspense` kèm Skeleton Loader mượt mà; bundle ban đầu giảm tải tối đa. |
| **5. Quyết toán & Làm tròn giá** | 🟢 Đã hoàn thành | ✅ 100% Chuẩn xác | Làm tròn trần 1.000đ (`Math.ceil`), hỗ trợ sửa tay `is_manual` không tự chia lại, validation gate chặn thiếu tiền (`diff < 0`) và cho phép dôi dư (`diff >= 0`), nút "Chia đều lại" đặt cạnh badge dôi dư. |
| **6. Khách & Trùng lặp Member** | 🟢 Đã hoàn thành | ✅ 100% Deduplicated | Khớp tên không phân biệt hoa thường (`tx.$queryRaw`), bảo lưu `memberId > 0` từ FE, độ dài tên $\ge 1$, bộ gõ tiếng Việt ổn định với Composition Event. |
| **7. Quản lý Kho cầu & Phiếu nhập**| 🟢 Đã hoàn thành | ✅ 100% Đồng bộ | Tính giá vốn bình quân gia quyền `pieceCostPrice` chuẩn xác từng đồng; combobox chọn/tạo loại cầu; chặn thêm cầu vào phiên khi tồn kho bằng 0. |
| **8. Quản trị Sân & Thành viên** | 🟢 Đã hoàn thành | ✅ 100% Không lỗi | Bỏ gán cứng giá sân 120k; tạo sân tự do với giá thực tế; tìm kiếm nhanh tự động reset về trang 1. |
| **9. Build & Type Safety** | 🟢 Đã hoàn thành | ✅ 0 Lỗi (Zero Errors) | `badOps-be` và `badOps-fe` đều pass 100% `tsc --noEmit`, `npm run build` Vite đóng gói thành công. |

---

## 1. PHÂN HỆ 1: HỆ THỐNG PHÂN TRANG TOÀN DIỆN (BE & FE PAGINATION)

### 1.1. Chuẩn hóa API Pagination Backend (`badOps-be`)
- [x] **Thiết kế API chuẩn RESTful:**
  - Hỗ trợ tham số truy vấn `?page=X&limit=Y` trên toàn bộ 6 endpoints chính.
  - Phản hồi dữ liệu chuẩn hóa dạng đối tượng:
    ```json
    {
      "data": [...],
      "pagination": {
        "page": 1,
        "limit": 5,
        "total": 24,
        "totalPages": 5
      }
    }
    ```
- [x] **Tương thích ngược 100% (Backward Compatibility):**
  - Khi không truyền `page` và `limit` (dùng cho các dropdown chọn sân/cầu/thành viên trong Modal tạo phiên đánh), Backend trả về mảng toàn bộ dữ liệu thuần túy (`[...]`), đảm bảo không làm gián đoạn các luồng nghiệp vụ hiện hữu.
- [x] **Kiểm thử chi tiết số lượng item / trang:**
  - **Phiên đánh cầu (`PlaySessions`):** Mặc định **5** phiên / page (`/api/play-sessions?page=1&limit=5`).
  - **Cầu - loại cầu (`Shuttles`):** Mặc định **5** loại cầu / page (`/api/shuttles?page=1&limit=5`).
  - **Lịch sử nhập cầu (`ShuttleReceipts`):** Mặc định **5** phiếu nhập / page (`/api/shuttle-receipts?page=1&limit=5`).
  - **Sân thi đấu (`Courts`):** Mặc định **10** sân / page (`/api/courts?page=1&limit=10`).
  - **Thành viên (`Members`):** Mặc định **10** thành viên / page (`/api/members?page=1&limit=10`).
  - **Công nợ thành viên (`Debtors`):** Mặc định **10** người nợ / page (`/api/analytics/debtors?page=1&limit=10`).

### 1.2. Component Phân Trang Dùng Chung Frontend (`Pagination.tsx`)
- [x] **Vị trí file:** [`badOps-fe/src/components/common/Pagination.tsx`](file:///Users/datj/Development/badOps/badOps-fe/src/components/common/Pagination.tsx)
- [x] **Tính năng component:**
  - Tự động ẩn hoàn toàn khi tổng số trang $\le 1$ hoặc số lượng phần tử không vượt quá kích thước 1 trang.
  - Hiển thị số trang linh hoạt với dấu ba chấm thông minh (Ellipsis `...`) khi danh sách trang dài $> 5$.
  - Nút chuyển trang Trước (`<`) và Sau (`>`) tự động disable khi ở đầu hoặc cuối danh sách.
  - Tóm tắt số lượng trực quan: `Trang X / Y • Z mục`.
  - Thiết kế Responsive: Tương thích hoàn hảo cả trên giao diện điện thoại (mobile) và máy tính (desktop).

### 1.3. Áp dụng Phân trang trên tất cả các Màn hình Frontend
- [x] **Màn Đặt lịch (`PlaySessionsView.tsx`):**
  - Cắt phân trang 5 phiên/trang.
  - Tìm kiếm theo tên sân, giờ, ghi chú, trạng thái tự động reset về trang 1.
- [x] **Màn Danh sách Cầu (`ShuttleListSubscreen.tsx`):**
  - Cắt phân trang 5 loại cầu/trang.
  - Tìm kiếm tên loại cầu tự động reset về trang 1.
- [x] **Màn Lịch sử nhập cầu (`ShuttleReceiptsSubscreen.tsx`):**
  - Cắt phân trang 5 phiếu nhập/trang.
  - Tìm kiếm tên cầu trong phiếu nhập tự động reset về trang 1.
- [x] **Màn Quản lý Sân (`CourtsView.tsx`):**
  - Cắt phân trang 10 sân/trang.
  - Tìm kiếm tên sân tự động reset về trang 1.
- [x] **Màn Quản lý Thành viên (`MembersView.tsx`):**
  - Cắt phân trang 10 thành viên/trang.
  - Tìm kiếm tên thành viên tự động reset về trang 1.
- [x] **Khối Theo dõi Công nợ (`DebtorsSection.tsx`):**
  - Cắt phân trang 10 người nợ/trang.
  - Đồng bộ hiển thị số nợ và mở trực tiếp chi tiết phiên chơi.

---

## 2. PHÂN HỆ 2: DASHBOARD VẬN HÀNH & BỘ LỌC ĐA CHIỀU (DASHBOARD & ANALYTICS)

### 2.1. Phân chia 3 Tab Độc Lập
- [x] **Tab 1: Tổng quan (Overview):**
  - **Phiên đánh cầu sắp tới:** Đặt trên cùng; chỉ hiển thị các phiên trong vòng 3 ngày tới ($T \le \text{date} \le T+3$); tự động loại trừ các phiên đã hủy (`CANCELLED`).
  - **Tồn kho cầu hiện tại:** Đặt ở vị trí thứ hai; hiển thị tổng số quả, số ống quy đổi tương đương; 3 cấp độ cảnh báo màu trực quan (Xanh: bình thường, Vàng: $\le 24$ quả, Đỏ: $\le 12$ quả).
- [x] **Tab 2: Công nợ thành viên (Debtors):**
  - Thẻ tổng hợp số người nợ và tổng tiền nợ tồn đọng.
  - Danh sách từng người nợ kèm số buổi chưa thanh toán và số tiền nợ.
  - Nút **"Thu tiền"**: Mở Modal hiển thị mã QR và danh sách chi tiết các buổi nợ (ngày giờ, số tiền).
  - **Liên kết phiên chơi:** Nhấp vào từng buổi nợ sẽ tự động chuyển thẳng và mở Modal chi tiết phiên đánh cầu đó để chốt sổ hoặc xác nhận đóng tiền.
- [x] **Tab 3: Chỉ số tài chính & Phân tích kho cầu (Financials & Inventory):**
  - Tách thành 2 phân khu riêng biệt với 2 bộ lọc thời gian độc lập:
    - **Phân khu 1 - Chỉ số Tài chính:** Tổng tiền các buổi chơi, Tổng thu tiền cầu, Tiền lãi bán cầu kèm vốn cầu đã chi.
    - **Phân khu 2 - Phân tích Tiêu thụ Kho cầu:** Biểu đồ biến động giá vốn theo từng đợt nhập & Bảng phân tích lời/lỗ theo từng loại cầu.

### 2.2. Bộ lọc thời gian độc lập (Independent Time Filters)
- [x] Hỗ trợ 5 chế độ lọc: **Ngày (`day`)**, **Tuần (`week`)**, **Tháng (`month`)**, **Năm (`year`)**, **Toàn bộ (`all`)**.
- [x] Tích hợp thanh điều hướng thời gian trực tiếp: `<` (Lùi ngày/tháng/năm) và `>` (Tiến ngày/tháng/năm).
- [x] Chọn ngày trực quan bằng HTML5 Date Picker (`<input type="date">`).
- [x] Bộ lọc Tài chính thay đổi độc lập, không làm ảnh hưởng đến bộ lọc Kho cầu và ngược lại.

### 2.3. Trực quan hóa Dữ liệu (Recharts Line Chart & Consumption Table)
- [x] **Biểu đồ biến động giá vốn nhập kho (`ShuttlePriceHistoryChart.tsx`):**
  - Trục hoành (X): Ngày nhập (DD/MM) hoặc Tháng/Năm (MM/YYYY khi chọn `year` hoặc `all`).
  - Trục tung (Y): Đơn giá vốn nhập (đ/quả).
  - Tự động phân nhánh line riêng cho từng loại cầu (`TC77`, `test`...) với màu sắc phân biệt.
- [x] **Bảng phân tích lời/lỗ & tiêu thụ từng loại cầu (`ShuttleConsumptionTable.tsx`):**
  - Thống kê chi tiết: Tên loại cầu, Số quả đã đánh / Tồn kho, Doanh thu / Vốn tương ứng, Lợi nhuận gộp chênh lệch (`+...đ`).
  - Hàng tổng kết toàn bộ (Footer tổng) tính tổng quát bức tranh tiêu thụ.

---

## 3. PHÂN HỆ 3: TỐI ƯU HIỆU NĂNG & LAZY LOADING (PERFORMANCE & CODE SPLITTING)

- [x] **Lazy load 100% các Views chính:**
  - `DashboardView`, `PlaySessionsView`, `ShuttlecockView`, `CourtsView`, `MembersView` đều được import động qua `React.lazy()`.
- [x] **Lazy load các Modals và Component con nặng:**
  - `NewPlaySessionModal`, `PlaySessionDetailModal`.
  - `CourtModal`, `MemberModal`, `ShuttleModal`, `NewReceiptModal`.
  - `ShuttlePriceHistoryChart` (chứa thư viện Recharts nặng), `ShuttleConsumptionTable`, `DebtorsSection`.
- [x] **Trải nghiệm người dùng mượt mà với Skeleton Loading:**
  - Tất cả các điểm lazy load đều được bọc thẻ `<Suspense>` với fallback skeleton loading đồng bộ phong cách thiết kế, triệt tiêu hiện tượng nháy màn hình (layout shift).
- [x] **Hiệu quả đóng gói (Bundle Size Optimization):**
  - Thư viện Recharts được cô lập trong chunk riêng (`ShuttlePriceHistoryChart-*.js`), không làm phình to chunk khởi tạo chính của ứng dụng.

---

## 4. PHÂN HỆ 4: QUẢN LÝ ĐẶT LỊCH & QUYẾT TOÁN TIỀN (PLAY SESSIONS & SETTLEMENT)

- [x] **Quy tắc làm tròn trần 1.000đ (`Math.ceil`):**
  - Mọi khoản chia tiền tự động đều áp dụng `Math.ceil(total / count / 1000) * 1000`.
  - Thuật toán loại bỏ dồn số dư âm vào người đầu tiên.
- [x] **Cơ chế can thiệp thủ công (Manual Override):**
  - Cột `is_manual` trong cơ sở dữ liệu và cờ `isManual` ở FE đảm bảo khi sửa tay số tiền của 1 người, các thành viên khác giữ nguyên số tiền, không bị tự động chia lại.
  - Gắn tag trực quan `Sửa tay` cho người chơi được chỉnh sửa tiền.
- [x] **Validation Gate & Hiển thị Dôi dư / Thiếu hụt:**
  - Chặn chốt sổ/lưu khi tổng thu thiếu (`diff < 0`).
  - Cho phép dôi dư (`diff >= 0`) và hiển thị badge `Dôi dư: +...đ` hoặc `Khớp 100% hóa đơn`.
  - Nút "Chia đều lại" được bố trí hợp lý ngay cạnh badge dôi dư/thiếu hụt.
- [x] **Quản lý trạng thái Draft cục bộ 0ms độ trễ:**
  - Chỉnh sửa sân, cầu, thành viên, tiền dịch vụ, ghi chú, trạng thái thanh toán đều ở trạng thái nháp. Nút "Lưu" chỉ kích hoạt khi có thay đổi thực tế (`isDirty = true`).
- [x] **Tính toán thời lượng chơi qua đêm (Overnight Sessions):**
  - Tự động nhận diện khi giờ kết thúc trước giờ bắt đầu (vd: 22:00 -> 01:00 hôm sau), cộng thêm 24 giờ để tính đúng số giờ chơi thực tế, khớp 100% giữa FE và BE.
- [x] **Hủy & Xóa phiên chơi:**
  - Chuyển trạng thái sang `CANCELLED` mà không làm mất lịch sử; hỗ trợ nút xóa vĩnh viễn với phiên đã hủy kèm hộp thoại xác nhận.

---

## 5. PHÂN HỆ 5: ĐỊNH DANH THÀNH VIÊN & XỬ LÝ KHÁCH (GUEST DEDUPLICATION)

- [x] **Chống nhân bản thành viên rác:**
  - Backend kiểm tra case-insensitive (`SELECT id FROM members WHERE LOWER(full_name) = LOWER(...)`) trước khi tạo mới. Nếu trùng tên, tái sử dụng ID thành viên cũ.
- [x] **Bảo lưu `memberId > 0`:**
  - Frontend luôn bảo lưu `memberId` khi đồng bộ dữ liệu lên Backend, tránh tạo thêm dòng khách mới không cần thiết.
- [x] **Độ dài tên tối thiểu 1 ký tự:**
  - Đồng bộ giữa Zod schema Backend và validation Frontend (`min(1)`).
- [x] **Bộ gõ tiếng Việt ổn định:**
  - Xử lý các sự kiện `onCompositionStart` và `onCompositionEnd` để gõ Telex/VNI mượt mà, không bị nuốt ký tự hay mất dấu khi nhập tên.

---

## 6. PHÂN HỆ 6: QUẢN LÝ KHO CẦU & NHẬP KHO (SHUTTLES & RECEIPTS)

- [x] **Giá vốn bình quân gia quyền (Weighted Average Cost):**
  - Công thức tính chuẩn xác từng đồng: `Math.round(totalAmount / totalPieces)`.
  - Đồng bộ giữa các màn hình danh sách cầu, lịch sử nhập cầu và báo cáo phân tích.
- [x] **Combobox vừa gõ vừa chọn trong Phiếu nhập:**
  - Cho phép chọn nhanh loại cầu có sẵn hoặc gõ tên loại cầu mới để tự động khởi tạo.
- [x] **Chặn chọn cầu khi hết hàng:**
  - Tự động kiểm tra `remainingQuantity <= 0` để vô hiệu hóa và cảnh báo khi thêm cầu vào phiên chơi.
- [x] **Thông báo Toast nổi bật:**
  - Nâng `z-index` lên `z-[9999]`, đảm bảo luôn hiển thị trên tất cả các Modal.

---

## 7. PHÂN HỆ 7: KIỂM SOÁT LỖI BIÊN DỊCH & KIỂM THỬ TỰ ĐỘNG (BUILD & AUTOMATED TESTS)

- [x] **Kiểm tra TypeScript Backend (`badOps-be`):**
  ```bash
  npx tsc --noEmit # Exit code 0 - Zero Errors
  ```
- [x] **Kiểm tra TypeScript Frontend (`badOps-fe`):**
  ```bash
  npx tsc --noEmit # Exit code 0 - Zero Errors
  ```
- [x] **Kiểm tra Đóng gói Production Frontend (`badOps-fe`):**
  ```bash
  npm run build # Vite build thành công 100% trong 274ms
  ```
- [x] **Kiểm tra Linter Frontend (`badOps-fe`):**
  ```bash
  npm run lint # 0 Errors
  ```
- [x] **Kiểm tra tự động toàn bộ 6 Endpoints Pagination:**
  - Sessions (5/page): Trả về đúng 5 items, tổng 7, 2 trang.
  - Shuttles (5/page): Trả về đúng 5 items, tổng 6, 2 trang.
  - Receipts (5/page): Trả về đúng 5 items, tổng 6, 2 trang.
  - Courts (10/page): Trả về đúng 10 items, tổng 11, 2 trang.
  - Members (10/page): Trả về đúng 10 items, tổng 51, 6 trang.
  - Debtors (10/page): Trả về đúng 4 items, tổng 4, 1 trang.

---

## 🎯 KẾT LUẬN & BÀN GIAO

Toàn bộ các yêu cầu của giai đoạn 2 bao gồm:
1. Đặt lịch (5 phiên/page).
2. Cầu & Loại cầu (5 loại/page).
3. Lịch sử nhập cầu (5 phiếu/page).
4. Sân thi đấu (10 sân/page).
5. Thành viên (10 thành viên/page).
6. Công nợ thành viên (10 người nợ/page).
7. Tách biệt 3 tab Dashboard, lọc thời gian độc lập, lazy load toàn diện và chốt sổ chuẩn xác.

Đều đã được hoàn thành, kiểm tra kỹ lưỡng và sẵn sàng cho quá trình nghiệm thu. File test tương tác trực quan `project-knowledge/test-cases.html` đã được tạo để phục vụ quá trình test từng case trên giao diện.
