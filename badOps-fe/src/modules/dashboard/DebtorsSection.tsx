import React, { useState } from 'react';
import { QrCode, AlertCircle, CheckCircle2, ExternalLink } from 'lucide-react';
import { DebtorParticipant } from '@/types';
import { formatVND, formatDateOnly } from '@/utils/formatters';
import { Dialog, DialogHeader, DialogContent, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useBadOps } from '@/context/BadOpsContext';

interface DebtorsSectionProps {
  debtorsData?: {
    totalDebtAmount: number;
    debtorCount: number;
    debtors: DebtorParticipant[];
  };
}

export const DebtorsSection: React.FC<DebtorsSectionProps> = ({ debtorsData }) => {
  const { openSessionDetail } = useBadOps();
  const [selectedDebtor, setSelectedDebtor] = useState<DebtorParticipant | null>(null);

  const debtors = debtorsData?.debtors || [];
  const totalDebtAmount = debtorsData?.totalDebtAmount || 0;
  const debtorCount = debtorsData?.debtorCount || 0;

  const handleOpenDetailModal = (sessionId: number) => {
    setSelectedDebtor(null);
    openSessionDetail(sessionId);
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
          <AlertCircle className="w-4 h-4 text-rose-500" />
          <span>Theo dõi công nợ thành viên</span>
        </h4>
        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
          {debtorCount} người nợ • {formatVND(totalDebtAmount)}
        </span>
      </div>

      {debtors.length > 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 overflow-hidden shadow-sm">
          {debtors.map((debtor) => (
            <div
              key={debtor.memberId}
              className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition"
            >
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center font-bold text-xs shrink-0 ring-1 ring-rose-200">
                  {debtor.fullName.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 truncate">
                    {debtor.fullName}
                  </h5>
                  <p className="text-[11px] text-slate-400 font-medium">
                    {debtor.unpaidCount} buổi chưa thanh toán
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-black text-rose-600">
                  {formatVND(debtor.totalDebt)}
                </span>
                <button
                  onClick={() => setSelectedDebtor(debtor)}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-[11px] border border-rose-200 flex items-center gap-1 active:scale-95 transition"
                >
                  <QrCode className="w-3.5 h-3.5" />
                  <span>Thu tiền</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 text-center space-y-1">
          <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-1.5">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-xs font-bold text-slate-800">
            Không có công nợ tồn đọng!
          </p>
          <p className="text-[11px] text-slate-400">
            Tất cả người chơi đã hoàn tất đóng tiền các buổi chơi.
          </p>
        </div>
      )}

      {/* Debtor Collection Dialog */}
      {selectedDebtor && (
        <Dialog isOpen={Boolean(selectedDebtor)} onClose={() => setSelectedDebtor(null)}>
          <DialogHeader onClose={() => setSelectedDebtor(null)}>
            <h3 className="text-sm font-black flex items-center gap-2 text-slate-900">
              <QrCode className="w-4 h-4 text-brand-600" />
              <span>Thu Tiền / QR Thanh Toán</span>
            </h3>
          </DialogHeader>

          <DialogContent className="space-y-4">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-center space-y-1">
              <p className="text-xs text-slate-500 font-medium">Thành viên nợ</p>
              <h3 className="text-base font-extrabold text-slate-900">
                {selectedDebtor.fullName}
              </h3>
              <p className="text-lg font-black text-rose-600">
                {formatVND(selectedDebtor.totalDebt)}
              </p>
            </div>

            {/* Quick VietQR Code */}
            <div className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col items-center justify-center space-y-2">
              <p className="text-[11px] font-bold text-slate-700">Mã QR Thanh Toán Nhanh</p>
              <img
                src={`https://img.vietqr.io/image/MB-0987654321-compact2.png?amount=${selectedDebtor.totalDebt}&addInfo=${encodeURIComponent(
                  `badOps ${selectedDebtor.fullName}`
                )}`}
                alt="QR Thanh Toán"
                className="w-44 h-44 object-contain rounded-lg border border-slate-200 p-1"
                onError={(e) => {
                  // Fallback if image fails to load
                  (e.target as HTMLImageElement).style.display = 'none';
                }}
              />
              <p className="text-[10px] text-slate-400 text-center">
                Quét mã ngân hàng để chuyển khoản đúng số tiền nợ
              </p>
            </div>

            {/* List of Sessions with link to open */}
            <div className="space-y-1.5">
              <p className="text-[11px] font-bold text-slate-700">Chi tiết các buổi chưa trả:</p>
              <div className="max-h-36 overflow-y-auto space-y-1.5 pr-1">
                {selectedDebtor.sessions.map((s) => (
                  <div
                    key={s.sessionId}
                    onClick={() => handleOpenDetailModal(s.sessionId)}
                    className="cursor-pointer p-2 rounded-lg bg-slate-50 hover:bg-brand-50 border border-slate-200 flex justify-between items-center text-xs transition"
                  >
                    <div>
                      <span className="font-bold text-slate-800">
                        {formatDateOnly(s.startTime)}
                      </span>
                      <span className="ml-1 text-[10px] text-slate-400">
                        (Session #{s.sessionId})
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-bold text-rose-600">{formatVND(s.amount)}</span>
                      <ExternalLink className="w-3 h-3 text-brand-600" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </DialogContent>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedDebtor(null)}
              className="w-full"
            >
              Đóng
            </Button>
          </DialogFooter>
        </Dialog>
      )}
    </div>
  );
};
