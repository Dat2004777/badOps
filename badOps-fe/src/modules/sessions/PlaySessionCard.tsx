import React, { useState } from 'react';
import { Clock, Quote, ChevronRight, AlertTriangle } from 'lucide-react';
import { PlaySession } from '@/types';
import { useBadOps } from '@/context/BadOpsContext';
import { Dialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  formatDateDisplay,
  formatDateOnly,
  formatTimeRange,
  formatVND,
  getStatusMeta,
} from '@/utils/formatters';

interface PlaySessionCardProps {
  session: PlaySession;
}

export const PlaySessionCard: React.FC<PlaySessionCardProps> = ({ session }) => {
  const { openSessionDetail, getSessionCourtsDisplay, cancelSession, deleteSession } = useBadOps();
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const courtsDisplay = getSessionCourtsDisplay(session);
  const courtsCount = session.courts?.length || 0;
  const dateStr = formatDateDisplay(session.startTime);
  const exactDateStr = formatDateOnly(session.startTime);
  const timeRange = formatTimeRange(session.startTime, session.endTime);
  const statusMeta = getStatusMeta(session.status);

  const totalMembers = session.members.length;
  const paidCount = session.members.filter((m) => m.isPaid).length;

  const isToday = dateStr === 'Hôm nay';
  const dateBadgeClass = isToday
    ? 'bg-amber-100 text-amber-900 border-amber-200'
    : 'bg-slate-100 text-slate-700 border-slate-200';

  const canCancel = session.status === 'UPCOMING' || session.status === 'READY';

  return (
    <>
      <div
        onClick={() => openSessionDetail(session.id)}
        className="cursor-pointer bg-white rounded-2xl p-4 border border-slate-200 shadow-sm hover:border-brand-400 hover:shadow-md transition space-y-3 active:scale-[0.99] relative"
      >
        <div className="flex justify-between items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              {isToday && (
                <span className={`${dateBadgeClass} font-bold text-[11px] px-2 py-0.5 rounded-md border`}>
                  Hôm nay
                </span>
              )}
              <span className="font-extrabold text-slate-900 text-sm truncate max-w-[200px]" title={courtsDisplay}>
                {exactDateStr}
              </span>
              {courtsCount > 1 && (
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                  {courtsCount} sân
                </span>
              )}
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-brand-600" />
                {timeRange}
              </span>
              {session.note && (
                <span className="text-slate-400 truncate max-w-[180px] flex items-center gap-1">
                  <Quote className="w-2.5 h-2.5 text-slate-400" />
                  {session.note}
                </span>
              )}
            </div>
          </div>

          <span
            className={`${statusMeta.bg} ${statusMeta.text} ${statusMeta.border} border font-bold text-xs px-2.5 py-1 rounded-full shrink-0 flex items-center gap-1.5`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotColor}`} />
            {statusMeta.label}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-1.5 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-xs">
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-medium">Tiền sân:</span>
            <span className="font-bold text-slate-700">{formatVND(session.totalCourtFee)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-medium">Tiền cầu:</span>
            <span
              className={`font-bold ${
                session.totalShuttlecockFee > 0 ? 'text-emerald-700' : 'text-slate-400'
              }`}
            >
              {session.totalShuttlecockFee > 0 ? formatVND(session.totalShuttlecockFee) : '-'}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] text-slate-400 font-medium">Dịch vụ:</span>
            <span
              className={`font-bold ${
                session.totalServiceFee > 0 ? 'text-teal-700' : 'text-slate-400'
              }`}
            >
              {session.totalServiceFee > 0 ? formatVND(session.totalServiceFee) : '-'}
            </span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-slate-400 font-medium">Tổng tiền:</span>
            <span className="font-black text-brand-700">{formatVND(session.grandTotal)}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-xs">
          <div className="flex items-center gap-1.5 text-slate-600 font-semibold">
            <span
              className={`px-2.5 py-1 rounded-md ${
                paidCount === totalMembers && totalMembers > 0
                  ? 'bg-emerald-100/90 text-emerald-800 border border-emerald-200/80'
                  : 'bg-amber-100/90 text-amber-800 border border-amber-200/80'
              } text-[11px] font-bold transition-colors`}
            >
              <span className={paidCount > 0 ? 'text-brand-600' : ''}>{paidCount}</span>/
              {totalMembers} đã trả
            </span>
          </div>

          <div className="flex items-center gap-2">
            {canCancel && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowCancelConfirm(true);
                }}
                className="relative z-30 text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 transition active:scale-95 shadow-sm"
              >
                Hủy
              </button>
            )}

            {session.status === 'CANCELLED' && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowDeleteConfirm(true);
                }}
                className="relative z-30 text-[11px] font-bold text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 rounded-lg border border-rose-200 transition active:scale-95 shadow-sm"
              >
                Xóa
              </button>
            )}

            <span className="text-[11px] text-brand-600 font-bold flex items-center gap-0.5">
              Chi tiết <ChevronRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Cancel Confirmation Dialog */}
      {showCancelConfirm && (
        <div onClick={(e) => e.stopPropagation()}>
          <Dialog
            isOpen={true}
            onClose={() => !isProcessing && setShowCancelConfirm(false)}
            maxWidth="sm:max-w-[340px]"
            className="p-3 bg-white"
          >
            <div className="space-y-3 bg-rose-50/90 border border-rose-200 rounded-2xl p-3.5">
              <div className="flex items-start gap-2.5 text-rose-700">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-rose-900 leading-snug">
                    Xác nhận hủy phiên đánh?
                  </p>
                  <p className="text-[11px] text-rose-700/90 mt-1 leading-snug">
                    Bạn có chắc muốn hủy phiên tại <span className="font-semibold">{courtsDisplay}</span> ({timeRange})? Phiên sẽ chuyển sang trạng thái Đã hủy.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCancelConfirm(false);
                  }}
                  disabled={isProcessing}
                  className="py-1.5 text-xs font-semibold"
                >
                  Không hủy
                </Button>
                <Button
                  variant="destructiveSolid"
                  size="sm"
                  onClick={async (e) => {
                    e.stopPropagation();
                    setIsProcessing(true);
                    try {
                      await cancelSession(session.id);
                      setShowCancelConfirm(false);
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  disabled={isProcessing}
                  className="py-1.5 text-xs font-bold"
                >
                  {isProcessing ? 'Đang hủy...' : 'Xác nhận hủy'}
                </Button>
              </div>
            </div>
          </Dialog>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {showDeleteConfirm && (
        <div onClick={(e) => e.stopPropagation()}>
          <Dialog
            isOpen={true}
            onClose={() => !isProcessing && setShowDeleteConfirm(false)}
            maxWidth="sm:max-w-[340px]"
            className="p-3 bg-white"
          >
            <div className="space-y-3 bg-rose-50/90 border border-rose-200 rounded-2xl p-3.5">
              <div className="flex items-start gap-2.5 text-rose-700">
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-rose-900 leading-snug">
                    Xác nhận xóa phiên đánh?
                  </p>
                  <p className="text-[11px] text-rose-700/90 mt-1 leading-snug">
                    Bạn có chắc muốn xóa vĩnh viễn phiên tại <span className="font-semibold">{courtsDisplay}</span> ({timeRange})? Thao tác này không thể hoàn tác.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowDeleteConfirm(false);
                  }}
                  disabled={isProcessing}
                  className="py-1.5 text-xs font-semibold"
                >
                  Không xóa
                </Button>
                <Button
                  variant="destructiveSolid"
                  size="sm"
                  onClick={async (e) => {
                    e.stopPropagation();
                    setIsProcessing(true);
                    try {
                      await deleteSession(session.id);
                      setShowDeleteConfirm(false);
                    } finally {
                      setIsProcessing(false);
                    }
                  }}
                  disabled={isProcessing}
                  className="py-1.5 text-xs font-bold"
                >
                  {isProcessing ? 'Đang xóa...' : 'Xác nhận xóa'}
                </Button>
              </div>
            </div>
          </Dialog>
        </div>
      )}
    </>
  );
};
