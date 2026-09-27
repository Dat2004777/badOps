import { Court, Member, PlaySession, Shuttle, ShuttleReceipt } from '@/types';

export const INITIAL_COURTS: Court[] = [
  { id: 1, courtName: "Sân Tiêu Chuẩn 1", pricePerHour: 110000, status: "IN_USE" },
  { id: 2, courtName: "Sân Tiêu Chuẩn 2", pricePerHour: 110000, status: "IN_USE" },
  { id: 3, courtName: "Sân VIP Thi Đấu 3", pricePerHour: 140000, status: "IN_USE" },
  { id: 4, courtName: "Sân Khán Đài 4", pricePerHour: 150000, status: "IN_USE" },
];

export const INITIAL_MEMBERS: Member[] = [
  { id: 1, fullName: "Trần Anh Tuấn" },
  { id: 2, fullName: "Nguyễn Văn Minh" },
  { id: 3, fullName: "Lê Hoàng Lan" },
  { id: 4, fullName: "Phạm Quốc Bảo" },
  { id: 5, fullName: "Hoàng Thị Trâm" },
  { id: 6, fullName: "Đặng Duy Khoa" },
  { id: 7, fullName: "Ngô Hải Long" },
];

export const INITIAL_SHUTTLES: Shuttle[] = [
  { id: 1, shuttleName: "Yonex Aerosensa 50", remainingQuantity: 6, piecesPerTube: 12, pieceCostPrice: 24000, pieceSellPrice: 28000 },
  { id: 2, shuttleName: "Vina Star Đỏ", remainingQuantity: 8, piecesPerTube: 12, pieceCostPrice: 20000, pieceSellPrice: 23000 },
  { id: 3, shuttleName: "Ba Sao PRO", remainingQuantity: 4, piecesPerTube: 12, pieceCostPrice: 18000, pieceSellPrice: 21000 },
  { id: 4, shuttleName: "Hải Yến Bạc", remainingQuantity: 0, piecesPerTube: 12, pieceCostPrice: 0, pieceSellPrice: 22000 },
];

export const INITIAL_RECEIPTS: ShuttleReceipt[] = [
  { id: 1, shuttleId: 1, shuttleName: "Yonex Aerosensa 50", tubeQuantity: 4, tubePrice: 288000, pieceCost: 24000, totalAmount: 1152000, importDate: "25/09/2026" },
  { id: 2, shuttleId: 2, shuttleName: "Vina Star Đỏ", tubeQuantity: 6, tubePrice: 240000, pieceCost: 20000, totalAmount: 1440000, importDate: "20/09/2026" },
  { id: 3, shuttleId: 3, shuttleName: "Ba Sao PRO", tubeQuantity: 4, tubePrice: 216000, pieceCost: 18000, totalAmount: 864000, importDate: "12/09/2026" },
];

export const INITIAL_SESSIONS: PlaySession[] = [
  {
    id: 1,
    startTime: "2026-09-27T18:00:00",
    endTime: "2026-09-27T20:00:00",
    totalCourtFee: 280000,
    totalShuttlecockFee: 112000,
    totalServiceFee: 28000,
    grandTotal: 420000,
    note: "Giao lưu Nội bộ CLB",
    status: "WAITING_PAYMENT",
    courts: [
      { id: 1, courtId: 3, courtName: "Sân VIP Thi Đấu 3", pricePerHour: 140000, totalCourtFee: 280000 },
    ],
    shuttlesUsed: [
      { id: 1, shuttleId: 1, shuttleName: "Yonex Aerosensa 50", quantity: 4, pricePerPiece: 28000, totalPrice: 112000 }
    ],
    members: [
      { id: 1, memberId: 1, fullName: "Trần Anh Tuấn", amount: 105000, note: "Đầy đủ 2h", isPaid: true },
      { id: 2, memberId: 2, fullName: "Nguyễn Văn Minh", amount: 105000, note: "", isPaid: true },
      { id: 3, memberId: 3, fullName: "Lê Hoàng Lan", amount: 105000, note: "Đi muộn 15p", isPaid: false },
      { id: 4, memberId: 4, fullName: "Phạm Quốc Bảo", amount: 105000, note: "", isPaid: false }
    ]
  },
  {
    id: 2,
    startTime: "2026-09-24T19:00:00",
    endTime: "2026-09-24T21:00:00",
    totalCourtFee: 220000,
    totalShuttlecockFee: 115000,
    totalServiceFee: 0,
    grandTotal: 335000,
    note: "Giao lưu Trận Đôi Nam Nữ",
    status: "COMPLETED",
    courts: [
      { id: 2, courtId: 1, courtName: "Sân Tiêu Chuẩn 1", pricePerHour: 110000, totalCourtFee: 220000 },
    ],
    shuttlesUsed: [
      { id: 2, shuttleId: 2, shuttleName: "Vina Star Đỏ", quantity: 5, pricePerPiece: 23000, totalPrice: 115000 }
    ],
    members: [
      { id: 5, memberId: 5, fullName: "Hoàng Thị Trâm", amount: 112000, note: "", isPaid: true },
      { id: 6, memberId: 6, fullName: "Đặng Duy Khoa", amount: 112000, note: "", isPaid: true },
      { id: 7, memberId: 7, fullName: "Ngô Hải Long", amount: 111000, note: "", isPaid: true }
    ]
  },
  {
    id: 3,
    startTime: "2026-09-29T06:00:00",
    endTime: "2026-09-29T08:00:00",
    totalCourtFee: 220000,
    totalShuttlecockFee: 0,
    totalServiceFee: 0,
    grandTotal: 220000,
    note: "Luyện tập Kỹ thuật Đôi sáng sớm",
    status: "UPCOMING",
    courts: [
      { id: 3, courtId: 2, courtName: "Sân Tiêu Chuẩn 2", pricePerHour: 110000, totalCourtFee: 220000 },
    ],
    shuttlesUsed: [],
    members: [
      { id: 8, memberId: 1, fullName: "Trần Anh Tuấn", amount: 110000, note: "Đã xác nhận", isPaid: false },
      { id: 9, memberId: 3, fullName: "Lê Hoàng Lan", amount: 110000, note: "Đã xác nhận", isPaid: false }
    ]
  }
];
