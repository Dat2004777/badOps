import React, { useState } from 'react';
import { Users, UserX } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { SearchInput } from '@/components/common/SearchInput';

export const MembersView: React.FC = () => {
  const { members, openMemberModal } = useBadOps();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredMembers = members.filter((m) =>
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  return (
    <section className="space-y-4">
      <SearchInput
        value={searchTerm}
        onChange={setSearchTerm}
        placeholder="Tìm kiếm tên thành viên..."
      />

      <div className="space-y-2">
        <div className="flex justify-between items-center mb-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Danh sách thành viên
          </h4>
          <span className="text-[11px] text-slate-400 font-medium">
            {filteredMembers.length} thành viên
          </span>
        </div>

        {filteredMembers.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-2xl border border-slate-200">
            <UserX className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 font-semibold">
              Không tìm thấy thành viên phù hợp
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredMembers.map((member) => (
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
          </div>
        )}
      </div>
    </section>
  );
};
