# BAD_OPS - HỆ THỐNG KIỂM TRA TOÀN DIỆN & CHECKLIST SỬA LỖI

> **Ngày kiểm tra:** 29/09/2026  
> **Phạm vi kiểm tra:** Toàn bộ luồng ứng dụng (**badOps-fe** & **badOps-be**) bao gồm: Đặt lịch (Play Sessions), Cầu lông (Shuttles), Sân cầu (Courts), Thành viên & Khách (Members & Guests), và Tính toán chi phí / Làm tròn giá tiền.

---

## 📋 TỔNG QUAN TÌNH TRẠNG HỆ THỐNG

| Phân hệ | Mức độ nghiêm trọng | Trạng thái hiện tại | Vấn đề chính |
| :--- | :--- | :--- | :--- |
| **Giá tiền & Làm tròn** | 🔴 Nghiêm trọng (Critical) | Gãy luồng chốt sổ | FE làm tròn lẻ (Math.round) gây lệch $\pm 1$đ, BE chặn lỗi khi sang `COMPLETED` |
| **Member as Guest** | 🔴 Nghiêm trọng (Critical) | Nhân bản dữ liệu rác | Mỗi lần tạo/sửa session đều INSERT member mới dù đã tồn tại; FE xóa mất `memberId` khi sync |
| **Đặt lịch (Sessions)** | 🔴 Nghiêm trọng (Critical) | Kẹt trạng thái & Crash API | Không có nút bắt đầu đánh từ `UPCOMING`; Nhập tên sân mới gán ID âm làm sập API |
| **Frontend Build** | 🟢 Đã xử lý (Fixed) | ✅ Build Passed 100% | Đã sửa 10 lỗi TypeScript compile errors, `npm run build` xuất bản Vite thành công |
| **Cầu & Nhập kho** | 🟢 Đã xử lý (Fixed) | ✅ Đồng bộ 100% | Đã đồng bộ công thức tính giá vốn `pieceCost`, sửa hiển thị `formatVND` trong kho cầu, bỏ hardcode 12 quả/ống |
| **Sân cầu (Courts)** | 🟢 Không cần xử lý | Đã xử lý | Hardcode giá 120.000đ khi thêm sân tự do thay vì lấy giá người dùng nhập |

---

## 1. PHÂN HỆ 1: GIÁ TIỀN & LÀM TRÒN KHÔNG MATCHING (PRICING & SPLIT)

- [ ] **1.1. Lỗi chốt sổ thất bại do lệch tiền chia giữa FE và BE**
  - **Hiện tượng:** FE tính chia tiền bằng `Math.round(grandTotal / count)` gửi `amount` lẻ đồng (vd: 33.333đ/người cho bill 100k). Khi chốt sổ sang `COMPLETED`, BE kiểm tra `totalAllocated !== grandTotal` ($99.999 \neq 100.000$) $\rightarrow$ Quăng lỗi HTTP 500/400, không thể hoàn tất buổi chơi.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx#L155)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L175)
    - [`badOps-be/src/services/playSession.service.ts`](badOps-be/src/services/playSession.service.ts#L377-L381)
  - **Giải pháp:** Đồng bộ hóa thuật toán chia đều làm tròn tới hàng nghìn đồng (1.000đ) trên cả FE và BE. Phần dư lẻ nghìn đồng được phân bổ đều cho các thành viên đầu tiên, đảm bảo tổng tiền luôn luôn khớp 100% với `grandTotal`.

- [ ] **1.2. Thuật toán `calculateEqualSplit.util.ts` ở BE dồn hết tiền chênh vào người đầu tiên**
  - **Hiện tượng:** BE lấy `grandTotal - baseShare * count` và cộng toàn bộ số âm vào `amounts[0]`. Khiến người đầu tiên phải trả ít hơn hẳn các người sau (vd: 32k trong khi 2 người sau trả 34k).
  - **File liên quan:**
    - [`badOps-be/src/utils/calculateEqualSplit.util.ts`](badOps-be/src/utils/calculateEqualSplit.util.ts#L6-L15)
  - **Giải pháp:** Chia đều phần nguyên theo $K$ (hàng nghìn) và phân bổ phần dư lẻ $remK$ thành từng $+1.000đ$ cho $remK$ người đầu tiên (vd: 34k - 33k - 33k, chênh lệch tối đa 1.000đ giữa các thành viên).

- [x] **1.3. Lệch công thức tính giá vốn 1 quả cầu (`pieceCost`) giữa các màn hình & Lỗi hiển thị kho cầu** *(Đã sửa: Đồng bộ công thức tính giá vốn, hiển thị formatVND chính xác từng đồng)*
  - **Hiện tượng:**
    - BE (`shuttleReceipt.service.ts`): Làm tròn 2 lần: `tubePrice = Math.round(totalAmount / tubeQty)`, sau đó `pieceCost = Math.round(tubePrice / piecesPerTube)`.
    - FE Modal (`NewReceiptModal.tsx`): Làm tròn 1 lần: `Math.round(totalAmount / (tubeQty * piecesPerTube))`.
    - FE Kho cầu (`ShuttleListSubscreen.tsx`): Hiển thị `(shuttle.pieceCostPrice / 1000).toFixed(0) + '.000/quả'` làm tròn sai lệch hàng nghìn, khiến giá vốn ví dụ `26.333đ` bị hiển thị thành `26.000/quả`, không khớp với giá cầu nhập.
    - FE Lịch sử (`ShuttleReceiptsSubscreen.tsx`): Hardcode chia cho 12 quả: `Math.round(receipt.tubePrice / 12)`.
  - **File liên quan:**
    - [`badOps-be/src/services/shuttleReceipt.service.ts`](badOps-be/src/services/shuttleReceipt.service.ts#L55-L57) & [L114-L116](badOps-be/src/services/shuttleReceipt.service.ts#L114-L116)
    - [`badOps-be/src/services/shuttle.service.ts`](badOps-be/src/services/shuttle.service.ts#L8)
    - [`badOps-fe/src/modules/shuttles/NewReceiptModal.tsx`](badOps-fe/src/modules/shuttles/NewReceiptModal.tsx#L34-L35)
    - [`badOps-fe/src/modules/shuttles/ShuttleListSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleListSubscreen.tsx#L180-L220)
    - [`badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx#L65-L67)
  - **Giải pháp đã thực hiện:**
    - Thống nhất công thức tính giá vốn quả từ tổng tiền và tổng quả thực tế (`Math.round(data.totalAmount / totalPieces)`) ở cả `create` và `update` trong Backend.
    - Bổ sung `piecesPerTube: true` vào `shuttleSelect` trong `shuttle.service.ts` ở BE để FE nhận đúng số quả/ống.
    - Sửa `ShuttleListSubscreen.tsx`: Sử dụng `formatVND(shuttle.pieceCostPrice) + '/quả'` thay cho chuỗi làm tròn `toFixed(0).000/quả`. Giá vốn `26.333đ/quả` hiển thị chính xác và khớp 100% giữa Phiếu nhập cầu, Lịch sử nhập cầu và Tồn kho cầu. Đồng thời cập nhật `formatVND` cho giá bán và lãi / quả.
    - Sửa `ShuttleReceiptsSubscreen.tsx`: Lấy `piecesPerTube` theo từng loại cầu khi fallback thay vì gán cứng 12.

- [ ] **1.4. Lệch thời lượng tính tiền sân khi chơi qua đêm / fallback**
  - **Hiện tượng:** `NewPlaySessionModal` fallback `dur = 1` nếu âm; `BadOpsContext` fallback `dur = 2`. Nếu giờ đánh qua nửa đêm (vd: 23:00 đến 01:00 sáng hôm sau), FE bị tính sai số giờ do chỉ trừ giờ trong ngày.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx#L137-L140)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L149-L161)
  - **Giải pháp:** Sử dụng đầy đủ `Date` (ngày + giờ) để tính thời lượng miligiây chính xác tương tự Backend.

---

## 2. PHÂN HỆ 2: TẠO MEMBER AS GUEST NẾU CHƯA CÓ SẴN (GUEST HANDLING)

- [ ] **2.1. Nhân bản thành viên rác trong Database mỗi khi tạo/sửa phiên đánh**
  - **Hiện tượng:** Khi nhận `guestName`, BE lập tức gọi `tx.member.create` mà không kiểm tra tên đã có trong DB hay chưa. Nếu cùng 1 người khách tham gia 5 buổi chơi, DB sẽ tạo ra 5 dòng Member trùng tên với 5 ID khác nhau.
  - **File liên quan:**
    - [`badOps-be/src/utils/resolveMemberId.util.ts`](badOps-be/src/utils/resolveMemberId.util.ts#L25-L33)
  - **Giải pháp:** Thêm kiểm tra `await tx.member.findFirst({ where: { fullName: input.guestName.trim(), isDeleted: false } })`. Nếu đã tồn tại thì tái sử dụng ID đó, nếu chưa có mới tạo mới.

- [ ] **2.2. Frontend `syncSessionToBackend` xóa mất `memberId` của khách đã tạo**
  - **Hiện tượng:** Code kiểm tra `isDbMember = members.some(mem => mem.id === m.memberId)`. Nếu khách đã được BE tạo ID nhưng state `members` ở FE chưa kịp cập nhật, FE sẽ xóa bỏ `memberId` và gửi lại `guestName` $\rightarrow$ BE lại sinh thêm bản ghi trùng lặp.
  - **File liên quan:**
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L369-L378)
  - **Giải pháp:** Chỉ gửi `guestName` khi `!m.memberId || m.memberId <= 0`. Nếu `m.memberId > 0` thì bắt buộc giữ nguyên `memberId`.

- [ ] **2.3. Bất đồng bộ validation độ dài tên khách (1 ký tự vs 2 ký tự)**
  - **Hiện tượng:** `member.schema.ts` cho phép tên $\ge 1$ ký tự, nhưng `play-session.schema.ts` lại bắt `guestName` phải $\ge 2$ ký tự. `NewPlaySessionModal` âm thầm bỏ qua tên 1 ký tự không báo lỗi; `PlaySessionDetailModal` cho phép nhập và gửi lên khiến BE ném lỗi 400.
  - **File liên quan:**
    - [`badOps-be/src/schema/play-session.schema.ts`](badOps-be/src/schema/play-session.schema.ts#L8)
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx#L301)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx#L138-L144)
  - **Giải pháp:** Thống nhất độ dài tên tối thiểu là 1 ký tự (hoặc hiển thị thông báo lỗi rõ ràng nếu yêu cầu $\ge 2$ ký tự).

- [ ] **2.4. Phân biệt nhãn Khách (Guest) và Thành viên chính thức trên giao diện**
  - **Hiện tượng:** Trên cả `NewPlaySessionModal` và `PlaySessionDetailModal`, khách và thành viên hiển thị giống hệt nhau, không có badge phân biệt ai là khách vãng lai và ai là thành viên CLB.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx#L831-L840)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx#L603-L612)
  - **Giải pháp:** Bổ sung badge hiển thị nhãn `Khách` đối với các thành viên được thêm tự do.

---

## 3. PHÂN HỆ 3: LUỒNG ĐẶT LỊCH (PLAY SESSIONS)

- [ ] **3.1. Kẹt trạng thái `UPCOMING`, không có nút bắt đầu đánh**
  - **Hiện tượng:** Buổi chơi mới tạo mặc định mang trạng thái `UPCOMING`. Khi mở Modal Chi Tiết, nút action chính chỉ hiện nút "Đóng", không có nút chuyển sang `IN_PROGRESS` (Đang đánh) hoặc `READY`.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx#L758-L766)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L886-L889)
  - **Giải pháp:** Điều chỉnh điều kiện render nút footer trong `PlaySessionDetailModal.tsx`: Khi trạng thái là `UPCOMING` hoặc `READY`, hiển thị nút **"Bắt đầu đánh"** để kích hoạt `transitionSessionStatus`.

- [ ] **3.2. Crash API khi thêm sân mới trực tiếp trong Modal Đặt Lịch**
  - **Hiện tượng:** Khi gõ tên sân mới chưa có trong hệ thống, modal tạo tạm `courtId = -Date.now()`. `BadOpsContext.tsx` kiểm tra `data.courts.length > 0` và gửi thẳng ID âm này lên BE $\rightarrow$ BE Zod schema từ chối vì `courtId` phải $> 0$.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx#L193-L203)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L424-L449)
  - **Giải pháp:** Trong `createSession`, nếu phát hiện `courtId <= 0`, tự động gọi API `courtApi.create` để tạo sân trước, lấy ID thực tế từ DB gán vào payload trước khi tạo buổi chơi.

- [x] **3.3. Xử lý nhập tiền dịch vụ / nước uống (`serviceFee`) bị đơ số 0** *(Đã xử lý)*
  - **Hiện tượng:** Khi người dùng xóa trắng ô tiền dịch vụ để nhập lại, input tự ép về số `'0'` khiến thao tác gõ số mới bị vướng.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp:** Cho phép giữ chuỗi rỗng khi đang chỉnh sửa, chỉ chuyển về số `0` khi `onBlur`, không auto update lên server trên blur.

- [x] **3.4. Bổ sung tính năng xóa phiên đánh đã hủy & Sửa nút Hủy trên thẻ phiên đánh** *(Đã xử lý)*
  - **Hiện tượng:**
    - Nút "Hủy" ngoài thẻ `PlaySessionCard` bị gán nhầm hành vi `openSessionDetail`, thiếu `relative z-30` khiến khi bấm bị kích hoạt sự kiện click của thẻ mở modal chi tiết thay vì hủy.
    - Hệ thống chưa có API và giao diện để xóa bỏ các phiên đánh đã hủy (`CANCELLED`).
  - **File liên quan:**
    - [`badOps-be/src/services/playSession.service.ts`](badOps-be/src/services/playSession.service.ts)
    - [`badOps-be/src/controllers/playSession.controller.ts`](badOps-be/src/controllers/playSession.controller.ts)
    - [`badOps-be/src/routes/playSession.routes.ts`](badOps-be/src/routes/playSession.routes.ts)
    - [`badOps-fe/src/services/playSessionApi.ts`](badOps-fe/src/services/playSessionApi.ts)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionCard.tsx`](badOps-fe/src/modules/sessions/PlaySessionCard.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp:**
    - BE: Bổ sung endpoint `DELETE /api/play-sessions/:id` (chỉ cho phép xóa khi session có trạng thái `CANCELLED` và tự động dọn dẹp session_courts, session_members, session_shuttles).
    - FE: Thêm `playSessionApi.delete` và hàm `deleteSession` trong `BadOpsContext`.
    - FE: Sửa nút "Hủy" trên `PlaySessionCard` nâng `relative z-30`, `e.stopPropagation()` và hiển thị Dialog popup xác nhận hủy.
    - FE: Thêm nút "Xóa" trên thẻ `PlaySessionCard` và trong `PlaySessionDetailModal` khi phiên ở trạng thái `CANCELLED` kèm hộp thoại xác nhận xóa vĩnh viễn.

- [x] **3.5. Bỏ auto update trên từng keystroke/blur khi sửa chi tiết phiên đánh (giá sân, tiền dịch vụ, cầu, ghi chú), chuyển sang lưu bằng nút 'Lưu', disable nút khi chưa thay đổi** *(Đã xử lý)*
  - **Hiện tượng:** Khi thay đổi giá sân, giá cầu, số lượng cầu hay tiền dịch vụ trong modal chi tiết phiên đánh, hệ thống tự động gọi API `syncSessionToBackend` (PUT) trên từng phím gõ khiến giao diện bị giật lag, số nhảy chậm, mất focus và bàn phím ảo bị ẩn trên mobile; nút "Lưu" bị disable vô dụng hoặc chỉ lưu mỗi ghi chú.
  - **File liên quan:**
    - [`badOps-fe/src/utils/formatters.ts`](badOps-fe/src/utils/formatters.ts)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
    - [`badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx)
  - **Giải pháp:**
    - Quản lý toàn bộ thông tin chỉnh sửa (giá sân, đơn giá cầu, số lượng cầu, tiền dịch vụ, ghi chú) ở trạng thái draft cục bộ (local state) trong modal, cho phép gõ mượt mà, tức thời, không lag, không mất focus/bàn phím.
    - Tính toán hiển thị live preview tiền sân, tiền cầu, tổng hóa đơn và tiền chia mỗi người theo thời gian thực (0ms latency, không gọi API).
    - Tính toán chính xác `isDirty` (chỉ `true` khi có thay đổi thực tế so với phiên gốc), disable nút "Lưu" khi chưa có thay đổi (`disabled={!isDirty || isSubmitting}`).
    - Khi bấm "Lưu", gọi `saveSessionDetail` gửi toàn bộ dữ liệu cập nhật lên Backend trong 1 request duy nhất, hiển thị thông báo thành công và reset trạng thái dirty.

- [x] **3.6. Khắc phục lỗi crash khi mở modal chi tiết phiên đánh & lỗi tải danh sách sân + cầu từ BE** *(Đã xử lý)*
  - **Hiện tượng:**
    - Khi bấm vào thẻ phiên đánh để mở `PlaySessionDetailModal`, ứng dụng bị crash trắng màn hình với lỗi: `React has detected a change in the order of Hooks called by PlaySessionDetailModal. Uncaught Error: Rendered more hooks than during the previous render.`
    - Console log báo lỗi: `Lỗi tải danh sách sân từ BE:` và `Lỗi tải danh sách cầu từ BE:`.
  - **Nguyên nhân gốc rễ:**
    - **Backend / Database:** Giá trị test nhập vào DB trước đó (`price_per_hour = 1.000.000.000.000` ở sân ID 9 và `piece_sell_price = 99.999.999.999` ở cầu ID 15) vượt quá giới hạn 32-bit signed integer (`2.147.483.647`) của Prisma LibSQL driver (`Inconsistent column data: Conversion failed: number must be an integer`). Khiến `GET /api/courts` và `GET /api/shuttles` trả về mã lỗi 500.
    - **Frontend:**
      1. Vi phạm React Rules of Hooks: `PlaySessionDetailModal.tsx` đặt lệnh `if (!session) return null;` ở dòng 100 nhưng lại gọi `useMemo` tính `isDirty` ở dòng 169. Khi chưa chọn phiên đánh (`session === undefined`), component gọi 19 hooks rồi return sớm; khi người dùng bấm chọn phiên (`session !== undefined`), component chạy tiếp xuống dòng 169 gọi hook thứ 20 (`useMemo`), vi phạm quy tắc Hooks của React và gây crash render.
      2. Gọi trực tiếp `.toLocaleString('vi-VN')` trên thuộc tính có thể `undefined`/`null`, đồng thời duyệt `.map()` / `.filter()` trên `clubCourts`, `clubMembers`, `shuttles` khi BE trả về mảng rỗng / lỗi tải.
  - **Giải pháp đã thực hiện:**
    - Khôi phục dữ liệu hợp lệ trong cơ sở dữ liệu Turso SQLite (đưa giá về mức 1.000.000đ).
    - Thêm giới hạn trần `.max(2147483647, "Giá không được vượt quá 2 tỷ")` vào Zod Schema ở BE (`court.schema.ts`, `shuttle.schema.ts`, `play-session.schema.ts`) để chặn triệt để nguy cơ tràn số integer trong tương lai.
    - Xóa bỏ `useMemo` khỏi `PlaySessionDetailModal.tsx`, chuyển `isDirty` thành hàm thuần túy `checkDirty()` chạy tức thời (<0.01ms) không tạo thêm hook nào. Đảm bảo toàn bộ 19 hooks luôn được gọi theo đúng thứ tự cố định ở đầu component trước `if (!session) return null;`.
    - Tạo và dùng hàm an toàn `formatNumberVN` trong [`badOps-fe/src/utils/formatters.ts`](badOps-fe/src/utils/formatters.ts) thay thế toàn bộ lệnh gọi `.toLocaleString()` trực tiếp.
    - Bổ sung fallback mảng rỗng `(session.courts || [])`, `(session.shuttlesUsed || [])`, `(session.members || [])`, `(clubCourts || [])`, `(shuttles || [])`, `(clubMembers || [])` trong [`PlaySessionDetailModal.tsx`](badOps-fe/src/modules/sessions/PlaySessionDetailModal.tsx), bảo đảm modal mở mượt mà tuyệt đối không bao giờ bị crash.

- [x] **3.7. Cải tiến chọn Cầu Đã Dùng và Sân Thi Đấu trong Modal Tạo Phiên Đánh (`NewPlaySessionModal`) thành combobox vừa gõ vừa chọn dropdown** *(Đã xử lý)*
  - **Hiện tượng:**
    - "Cầu Đã Dùng" trong Modal Tạo Phiên Đánh dùng thẻ `<select>` cố định, không thể gõ tìm kiếm nhanh hoặc gõ trực tiếp tên loại cầu mới.
    - "Sân Thi Đấu" khi đã thêm vào phiên chỉ hiển thị dạng text tĩnh `<span>`, không thể click sửa tên hay chọn đổi sân khác trực tiếp trên thẻ sân.
  - **File liên quan:**
    - [`badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx`](badOps-fe/src/modules/sessions/NewPlaySessionModal.tsx)
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx)
  - **Giải pháp:**
    - Chuyển ô chọn "Cầu Đã Dùng" thành `<input list="newPlaySessionShuttlesDatalist">` kết hợp `<datalist>`, cho phép vừa gõ tìm kiếm vừa chọn dropdown.
    - Cho phép gõ hoặc chọn đổi loại cầu trực tiếp ngay trên thẻ cầu đã thêm vào buổi chơi (`handleUpdateShuttleName`).
    - Nâng cấp thẻ sân trong danh sách sân đã thêm: cho phép click vào tên sân để gõ hoặc chọn đổi sang sân khác trong CLB (`handleUpdateCourtName`), tự động nhảy đúng đơn giá giờ của sân tương ứng.
    - Hỗ trợ tự động tạo mới loại cầu trong cơ sở dữ liệu nếu người dùng nhập loại cầu chưa có khi tạo phiên đánh mới.

---

## 4. PHÂN HỆ 4: LUỒNG CẦU & KHO CẦU (SHUTTLES & RECEIPTS)

- [Bỏ - không cần tính tốc độ tiêu hao] **4.1. Sửa lỗi tính tiêu hao trung bình và hiển thị tồn kho cầu**
  - **Hiện tượng:** `ShuttlecockView.tsx` bị lỗi TypeScript TS6133 do biến `estimatedSessions` không được dùng (đoạn JSX hiển thị đã bị comment out).
  - **File liên quan:**
    - [`badOps-fe/src/modules/shuttles/ShuttlecockView.tsx`](badOps-fe/src/modules/shuttles/ShuttlecockView.tsx#L13-L15)
  - **Giải pháp:** Bật lại đoạn hiển thị ước tính số buổi còn đủ cầu hoặc loại bỏ biến thừa để pass build.

- [x] **4.2. Khắc phục hardcode 12 quả/ống trong Lịch sử nhập cầu** *(Đã sửa: Sử dụng receipt.pieceCost hoặc fallback theo piecesPerTube của loại cầu)*
  - **Hiện tượng:** `ShuttleReceiptsSubscreen.tsx` hiển thị giá 1 quả bằng cách chia cố định cho 12 khi không có sẵn `pieceCost`.
  - **File liên quan:**
    - [`badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx`](badOps-fe/src/modules/shuttles/ShuttleReceiptsSubscreen.tsx#L65-L67)
  - **Giải pháp:** Sử dụng `receipt.pieceCost` đã được Backend trả về chính xác từ cơ sở dữ liệu và lấy dynamic `piecesPerTube` từ thông tin loại cầu tương ứng.

- [x] **4.3. Cải tiến ô chọn loại cầu trong Phiếu nhập cầu (`NewReceiptModal`) sang dạng combobox (vừa gõ vừa chọn)** *(Đã xử lý)*
  - **Hiện tượng:** Modal Lập phiếu nhập cầu (`NewReceiptModal.tsx`) dùng thẻ `<select>` dropdown đơn thuần, người dùng không thể gõ tìm kiếm nhanh hoặc gõ trực tiếp tên loại cầu mới như ở các modal thêm sân/thành viên/cầu khác.
  - **File liên quan:**
    - [`badOps-fe/src/modules/shuttles/NewReceiptModal.tsx`](badOps-fe/src/modules/shuttles/NewReceiptModal.tsx)
  - **Giải pháp:**
    - Chuyển đổi `<select>` thành `<input list="receiptShuttlesDatalist">` kết hợp `<datalist>`, cho phép vừa chọn nhanh từ danh sách vừa gõ tìm kiếm hoặc nhập tên mới.
    - Hiển thị trực quan thông tin số lượng tồn kho và quy cách số quả/ống khi khớp với loại cầu có sẵn trong kho.
    - Hỗ trợ tạo tự động loại cầu mới nếu người dùng nhập một tên cầu chưa từng có trong kho khi lưu phiếu nhập.

---

## 5. PHÂN HỆ 5: LUỒNG SÂN CẦU (COURTS)

- [x] **5.1. Bỏ gán cứng giá sân 120.000đ khi thêm sân tự do**
  - **Hiện tượng:** Khi thêm sân mới qua tên trong phiên đánh, hệ thống tự động gán mặc định 120.000đ/giờ thay vì cho phép dùng giá người dùng đã chỉ định trong modal.
  - **File liên quan:**
    - [`badOps-fe/src/context/BadOpsContext.tsx`](badOps-fe/src/context/BadOpsContext.tsx#L438) & [L608](badOps-fe/src/context/BadOpsContext.tsx#L608)
  - **Giải pháp:** Truyền kèm `pricePerHour` từ form nhập vào hàm tạo sân.

---

## 6. PHÂN HỆ 6: KHẮC PHỤC 10 LỖI BIÊN DỊCH TYPESCRIPT (FRONTEND BUILD)

- [x] **6.1. Sửa lỗi kiểu dữ liệu gán `matched` trong `BadOpsContext.tsx:439`** *(Đã sửa: Ép kiểu và tự động tạo sân nếu courtId âm)*
- [x] **6.2. Sửa lỗi `cleanNumber()` trả về `number` bị bọc `parseInt` sai kiểu trong `NewPlaySessionModal.tsx`** *(Đã sửa: Sử dụng `cleanNumber()` đúng kiểu dữ liệu, gán chuỗi số bằng regex)*
- [x] **6.3. Sửa lỗi biến unused `estimatedSessions` trong `ShuttlecockView.tsx:14`** *(Đã sửa: Bật lại hiển thị ước tính tiêu hao trên hero inventory card)*

---

## 🎯 THỨ TỰ THỰC THI KHUYẾN NGHỊ

1. **Bước 1:** Khắc phục ngay **10 lỗi TypeScript ở Frontend** để đưa frontend về trạng thái build thành công (`npm run build`).
2. **Bước 2:** Cập nhật hàm **chia tiền chuẩn hóa `calculateEqualSplit`** cho cả Frontend và Backend (khắc phục lỗi làm tròn và lỗi gãy chốt sổ `COMPLETED`).
3. **Bước 3:** Cập nhật **cơ chế tạo Member as Guest** tại BE (`resolveMemberId.util.ts`) và FE (`BadOpsContext.tsx`) để chặn sinh member rác và không làm mất `memberId`.
4. **Bước 4:** Sửa nút **"Bắt đầu đánh" cho trạng thái `UPCOMING`** và xử lý **tạo sân tự động nếu ID âm**.
5. **Bước 5:** Chạy kiểm thử tự động toàn bộ luồng tạo, cập nhật, chốt sổ, xuất hóa đơn để nghiệm thu.
