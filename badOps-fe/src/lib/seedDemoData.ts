import { courtService } from "@/services/courtService";
import { memberService } from "@/services/memberService";
import { shuttleService } from "@/services/shuttleService";
import { shuttleReceiptService } from "@/services/shuttleReceiptService";
import { playSessionService } from "@/services/playSessionService";

export async function seedDemoData(): Promise<boolean> {
  try {
    // 1. Seed Courts
    const c1 = await courtService.create({ courtName: "Sân 1 - Thảm Yonex VIP", pricePerHour: 120000 });
    const c2 = await courtService.create({ courtName: "Sân 2 - Tiêu chuẩn Đôi", pricePerHour: 100000 });
    await courtService.create({ courtName: "Sân 3 - Sân Đơn Lưới Cao", pricePerHour: 90000 });
    await courtService.create({ courtName: "Sân 4 - Sân Phong Trào", pricePerHour: 80000 });

    // 2. Seed Members
    const m1 = await memberService.create({ fullName: "Nguyễn Văn An" });
    const m2 = await memberService.create({ fullName: "Trần Minh Quân" });
    const m3 = await memberService.create({ fullName: "Lê Hoàng Đức" });
    const m4 = await memberService.create({ fullName: "Phạm Hải Đăng" });
    const m5 = await memberService.create({ fullName: "Võ Quốc Cường" });
    const m6 = await memberService.create({ fullName: "Hoàng Gia Huy" });

    // 3. Seed Shuttles
    const s1 = await shuttleService.create({ shuttleName: "Victor Champion No.1" });
    await shuttleService.update(s1.id, {
      shuttleName: s1.shuttleName,
      pieceSellPrice: 25000,
      status: "IN_USE",
    });

    const s2 = await shuttleService.create({ shuttleName: "YONEX AS-30" });
    await shuttleService.update(s2.id, {
      shuttleName: s2.shuttleName,
      pieceSellPrice: 28000,
      status: "IN_USE",
    });

    // 4. Seed Receipts (Stock replenishment)
    await shuttleReceiptService.create({
      shuttleId: s1.id,
      tubeQuantity: 10,
      totalAmount: 2400000,
      importDate: new Date().toISOString(),
    });

    await shuttleReceiptService.create({
      shuttleId: s2.id,
      tubeQuantity: 5,
      totalAmount: 1500000,
      importDate: new Date().toISOString(),
    });

    // 5. Seed Play Sessions
    const now = new Date();
    const startProgress = new Date(now.getTime() - 30 * 60 * 1000).toISOString();
    const endProgress = new Date(now.getTime() + 90 * 60 * 1000).toISOString();

    await playSessionService.create({
      courtId: c1.id,
      startTime: startProgress,
      endTime: endProgress,
      totalServiceFee: 20000,
      note: "Trận giao hữu đôi nam VIP",
      members: [
        { memberId: m1.id, isPaid: true },
        { memberId: m2.id, isPaid: true },
        { memberId: m3.id, isPaid: false },
        { memberId: m4.id, isPaid: false },
      ],
      shuttlesUsed: [{ shuttleId: s1.id, quantity: 3 }],
    });

    const startUpcoming = new Date(now.getTime() + 180 * 60 * 1000).toISOString();
    const endUpcoming = new Date(now.getTime() + 300 * 60 * 1000).toISOString();

    await playSessionService.create({
      courtId: c2.id,
      startTime: startUpcoming,
      endTime: endUpcoming,
      totalServiceFee: 0,
      note: "Lịch hẹn CLB tối nay",
      members: [
        { memberId: m5.id, isPaid: false },
        { memberId: m6.id, isPaid: false },
      ],
      shuttlesUsed: [{ shuttleId: s2.id, quantity: 2 }],
    });

    return true;
  } catch (error) {
    console.error("Lỗi khi seed dữ liệu mẫu:", error);
    return false;
  }
}
