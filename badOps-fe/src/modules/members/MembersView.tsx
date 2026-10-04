import React, { useState } from 'react';
import { Users, UserX } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';

export const MembersView: React.FC = () => {
  const { members, openMemberModal, isLoadingMembers } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const PAGE_SIZE = 10;

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  const filteredMembers = members.filter((m) =>
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const totalPages = Math.ceil(filteredMembers.length / PAGE_SIZE) || 1;
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="space-y-4">
      <SearchInput
        value={searchTerm}
        onChange={handleSearchChange}
        placeholder="Tìm kiếm tên thành viên..."
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Danh sách thành viên
          </h4>
          <span className="text-[11px] text-slate-400 font-medium">
            {isLoadingMembers ? 'Đang tải...' : `${filteredMembers.length} thành viên`}
          </span>
        </div>

        {isLoadingMembers && members.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">Đang tải danh sách thành viên từ máy chủ...</p>
          </div>
        ) : filteredMembers.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <UserX className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              {searchTerm ? 'Không tìm thấy thành viên phù hợp' : 'Chưa có thành viên nào trong hệ thống'}
            </p>
            {!searchTerm && (
              <p className="text-[11px] text-slate-400 mt-1">
                Bấm nút <span className="font-bold text-brand-600">+</span> góc phải trên cùng để thêm thành viên mới
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            {paginatedMembers.map((member) => (
              <div
                key={member.id}
                onClick={() => openMemberModal(member.id)}
                className="cursor-pointer bg-white px-4 py-3 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:border-brand-400 hover:bg-slate-50/70 active:scale-[0.99] transition"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500 font-bold text-xs">
                    <Users className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-sm font-semibold text-slate-800">
                    {member.fullName}
                  </span>
                </div>
              </div>
            ))}

            {/* Pagination: 10 members / page */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={filteredMembers.length}
              pageSize={PAGE_SIZE}
              itemName="thành viên"
            />
          </div>
        )}
      </div>
    </section>
  );
};
