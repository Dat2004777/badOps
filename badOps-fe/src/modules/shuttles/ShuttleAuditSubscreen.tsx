import React, { useState } from 'react';
import {
  Calendar,
  ClipboardCheck,
  Loader2,
} from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { ShuttleAudit } from '@/types';
import { cn } from '@/lib/utils';

const PAGE_SIZE = 5;

function formatDateTime(dateStr: string) {
  try {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const mins = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${mins} - ${day}/${month}/${year}`;
  } catch {
    return dateStr;
  }
}

export const ShuttleAuditSubscreen: React.FC = () => {
  const {
    audits,
    shuttles,
    isLoadingAudits,
  } = useBadOps();

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const getShuttleName = (audit: ShuttleAudit) => {
    if (audit.shuttleName) return audit.shuttleName;
    const found = shuttles.find((s) => s.id === audit.shuttleId);
    return found ? found.shuttleName : `Cầu #${audit.shuttleId}`;
  };

  const filteredAudits = audits.filter((a) => {
    const term = searchTerm.toLowerCase().trim();
    const nameMatch = getShuttleName(a).toLowerCase().includes(term);
    const dateFormatted = formatDateTime(a.createdAt).toLowerCase();
    const actionMatch =
      a.adjustmentType === 'INCREASE'
        ? 'tăng'.includes(term) || '+'.includes(term)
        : 'giảm'.includes(term) || '-'.includes(term);
    return nameMatch || dateFormatted.includes(term) || actionMatch;
  });

  const totalPages = Math.ceil(filteredAudits.length / PAGE_SIZE) || 1;
  const paginatedAudits = filteredAudits.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Tìm theo tên cầu, ngày, thao tác..."
      />

      {/* Header Info */}
      <div className="flex justify-between items-center pt-1 mb-1">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Lịch sử kiểm kho
        </h4>
        <span className="text-[11px] text-slate-400 font-medium">
          {filteredAudits.length} lượt kiểm
        </span>
      </div>

      {/* Loading State */}
      {isLoadingAudits && filteredAudits.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 flex flex-col items-center justify-center">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin mb-2" />
          <p className="text-xs text-slate-500 font-semibold">
            Đang tải lịch sử kiểm kho...
          </p>
        </div>
      ) : filteredAudits.length === 0 ? (
        <div className="text-center py-10 bg-white rounded-2xl border border-slate-200 space-y-2">
          <ClipboardCheck className="w-8 h-8 text-slate-300 mx-auto mb-1" />
          <p className="text-xs text-slate-500 font-semibold">
            {searchTerm.trim() ? 'Không tìm thấy lượt kiểm kho phù hợp' : 'Chưa có lịch sử kiểm kho nào'}
          </p>
          {!searchTerm.trim() && (
            <p className="text-[11px] text-slate-400 mt-1">
              Bấm nút <span className="font-bold text-brand-600">+</span> góc phải trên cùng để kiểm kho
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {paginatedAudits.map((audit) => {
            const isIncrease = audit.adjustmentType === 'INCREASE';
            const shuttleName = getShuttleName(audit);

            return (
              <div
                key={audit.id}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5 hover:border-slate-300 transition"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-sm font-extrabold text-slate-800">
                      {shuttleName}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-1 flex items-center gap-1.5">
                      <Calendar className="w-3 h-3 text-slate-400" />
                      <span>{formatDateTime(audit.createdAt)}</span>
                    </div>
                  </div>

                  {/* Badge Tăng / Giảm */}
                  <div
                    className={cn(
                      "inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-extrabold shadow-sm border",
                      isIncrease
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : "bg-rose-50 text-rose-700 border-rose-200"
                    )}
                  >
                    {isIncrease ? (
                      <span>+{audit.quantityChanged} quả</span>
                    ) : (
                      <span>-{audit.quantityChanged} quả</span>
                    )}
                  </div>
                </div>

                {/* Detail Box: Tồn trước -> Tồn sau */}
                <div className="grid grid-cols-3 gap-2 bg-slate-50/80 p-2.5 rounded-xl border border-slate-100 text-xs">
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-medium">Tồn trước:</span>
                    <span className="font-bold text-slate-700">{audit.previousQuantity} quả</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 font-medium">Biến động:</span>
                    <span
                      className={cn(
                        "font-extrabold",
                        isIncrease ? "text-emerald-600" : "text-rose-600"
                      )}
                    >
                      {isIncrease ? `+${audit.quantityChanged}` : `-${audit.quantityChanged}`} quả
                    </span>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-[10px] text-slate-400 font-medium">Tồn sau kiểm:</span>
                    <span className="font-black text-brand-700">{audit.newQuantity} quả</span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* Phân trang: 5 lượt kiểm / trang */}
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={filteredAudits.length}
            pageSize={PAGE_SIZE}
            itemName="lượt kiểm"
          />
        </div>
      )}
    </div>
  );
};
