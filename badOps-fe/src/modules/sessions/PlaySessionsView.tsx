import React, { useState } from 'react';
import { CalendarX } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { PlaySessionCard } from './PlaySessionCard';
import { formatTimeRange, getStatusMeta } from '@/utils/formatters';

const PAGE_SIZE = 5;

export const PlaySessionsView: React.FC = () => {
  const { sessions, getSessionCourtsDisplay } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const q = searchTerm.toLowerCase().trim();
  const sortedSessions = [...sessions].sort(
    (a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
  );

  const filteredSessions = sortedSessions.filter((session) => {
    const courtsDisplay = getSessionCourtsDisplay(session).toLowerCase();
    const note = (session.note || '').toLowerCase();
    const time = formatTimeRange(session.startTime, session.endTime);
    const statusMeta = getStatusMeta(session.status);
    return (
      courtsDisplay.includes(q) ||
      note.includes(q) ||
      time.includes(q) ||
      statusMeta.label.toLowerCase().includes(q)
    );
  });

  const totalPages = Math.ceil(filteredSessions.length / PAGE_SIZE) || 1;
  const paginatedSessions = filteredSessions.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="space-y-4">
      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Tìm theo sân, giờ, ghi chú..."
      />

      <div className="flex justify-between items-center mb-1">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Phiên Đánh Cầu
        </h4>
        <span className="text-[11px] text-slate-400 font-medium">
          {filteredSessions.length} phiên
        </span>
      </div>

      {filteredSessions.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
          <CalendarX className="w-8 h-8 text-slate-300 mx-auto mb-2" />
          <p className="text-xs text-slate-500 font-semibold">
            Không tìm thấy phiên đánh phù hợp
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedSessions.map((session) => (
            <PlaySessionCard key={session.id} session={session} />
          ))}

          {/* Pagination: 5 sessions / page */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredSessions.length}
            pageSize={PAGE_SIZE}
            itemName="phiên"
          />
        </div>
      )}
    </section>
  );
};
