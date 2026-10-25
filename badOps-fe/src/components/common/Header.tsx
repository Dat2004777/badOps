import React from 'react';
import { Feather, Plus } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { formatCurrentDateHeader } from '@/utils/formatters';

export const Header: React.FC = () => {
  const { activeTab, shuttleSubTab, openHeaderAddAction } = useBadOps();

  const getAddButtonText = () => {
    switch (activeTab) {
      case 'shuttlecock':
        if (shuttleSubTab === 'receipts') return 'Nhập cầu';
        if (shuttleSubTab === 'audit') return 'Kiểm kho';
        return 'Cầu';
      case 'court':
        return 'Sân';
      case 'members':
        return 'Thành viên';
      case 'dashboard':
      case 'booking':
      default:
        return 'Đặt lịch';
    }
  };

  return (
    <header className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-4 py-3.5 shadow-md z-20 shrink-0">
      <div className="flex items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-500 to-emerald-300 flex items-center justify-center text-emerald-950 font-black text-base shadow-inner ring-2 ring-emerald-400/30 transform -rotate-3 shrink-0">
            <Feather className="w-5 h-5 text-emerald-950 stroke-[2.5]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-base tracking-tight leading-tight text-white">BadOps</h1>
              <span className="text-[10px] font-extrabold text-emerald-300 bg-white/15 px-1.5 py-0.5 rounded-md border border-white/15 leading-none shadow-sm">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-emerald-200/90 font-medium capitalize truncate">
              {formatCurrentDateHeader()}
            </p>
          </div>
        </div>

        <button
          onClick={openHeaderAddAction}
          className="shrink-0 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 text-white font-bold text-xs flex items-center gap-1.5 border border-white/20 shadow-sm transition backdrop-blur-sm"
        >
          <Plus className="w-3.5 h-3.5 text-brand-300 stroke-[3]" />
          <span>{getAddButtonText()}</span>
        </button>
      </div>
    </header>
  );
};
