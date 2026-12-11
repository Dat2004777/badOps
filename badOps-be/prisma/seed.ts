import prisma from "../src/config/prisma";

async function main() {
  const existingMembers = await prisma.member.count();
  if (existingMembers > 0) {
    console.log("Database đã có dữ liệu, bỏ qua bước seed.");
    return;
  }

  console.log("Đang khởi tạo dữ liệu mẫu cho BadmiOps...");

  // 1. Thành viên
  const memberNames = [
    "Nguyễn Văn An",
    "Trần Minh Tuấn",
    "Lê Hoàng Nam",
    "Phạm Quốc Bảo",
    "Hoàng Đức Anh",
    "Vũ Thị Linh",
    "Đặng Ngọc Mai",
    "Bùi Quang Huy",
  ];

  const members = await Promise.all(
    memberNames.map((fullName) => prisma.member.create({ data: { fullName } }))
  );

  // 2. Sân cầu lông
  const courts = await Promise.all([
    prisma.court.create({
      data: { courtName: "Sân 1 - Cầu Giấy", pricePerHour: 120000, status: "IN_USE" },
    }),
    prisma.court.create({
      data: { courtName: "Sân 2 - Cầu Giấy", pricePerHour: 120000, status: "IN_USE" },
    }),
    prisma.court.create({
      data: { courtName: "Sân 3 - Mỹ Đình", pricePerHour: 140000, status: "IN_USE" },
    }),
    prisma.court.create({
      data: { courtName: "Sân 4 - VIP", pricePerHour: 160000, status: "STOPPED" },
    }),
  ]);

  // 3. Loại cầu
  const [yonex, thanhCong, haiYen] = await Promise.all([
    prisma.shuttle.create({
      data: {
        shuttleName: "Yonex AS-50",
        remainingQuantity: 42,
        piecesPerTube: 12,
        pieceCostPrice: 35000,
        pieceSellPrice: 38000,
        status: "IN_USE",
      },
    }),
    prisma.shuttle.create({
      data: {
        shuttleName: "Thành Công 77",
        remainingQuantity: 28,
        piecesPerTube: 12,
        pieceCostPrice: 20000,
        pieceSellPrice: 25000,
        status: "IN_USE",
      },
    }),
    prisma.shuttle.create({
      data: {
        shuttleName: "Hải Yến S80",
        remainingQuantity: 6, // Tồn thấp để test cảnh báo kho
        piecesPerTube: 12,
        pieceCostPrice: 22000,
        pieceSellPrice: 26000,
        status: "IN_USE",
      },
    }),
  ]);

  const now = new Date();
  const daysAgo = (days: number, hour = 19) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };
  const daysLater = (days: number, hour = 19) => {
    const d = new Date(now);
    d.setDate(d.getDate() + days);
    d.setHours(hour, 0, 0, 0);
    return d;
  };

  // 4. Phiếu nhập cầu
  await Promise.all([
    prisma.shuttleReceipt.create({
      data: {
        shuttleId: yonex.id,
        tubeQuantity: 4,
        tubePrice: 420000,
        pieceCost: 35000,
        totalAmount: 1680000,
        importDate: daysAgo(10, 10),
      },
    }),
    prisma.shuttleReceipt.create({
      data: {
        shuttleId: thanhCong.id,
        tubeQuantity: 3,
        tubePrice: 240000,
        pieceCost: 20000,
        totalAmount: 720000,
        importDate: daysAgo(7, 14),
      },
    }),
    prisma.shuttleReceipt.create({
      data: {
        shuttleId: haiYen.id,
        tubeQuantity: 1,
        tubePrice: 264000,
        pieceCost: 22000,
        totalAmount: 264000,
        importDate: daysAgo(15, 9),
      },
    }),
  ]);

  // 5. Phiếu kiểm kho cầu
  await Promise.all([
    prisma.shuttleAudit.create({
      data: {
        shuttleId: thanhCong.id,
        adjustmentType: "DECREASE",
        quantityChanged: 2,
        previousQuantity: 30,
        newQuantity: 28,
      },
    }),
    prisma.shuttleAudit.create({
      data: {
        shuttleId: yonex.id,
        adjustmentType: "INCREASE",
        quantityChanged: 2,
        previousQuantity: 40,
        newQuantity: 42,
      },
    }),
  ]);

  // 6. Các buổi chơi mẫu
  // Buổi 1: COMPLETED (5 ngày trước, 19:00 - 21:00)
  // 2 sân (120k*2 + 120k*2 = 480k) + 8 quả Thành Công (200k) + nước 40k = 720k
  await prisma.playSession.create({
    data: {
      startTime: daysAgo(5, 19),
      endTime: daysAgo(5, 21),
      totalCourtFee: 480000,
      totalShuttlecockFee: 200000,
      totalServiceFee: 40000,
      grandTotal: 720000,
      note: "Buổi đánh tối thứ 4, đủ kèo 6 người",
      status: "COMPLETED",
      courts: {
        create: [
          { courtId: courts[0].id, pricePerHour: 120000, totalCourtFee: 240000 },
          { courtId: courts[1].id, pricePerHour: 120000, totalCourtFee: 240000 },
        ],
      },
      shuttlesUsed: {
        create: [
          {
            shuttleId: thanhCong.id,
            quantity: 8,
            pricePerPiece: 25000,
            totalPrice: 200000,
          },
        ],
      },
      members: {
        create: [
          { memberId: members[0].id, amount: 130000, isManual: false, isPaid: true },
          { memberId: members[1].id, amount: 130000, isManual: false, isPaid: true },
          { memberId: members[2].id, amount: 130000, isManual: false, isPaid: true },
          { memberId: members[3].id, amount: 130000, isManual: false, isPaid: true },
          { memberId: members[4].id, amount: 130000, isManual: false, isPaid: true },
          {
            memberId: members[5].id,
            amount: 70000,
            isManual: true,
            note: "Đến muộn 1 tiếng",
            isPaid: true,
          },
        ],
      },
    },
  });

  // Buổi 2: WAITING_PAYMENT (2 ngày trước, 19:00 - 21:00) - có thành viên chưa thanh toán
  // 1 sân 3 (140k*2 = 280k) + 6 quả Yonex (228k) + nước 22k = 530k
  await prisma.playSession.create({
    data: {
      startTime: daysAgo(2, 19),
      endTime: daysAgo(2, 21),
      totalCourtFee: 280000,
      totalShuttlecockFee: 228000,
      totalServiceFee: 22000,
      grandTotal: 530000,
      note: "Giao lưu sân Mỹ Đình",
      status: "WAITING_PAYMENT",
      courts: {
        create: [{ courtId: courts[2].id, pricePerHour: 140000, totalCourtFee: 280000 }],
      },
      shuttlesUsed: {
        create: [
          {
            shuttleId: yonex.id,
            quantity: 6,
            pricePerPiece: 38000,
            totalPrice: 228000,
          },
        ],
      },
      members: {
        create: [
          { memberId: members[0].id, amount: 106000, isManual: false, isPaid: true },
          { memberId: members[2].id, amount: 106000, isManual: false, isPaid: true },
          { memberId: members[4].id, amount: 106000, isManual: false, isPaid: true },
          { memberId: members[6].id, amount: 106000, isManual: false, isPaid: false },
          { memberId: members[7].id, amount: 106000, isManual: false, isPaid: false },
        ],
      },
    },
  });

  // Buổi 3: UPCOMING (ngày mai, 19:00 - 21:00)
  await prisma.playSession.create({
    data: {
      startTime: daysLater(1, 19),
      endTime: daysLater(1, 21),
      totalCourtFee: 240000,
      totalShuttlecockFee: 0,
      totalServiceFee: 0,
      grandTotal: 240000,
      note: "Lịch cố định cuối tuần",
      status: "UPCOMING",
      courts: {
        create: [{ courtId: courts[0].id, pricePerHour: 120000, totalCourtFee: 240000 }],
      },
      members: {
        create: [
          { memberId: members[0].id, amount: 0, isManual: false, isPaid: false },
          { memberId: members[1].id, amount: 0, isManual: false, isPaid: false },
          { memberId: members[3].id, amount: 0, isManual: false, isPaid: false },
          { memberId: members[5].id, amount: 0, isManual: false, isPaid: false },
        ],
      },
    },
  });

  // Buổi 4: CANCELLED (8 ngày trước)
  await prisma.playSession.create({
    data: {
      startTime: daysAgo(8, 18),
      endTime: daysAgo(8, 20),
      totalCourtFee: 0,
      totalShuttlecockFee: 0,
      totalServiceFee: 0,
      grandTotal: 0,
      note: "Hủy do mưa lớn",
      status: "CANCELLED",
      courts: {
        create: [{ courtId: courts[1].id, pricePerHour: 120000, totalCourtFee: 0 }],
      },
      members: {
        create: [
          { memberId: members[1].id, amount: 0, isManual: false, isPaid: false },
          { memberId: members[6].id, amount: 0, isManual: false, isPaid: false },
        ],
      },
    },
  });

  console.log("Seed dữ liệu mẫu thành công!");
}

main()
  .catch((err) => {
    console.error("Lỗi khi seed dữ liệu:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
