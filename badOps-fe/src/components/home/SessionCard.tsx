import React, { useState } from "react";
import {
  Clock,
  CheckCircle2,
  Lock,
  Ban,
  Receipt,
  CircleDot,
  AlertTriangle,
} from "lucide-react";
import { PlaySession, STATUS_CONFIG } from "@/types/playSession";
import { cn, formatCurrency, formatSessionTime } from "@/lib/utils";

interface SessionCardProps {
  session: PlaySession;
  onCancel: (id: number) => void;
  onOpenPaymentDrawer: (session: PlaySession) => void;
  isUpdating?: boolean;
}

export const SessionCard: React.FC<SessionCardProps> = ({
  session,
  onCancel,
  onOpenPaymentDrawer,
  isUpdating = false,
}) => {
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const statusConfig = STATUS_CONFIG[session.status];
  const { formattedDisplay } = formatSessionTime(session.startTime, session.endTime);

  const courtDisplayName = session.court?.courtName || "Sân cầu lông";

  const handleConfirmCancel = () => {
    onCancel(session.id);
    setShowCancelConfirm(false);
  };

  return (
    <article className="relative overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200/90 transition-all hover:shadow-md">
      {/* Header: Court Name, Status Badge, Time */}
      <div className="border-b border-slate-100 bg-slate-50/60 p-3.5 sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-slate-900 truncate">
              {courtDisplayName}
            </h3>
            <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Clock className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span className="font-medium text-slate-600">{formattedDisplay}</span>
            </div>
          </div>

          {/* Status Badge strictly mapped to required colors */}
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold border shrink-0",
              statusConfig.badgeClass
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                session.status === "IN_PROGRESS" ? "bg-emerald-600" : "bg-current"
              )}
            />
            {statusConfig.label}
          </div>
        </div>
      </div>

      {/* Body: Shuttles Used & Members */}
      <div className="p-3.5 sm:p-4 space-y-3.5">
        {/* Shuttles Used (Strict: Shuttle name + quantity, NO ID) */}
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            Cầu đã dùng
          </div>
          {session.shuttlesUsed && session.shuttlesUsed.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {session.shuttlesUsed.map((item, idx) => {
                const shuttleName = item.shuttle?.shuttleName || "Cầu thi đấu";
                return (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
                  >
                    <CircleDot className="h-3 w-3 text-slate-400" />
                    <span>
                      {shuttleName} &times; {item.quantity} quả
                    </span>
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="text-xs italic text-slate-400">
              Chưa sử dụng cầu từ kho
            </span>
          )}
        </div>

        {/* Members Badge List (Strict: Full name + check icon if isPaid, NO ID) */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
            <span>Người tham gia ({session.members?.length || 0})</span>
            {session.members && session.members.length > 0 && (
              <span className="text-[10px] text-slate-400">
                {session.members.filter((m) => m.isPaid).length}/{session.members.length} đã trả
              </span>
            )}
          </div>

          {session.members && session.members.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {session.members.map((memberItem, idx) => {
                const playerName = memberItem.member?.fullName || "Thành viên";
                return (
                  <span
                    key={idx}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium border transition-colors",
                      memberItem.isPaid
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    )}
                    title={
                      memberItem.isPaid
                        ? `${playerName}: Đã thanh toán (${formatCurrency(memberItem.amount)})`
                        : `${playerName}: Chưa thanh toán (${formatCurrency(memberItem.amount)})`
                    }
                  >
                    <span>{playerName}</span>
                    {memberItem.isPaid && (
                      <CheckCircle2
                        className="h-3.5 w-3.5 text-emerald-600 shrink-0"
                        aria-label="Đã thanh toán"
                      />
                    )}
                  </span>
                );
              })}
            </div>
          ) : (
            <span className="text-xs italic text-slate-400">
              Chưa có thành viên nào
            </span>
          )}
        </div>

        {session.note && (
          <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2 border border-slate-100 italic">
            &ldquo;{session.note}&rdquo;
          </p>
        )}
      </div>

      {/* Footer: Grand Total & Action Buttons according to Status */}
      <div className="border-t border-slate-100 bg-slate-50/40 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Total Fee in VND format */}
        <div>
          <span className="text-[11px] font-medium text-slate-500 block">
            Tổng chi phí buổi chơi
          </span>
          <span className="text-base font-bold text-slate-900">
            {formatCurrency(session.grandTotal)}
          </span>
        </div>

        {/* Action button strictly matching session status */}
        <div className="flex items-center gap-2">
          {session.status === "WAITING_PAYMENT" && (
            <button
              type="button"
              onClick={() => onOpenPaymentDrawer(session)}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-purple-700 active:scale-95 transition-all"
            >
              <Receipt className="h-3.5 w-3.5" />
              <span>Thu tiền &amp; Chốt sổ</span>
            </button>
          )}

          {(session.status === "UPCOMING" || session.status === "READY") && (
            <>
              {showCancelConfirm ? (
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-rose-600 font-medium">Hủy lịch?</span>
                  <button
                    type="button"
                    onClick={handleConfirmCancel}
                    disabled={isUpdating}
                    className="rounded-lg bg-rose-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-rose-700 transition-colors"
                  >
                    Đồng ý
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCancelConfirm(false)}
                    className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                  >
                    Bỏ
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setShowCancelConfirm(true)}
                  disabled={isUpdating}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 hover:border-rose-300 active:scale-95 transition-all"
                >
                  <Ban className="h-3.5 w-3.5" />
                  <span>Hủy lịch</span>
                </button>
              )}
            </>
          )}

          {session.status === "COMPLETED" && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200">
              <Lock className="h-3.5 w-3.5 text-slate-500" />
              <span>Đã thanh toán &amp; Chốt kho</span>
            </div>
          )}

          {session.status === "IN_PROGRESS" && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700 border border-emerald-200">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Đang thi đấu trên sân</span>
            </div>
          )}

          {session.status === "CANCELLED" && (
            <div className="inline-flex items-center gap-1.5 rounded-xl bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 border border-rose-200">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-500" />
              <span>Lịch đã được hủy</span>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};

export default SessionCard;
