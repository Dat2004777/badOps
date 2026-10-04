# BAD_OPS - HỆ THỐNG KIỂM TRA TOÀN DIỆN & CHECKLIST SỬA LỖI

> **Ngày cập nhật:** 04/10/2026  
> **Phạm vi kiểm tra:** Toàn bộ luồng ứng dụng (**badOps-fe** & **badOps-be**) bao gồm: Đặt lịch (Play Sessions), Cầu lông (Shuttles), Sân cầu (Courts), Thành viên & Khách (Members & Guests), và Tính toán chi phí / Làm tròn giá tiền.

---

## 📋 TỔNG QUAN TÌNH TRẠNG HỆ THỐNG

| Phân hệ | Mức độ nghiêm trọng | Trạng thái hiện tại | Vấn đề chính & Tiến độ |
| :--- | :--- | :--- | :--- |
| **Giá tiền & Làm tròn** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Đã áp dụng chuẩn làm tròn trần 1.000đ (`Math.ceil`), hỗ trợ sửa tay không auto-split lại, validation gate chặn thiếu tiền và cho phép dôi dư, nút "Chia đều lại" đặt cạnh badge dôi dư |
| **Member as Guest** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Đã kiểm tra `tx.$queryRaw` (case-insensitive) tái sử dụng member đã có, FE bảo lưu `memberId > 0` khi sync, thống nhất độ dài tên $\ge 1$ ký tự |
| **Đặt lịch (Sessions)** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Đã xử lý ID sân âm, lưu bằng nút, combobox cầu/sân, chặn cầu 0 quả, scroll sân đấu, toast z-index; hỗ trợ hủy/xóa thủ công và tính giờ qua đêm |
| **Frontend Build** | 🟢 Đã xử lý (Fixed) | ✅ Build Passed 100% | Đã sửa 10 lỗi TypeScript compile errors, `npm run build` xuất bản Vite thành công |
| **Cầu & Nhập kho** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Đã đồng bộ công thức tính giá vốn `pieceCost`, hiển thị `formatVND`, bỏ hardcode 12 quả/ống, combobox phiếu nhập, chặn thêm cầu khi hết kho |
| **Sân cầu (Courts)** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Tự động tạo sân mới khi ID âm, truyền giá người dùng chỉ định thay vì gán cứng 120k |

---

## 1. PHÂN HỆ 1: GIÁ TIỀN & LÀM TRÒN KHÔNG MATCHING (PRICING & SPLIT)

- [x] **1.1. Lỗi chốt sổ thất bại do lệch tiền chia giữa FE và BE & Nghiệp vụ chia tiền quyết toán (Session Settlement)** *(Đã xử lý)*
  - **Hiện tượng cũ:** FE tính chia tiền bằng `Math.round(grandTotal / count)` gửi `amount` lẻ đồng. Khi chốt sổ sang `COMPLETED`, BE kiểm tra `totalAllocated !== grandTotal` ($99.999 \neq 100.000$) $\rightarrow$ Quăng lỗi HTTP 500/400. Thoát ra vào lại bị reset về chia đều làm tròn ban đầu; sửa tay bị tự động tính bù trừ làm nhảy tiền các thành viên khác.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
    - [`badOps-fe/src/services/playSessionApi.ts`](badOps-fe/src/services/playSessionApi.ts)
    - [`badOps-be/src/services/playSession.service.ts`](badOps-be/src/services/playSession.service.ts)
    - [`badOps-be/prisma/schema.prisma`](badOps-be/prisma/schema.prisma)
  - **Giải pháp đã thực hiện:**
    - **Quy tắc làm tròn lên (Ceil to Nearest 1,000 VND):** `Math.ceil(amount / 1000) * 1000` được áp dụng ngay từ đầu khi tạo session hoặc mở màn hình, đảm bảo tính sẵn sàng trước khi người dùng gõ phím.
    - **Hỗ trợ can thiệp thủ công (Manual override):** Thêm cột `is_manual` vào database Turso, prisma schema, backend DTO và frontend type. Gắn tag trực quan `Sửa tay` cho người chơi được chỉnh sửa tiền.
    - **Chỉ làm tròn ban đầu duy nhất 1 lần:** Giữ nguyên số tiền đã lưu của từng thành viên khi thoát ra vào lại modal; không tự động làm tròn hay reset tiền nếu đã có dữ liệu.
    - **Không tự chia đều lại trong quá trình sửa:** Khi người dùng sửa số tiền của bất kỳ ai, chỉ thành viên đó được cập nhật giá trị mới. Các thành viên còn lại giữ nguyên số tiền, không bị hệ thống tự bù trừ phân bổ lại.
    - **Validation Gate & Hiển thị dôi dư/thiếu hụt:** Chặn chốt sổ/lưu khi tổng thu thiếu (`diff < 0`), cho phép dôi dư (`diff >= 0`). Hiển thị cảnh báo màu đỏ kèm số tiền thiếu hoặc badge màu xanh `Dôi dư: +...đ` / `Khớp 100% hóa đơn`.
    - **Di chuyển nút "Chia đều lại":** Gỡ nút khỏi tiêu đề mục Thành Viên, chuyển xuống đặt ngay cạnh badge Dôi dư / Thiếu tiền / Khớp 100% hóa đơn.

- [x] **1.2. Thuật toán `calculateEqualSplit.util.ts` ở BE dồn hết tiền chênh vào người đầu tiên** *(Đã xử lý)*
  - **Hiện tượng cũ:** BE lấy `grandTotal - baseShare * count` và cộng toàn bộ số âm vào `amounts[0]`. Khiến người đầu tiên phải trả ít hơn hẳn các người sau (vd: 32k trong khi 2 người sau trả 34k).
  - **File liên quan:**
    - [`badOps-be/src/utils/calculateEqualSplit.util.ts`](badOps-be/src/utils/calculateEqualSplit.util.ts)
  - **Giải pháp đã thực hiện:** Refactor toàn bộ sang thuật toán chia đều làm tròn trần theo quy tắc Ceil 1.000đ: Mọi người chơi đều làm tròn lên bội số 1.000đ gần nhất (`Math.ceil(grandTotal / count / 1000) * 1000`), không còn dồn bất kỳ khoản chênh âm nào vào người đầu tiên.

- [x] **1.3. Lệch công thức tính giá vốn 1 quả cầu (`pieceCost`) giữa các màn hình & Lỗi hiển thị kho cầu** *(Đã xử lý)*
  - **Hiện tượng cũ:**
    - BE làm tròn 2 lần gây lệch số.
    - FE Kho cầu hiển thị `toFixed(0) + '.000/quả'` làm tròn sai lệch hàng nghìn (26.333đ thành 26.000đ/quả).
    - FE Lịch sử hardcode chia cho 12 quả.
  - **File liên quan:**
    - [`badOps-be/src/services/shuttleReceipt.service.ts`](badOps-be/src/services/shuttleReceipt.service.ts)
    - [`badOps-be/src/services/shuttle.service.ts`](badOps-be/src/services/shuttle.service.ts)
    - [`badOps-fe/src/modules/shuttles/NewReceiptModal.tsx`](badOps-fe/src/modules/shuttles/NewReceiptModal.tsx)
    - [`badOps-fe/src/modules/shuttles/ShuttleListSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleListSubscreen.tsx)
    - [`badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx)
  - **Giải pháp đã thực hiện:**
    - Thống nhất công thức tính giá vốn quả từ tổng tiền và tổng quả thực tế (`Math.round(data.totalAmount / totalPieces)`).
    - Bổ sung `piecesPerTube: true` vào `shuttleSelect` trong `shuttle.service.ts` ở BE.
    - Sửa `ShuttleListSubscreen.tsx`: Dùng `formatVND(shuttle.pieceCostPrice) + '/quả'`, giá vốn hiển thị chuẩn xác từng đồng.
    - Sửa `ShuttleReceiptsSubscreen.tsx`: Lấy `piecesPerTube` theo từng loại cầu khi fallback thay vì gán cứng 12.

- [x] **1.4. Lệch thời lượng tính tiền sân khi chơi qua đêm / fallback** *(Đã xử lý)*
  - **Hiện tượng cũ:** `calculateDurationHours` trong `formatters.ts` chỉ tính `eHours - sHours` trong ngày; nếu giờ đánh qua nửa đêm (vd: 23:00 đến 01:00 hôm sau) hoặc âm thì fallback cứng `dur = 2` hoặc `dur = 1`.
  - **File liên quan:**
    - [`badOps-fe/src/utils/formatters.ts`](badOps-fe/src/utils/formatters.ts)
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp đã thực hiện:**
    - Sửa `calculateDurationHours`: Sử dụng hiệu số timestamp `(new Date(endIso).getTime() - new Date(startIso).getTime()) / (1000 * 60 * 60)` khớp 100% với Backend.
    - Sửa `NewPlaySessionModal.tsx`: Tự động cộng thêm 24 giờ (`endMinutes += 24 * 60`) khi `endMinutes <= startMinutes` để tính đúng số giờ chơi thực tế qua đêm.
    - Sửa `BadOpsContext.tsx`: Tự động cộng 1 ngày cho `endDateTime` khi giờ kết thúc trước giờ bắt đầu (chơi qua đêm), không quăng lỗi sai.

---

## 2. PHÂN HỆ 2: TẠO MEMBER AS GUEST NẾU CHƯA CÓ SẴN (GUEST HANDLING)

- [x] **2.1. Nhân bản thành viên rác trong Database mỗi khi tạo/sửa phiên đánh** *(Đã xử lý)*
  - **Hiện tượng cũ:** Khi nhận `guestName`, BE lập tức gọi `tx.member.create` mà không kiểm tra tên đã có trong DB hay chưa. Nếu cùng 1 người khách tham gia 5 buổi chơi, DB sẽ tạo ra 5 dòng Member trùng tên với 5 ID khác nhau.
  - **File liên quan:**
    - [`badOps-be/src/utils/resolveMemberId.util.ts`](badOps-be/src/utils/resolveMemberId.util.ts)
  - **Giải pháp đã thực hiện:** Bổ sung truy vấn `SELECT id FROM members WHERE LOWER(full_name) = LOWER(${trimmedName}) AND is_deleted = 0 LIMIT 1` trước khi tạo mới. Nếu đã tồn tại người chơi trùng tên (không phân biệt hoa/thường), tái sử dụng ngay ID đó thay vì nhân bản dòng mới.

- [x] **2.2. Frontend `syncSessionToBackend` xóa mất `memberId` của khách đã tạo** *(Đã xử lý)*
  - **Hiện tượng cũ:** Code kiểm tra `isDbMember = members.some(mem => mem.id === m.memberId)`. Nếu khách đã được BE tạo ID nhưng state `members` ở FE chưa kịp cập nhật, FE sẽ xóa bỏ `memberId` và gửi lại `guestName` $\rightarrow$ BE lại sinh thêm bản ghi trùng lặp.
  - **File liên quan:**
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp đã thực hiện:** Luôn bảo lưu `memberId` khi `typeof m.memberId === 'number' && m.memberId > 0`, chỉ gửi `guestName` khi chưa từng có `memberId`.

- [x] **2.3. Bất đồng bộ validation độ dài tên khách (1 ký tự vs 2 ký tự)** *(Đã xử lý)*
  - **Hiện tượng cũ:** `member.schema.ts` cho phép tên $\ge 1$ ký tự, nhưng `play-session.schema.ts` lại bắt `guestName` phải $\ge 2$ ký tự khiến BE ném lỗi 400 không đồng nhất.
  - **File liên quan:**
    - [`badOps-be/src/schema/play-session.schema.ts`](badOps-be/src/schema/play-session.schema.ts)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp đã thực hiện:** Thống nhất độ dài tên tối thiểu là 1 ký tự (`.min(1, "Tên khách không được để trống")`) trên toàn bộ Backend schema và Frontend validation.

- [x] **2.5. Khắc phục lỗi gõ tiếng Việt / mất dấu khi nhập tên thành viên mới trong modal** *(Đã xử lý)*
  - **Hiện tượng cũ:** Khi gõ tên tiếng Việt có dấu (Telex/VNI) trong ô thêm thành viên, các sự kiện cập nhật state tức thời làm ngắt quãng bộ gõ IME khiến chữ bị nuốt dấu hoặc biến dạng.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Tách state input đệm (buffer input state) và xử lý sự kiện composition (`onCompositionStart`, `onCompositionEnd`) để bộ gõ tiếng Việt hoạt động ổn định và trơn tru.

---

## 3. PHÂN HỆ 3: LUỒNG ĐẶT LỊCH (PLAY SESSIONS)

- [x] **3.1. Trạng thái `UPCOMING` & Hành vi quản trị buổi chơi** *(Đã xử lý)*
  - **Cơ chế:** Buổi chơi giữ trạng thái `UPCOMING` khi chưa diễn ra; người dùng có thể Hủy ("Hủy") hoặc Xóa vĩnh viễn ("Xóa") thủ công ngay trên Card và trong Modal, không cần ép nút chuyển trạng thái thủ công.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionCard.tsx`](badOps-fe/src/modules/sessions/PlaySessionCard.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)

- [x] **3.2. Crash API khi thêm sân mới trực tiếp trong Modal Đặt Lịch** *(Đã xử lý)*
  - **Hiện tượng cũ:** Khi gõ tên sân mới chưa có trong hệ thống, modal tạo tạm `courtId = -Date.now()`. `BadOpsContext.tsx` gửi thẳng ID âm này lên BE $\rightarrow$ BE Zod schema từ chối vì `courtId` phải $> 0$.
  - **File liên quan:**
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp đã thực hiện:** Trong `createSession`, nếu phát hiện `courtId <= 0`, hệ thống tự động tìm kiếm sân theo tên hoặc gọi API `courtApi.create` để tạo sân mới trong DB trước, lấy ID thực tế gán vào payload trước khi tạo buổi chơi.

- [x] **3.3. Xử lý nhập tiền dịch vụ / nước uống (`serviceFee`) bị đơ số 0** *(Đã xử lý)*
  - **Hiện tượng cũ:** Khi người dùng xóa trắng ô tiền dịch vụ để nhập lại, input tự ép về số `'0'` khiến thao tác gõ số mới bị vướng.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Cho phép giữ chuỗi rỗng khi đang chỉnh sửa, chỉ chuyển về số `0` khi `onBlur`, không auto update lên server trên blur.

- [x] **3.4. Bổ sung tính năng xóa phiên đánh đã hủy & Sửa nút Hủy trên thẻ phiên đánh** *(Đã xử lý)*
  - **Hiện tượng cũ:** Nút "Hủy" ngoài thẻ `PlaySessionCard` bị gán nhầm hành vi mở modal; hệ thống chưa có tính năng xóa phiên đã hủy (`CANCELLED`).
  - **File liên quan:**
    - [`badOps-be/src/services/playSession.service.ts`](badOps-be/src/services/playSession.service.ts)
    - [`badOps-be/src/controllers/playSession.controller.ts`](badOps-be/src/controllers/playSession.controller.ts)
    - [`badOps-be/src/routes/playSession.routes.ts`](badOps-be/src/routes/playSession.routes.ts)
    - [`badOps-fe/src/services/playSessionApi.ts`](badOps-fe/src/services/playSessionApi.ts)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionCard.tsx`](badOps-fe/src/modules/sessions/PlaySessionCard.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Bổ sung endpoint `DELETE /api/play-sessions/:id` (chỉ xóa session `CANCELLED`), thêm nút Xóa với hộp thoại xác nhận trên cả Card và Modal.

- [x] **3.5. Bỏ auto update trên từng keystroke/blur khi sửa chi tiết phiên đánh, chuyển sang lưu bằng nút 'Lưu'** *(Đã xử lý)*
  - **Hiện tượng cũ:** Sửa thông tin trong modal gọi API liên tục gây giật lag, mất focus bàn phím; nút "Lưu" bị vô dụng.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Quản lý toàn bộ thông tin sửa ở draft state cục bộ, live preview tức thời 0ms latency, tính toán `isDirty` chuẩn xác, chỉ gọi API khi bấm "Lưu".

- [x] **3.6. Khắc phục lỗi crash khi mở modal chi tiết phiên đánh & lỗi tải danh sách sân + cầu từ BE** *(Đã xử lý)*
  - **Hiện tượng cũ:** Vi phạm React Rules of Hooks và lỗi tràn số 32-bit integer trong Prisma LibSQL driver.
  - **File liên quan:**
    - [`badOps-be/src/schema/court.schema.ts`](badOps-be/src/schema/court.schema.ts)
    - [`badOps-be/src/schema/shuttle.schema.ts`](badOps-be/src/schema/shuttle.schema.ts)
    - [`badOps-be/src/schema/play-session.schema.ts`](badOps-be/src/schema/play-session.schema.ts)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Đặt trần `.max(2147483647)` cho Zod schema, xóa `useMemo` tính `isDirty`, dùng hàm an toàn `formatNumberVN` và fallback mảng rỗng.

- [x] **3.7. Cải tiến chọn Cầu Đã Dùng và Sân Thi Đấu trong Modal Tạo Phiên Đánh thành combobox vừa gõ vừa chọn dropdown** *(Đã xử lý)*
  - **Hiện tượng cũ:** Thẻ `<select>` cố định không gõ tìm kiếm được; sân đã chọn không click đổi trực tiếp được.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
  - **Giải pháp đã thực hiện:** Dùng `<input list="...">` kết hợp `<datalist>`, hỗ trợ vừa gõ vừa chọn, click đổi loại cầu và sân trực tiếp trên thẻ.

- [x] **3.8. Cố định scroll tại Sân Thi Đấu & Đổi tiêu đề Modal Đặt Lịch thành 'Thêm Lịch Mới' / 'Thông Tin Lịch'** *(Đã xử lý)*
  - **Hiện tượng cũ:** Vị trí cuộn nằm ở phần cầu đã dùng gây khó thao tác danh sách sân; tiêu đề modal chưa đồng nhất nhận diện.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Chuyển vùng cuộn lên danh sách sân thi đấu; cập nhật tiêu đề thành **"Thêm Lịch Mới"** trong modal tạo và **"Thông Tin Lịch"** trong modal chi tiết.

- [x] **3.9. Chặn thêm cầu vào phiên khi tồn kho bằng 0 & Nâng layer z-index thông báo Toast lên trên cùng** *(Đã xử lý)*
  - **Hiện tượng cũ:** Cầu còn 0 quả trong kho vẫn thêm được vào phiên; Toast thông báo bị chìm dưới các modal.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
    - [`badOps-fe/src/components/ui/Toast.tsx`](badOps-fe/src/components/ui/Toast.tsx)
  - **Giải pháp đã thực hiện:** Kiểm tra `remainingQuantity <= 0` và số lượng vượt tồn kho để chặn kèm thông báo lỗi; nâng `z-index` của Toast lên `z-[9999]`.

- [x] **3.10. Chuyển trạng thái 'Đã trả / Chưa trả' của thành viên sang draft state cục bộ, chỉ lưu khi bấm 'Lưu'** *(Đã xử lý)*
  - **Hiện tượng cũ:** Bấm nút "Đã trả / Chưa trả" trong modal chi tiết gọi API PUT cập nhật server ngay lập tức. Thao tác bấm nhanh bị delay mạng, giật lag và re-render liên tục.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp đã thực hiện:** Quản lý cờ `isPaid` trong draft state cục bộ `memberAllocations`, phản hồi tức thời 0ms không độ trễ, kích hoạt trạng thái `isDirty` bật nút "Lưu", chỉ gửi dữ liệu lên server khi bấm "Lưu".

---

## 4. PHÂN HỆ 4: LUỒNG CẦU & KHO CẦU (SHUTTLES & RECEIPTS)

- [Bỏ - không cần tính tốc độ tiêu hao] **4.1. Sửa lỗi tính tiêu hao trung bình và hiển thị tồn kho cầu**
  - **Hiện tượng:** Biến `estimatedSessions` không được dùng (TS6133).
  - **Giải pháp:** Đã xử lý trong đợt fix TypeScript build.

- [x] **4.2. Khắc phục hardcode 12 quả/ống trong Lịch sử nhập cầu** *(Đã xử lý)*
  - **File liên quan:**
    - [`badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx)
  - **Giải pháp đã thực hiện:** Sử dụng `receipt.pieceCost` từ database và fallback theo `piecesPerTube` của loại cầu tương ứng.

- [x] **4.3. Cải tiến ô chọn loại cầu trong Phiếu nhập cầu (`NewReceiptModal`) sang dạng combobox** *(Đã xử lý)*
  - **File liên quan:**
    - [`badOps-fe/src/modules/shuttles/NewReceiptModal.tsx`](badOps-fe/src/modules/shuttles/NewReceiptModal.tsx)
  - **Giải pháp đã thực hiện:** Chuyển sang `<input list="receiptShuttlesDatalist">` kết hợp `<datalist>`, tự động tạo loại cầu mới nếu người dùng nhập tên chưa có trong kho.

---

## 5. PHÂN HỆ 5: LUỒNG SÂN CẦU (COURTS)

- [x] **5.1. Bỏ gán cứng giá sân 120.000đ khi thêm sân tự do** *(Đã xử lý)*
  - **File liên quan:**
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp đã thực hiện:** Truyền kèm `pricePerHour` từ form nhập vào hàm tạo sân.

---

## 6. PHÂN HỆ 6: KHẮC PHỤC 10 LỖI BIÊN DỊCH TYPESCRIPT (FRONTEND BUILD)

- [x] **6.1. Sửa lỗi kiểu dữ liệu gán `matched` trong `BadOpsContext.tsx`** *(Đã sửa)*
- [x] **6.2. Sửa lỗi `cleanNumber()` trả về `number` bị bọc `parseInt` sai kiểu trong `NewPlaySessionModal.tsx`** *(Đã sửa)*
- [x] **6.3. Sửa lỗi biến unused `estimatedSessions` trong `ShuttlecockView.tsx`** *(Đã sửa)*

---

## 🎯 TỔNG KẾT

Toàn bộ các phân hệ trong Checklist đã được xử lý, kiểm thử tự động và đồng bộ 100% giữa Frontend và Backend.
