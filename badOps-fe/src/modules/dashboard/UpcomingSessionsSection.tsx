import React from 'react';
import { Calendar, Plus } from 'lucide-react';
import { PlaySession } from '@/types';
import { PlaySessionCard } from '@/modules/sessions/PlaySessionCard';
import { useBadOps } from '@/context/BadOpsContext';

interface UpcomingSessionsSectionProps {
  sessions: PlaySession[];
}

export const UpcomingSessionsSection: React.FC<UpcomingSessionsSectionProps> = ({ sessions }) => {
  const { openNewSessionModal } = useBadOps();
  const activeSessions = sessions.filter((s) => s.status !== 'CANCELLED');

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between mb-1">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>Phiên Đánh Cầu Sắp Tới</span>
        </h4>
        <span className="text-[11px] text-slate-400 font-medium">
          {activeSessions.length} phiên
        </span>
      </div>

      {activeSessions.length > 0 ? (
        <div className="space-y-3">
          {activeSessions.map((session) => (
            <PlaySessionCard key={session.id} session={session} />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-4 border border-dashed border-slate-300 text-center space-y-2">
          <p className="text-xs text-slate-500 font-medium">
            Không có phiên đánh cầu nào trong 3 ngày tới.
          </p>
          <button
            onClick={openNewSessionModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold shadow-sm transition active:scale-95"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Đặt lịch</span>
          </button>
        </div>
      )}
    </div>
  );
};
