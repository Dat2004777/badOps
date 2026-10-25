import React from 'react';
import { Layers, ReceiptText, ClipboardCheck } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { ShuttleListSubscreen } from './ShuttleListSubscreen';
import { ShuttleReceiptsSubscreen } from './ShuttleReceiptsSubscreen';
import { ShuttleAuditSubscreen } from './ShuttleAuditSubscreen';
import { cn } from '@/lib/utils';

export const ShuttlecockView: React.FC = () => {
  const { shuttles, shuttleSubTab, setShuttleSubTab } = useBadOps();

  const totalShuttles = shuttles.reduce((sum, s) => sum + (s.remainingQuantity || 0), 0);
  const estimatedTubes = (totalShuttles / 12).toFixed(1).replace('.0', '');
  // const averagePerSession = 4;
  // const estimatedSessions = Math.floor(totalShuttles / averagePerSession);
  const TARGET_STOCK = 48; // Ngưỡng kho tiêu chuẩn 48 quả (4 ống), ngưỡng cảnh báo là 24 quả (50%)
  const percentage = Math.min(100, Math.round((totalShuttles / TARGET_STOCK) * 100));

  return (
    <section className="space-y-4">
      {/* Hero Inventory Card */}
      <div className="bg-gradient-to-r from-teal-800 to-emerald-900 text-white p-4 rounded-2xl shadow-sm">
        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs uppercase tracking-wider text-emerald-300 font-semibold">
              Tồn kho cầu
            </span>
            <h3 className="text-2xl font-black mt-0.5">
              {totalShuttles} Quả{' '}
              <span className="text-xs font-normal text-emerald-200">
                (~{estimatedTubes} ống)
              </span>
            </h3>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/20 h-2 rounded-full mt-3 overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-500",
              totalShuttles <= 24 ? "bg-amber-400" : "bg-emerald-400"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Sub-tabs Switcher */}
      <div className="bg-slate-200/90 p-1 rounded-2xl flex gap-1 text-xs font-bold shadow-inner">
        <button
          onClick={() => setShuttleSubTab('list')}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95",
            shuttleSubTab === 'list'
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          )}
        >
          <Layers className="w-3.5 h-3.5 text-brand-600" />
          <span>Loại cầu</span>
        </button>

        <button
          onClick={() => setShuttleSubTab('receipts')}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95",
            shuttleSubTab === 'receipts'
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          )}
        >
          <ReceiptText className="w-3.5 h-3.5" />
          <span>Lịch sử nhập</span>
        </button>

        <button
          onClick={() => setShuttleSubTab('audit')}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95",
            shuttleSubTab === 'audit'
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold"
          )}
        >
          <ClipboardCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>Kiểm kho</span>
        </button>
      </div>

      {/* Subscreens */}
      {shuttleSubTab === 'list' && <ShuttleListSubscreen />}
      {shuttleSubTab === 'receipts' && <ShuttleReceiptsSubscreen />}
      {shuttleSubTab === 'audit' && <ShuttleAuditSubscreen />}
    </section>
  );
};
