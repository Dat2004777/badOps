import React, { useState } from 'react';
import { LayoutGrid } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { formatVND } from '@/utils/formatters';

export const CourtsView: React.FC = () => {
  const { courts, openCourtModal, isLoadingCourts } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 10;

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const filteredCourts = courts.filter((c) =>
    c.courtName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const totalPages = Math.ceil(filteredCourts.length / PAGE_SIZE) || 1;
  const paginatedCourts = filteredCourts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="space-y-4">
      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Tìm kiếm tên sân..."
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Danh sách sân
          </h4>
          <span className="text-[11px] text-slate-400 font-medium">
            {isLoadingCourts ? 'Đang tải...' : `${filteredCourts.length} sân`}
          </span>
        </div>

        {isLoadingCourts && courts.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">Đang tải danh sách sân từ máy chủ...</p>
          </div>
        ) : filteredCourts.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <LayoutGrid className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              {searchTerm ? 'Không tìm thấy sân phù hợp' : 'Chưa có sân nào trong hệ thống'}
            </p>
            {!searchTerm && (
              <p className="text-[11px] text-slate-400 mt-1">
                Bấm nút <span className="font-bold text-brand-600">+</span> góc phải trên cùng để thêm sân mới
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {paginatedCourts.map((court) => (
              <div
                key={court.id}
                onClick={() => openCourtModal(court.id)}
                className="cursor-pointer bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:border-brand-400 hover:bg-slate-50/70 active:scale-[0.99] transition"
              >
                <span className="text-sm font-semibold text-slate-800">
                  {court.courtName}
                </span>
                <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-lg">
                  {formatVND(court.pricePerHour)}/h
                </span>
              </div>
            ))}

            {/* Pagination: 10 courts / page */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredCourts.length}
              pageSize={PAGE_SIZE}
              itemName="sân"
            />
          </div>
        )}
      </div>
    </section>
  );
};
