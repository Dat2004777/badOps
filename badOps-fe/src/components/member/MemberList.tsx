import React, { useState } from "react";
import { Plus, Edit2, Trash2, ShieldAlert, Users } from "lucide-react";
import { useMembers, useDeleteMember } from "../../hooks/useMembers";
import type { MemberResponseDto } from "../../types/member";
import { Button } from "../ui/Button";
import { MemberFormModal } from "./MemberFormModal";
import { ConfirmDeleteModal } from "../ui/ConfirmDeleteModal";

export const MemberList: React.FC = () => {
  const { data: members = [], isLoading, isError, error, refetch } = useMembers();
  const deleteMutation = useDeleteMember();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [memberToEdit, setMemberToEdit] = useState<MemberResponseDto | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<MemberResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMembers = members.filter((m) =>
    m.fullName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreate = () => {
    setMemberToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (member: MemberResponseDto) => {
    setMemberToEdit(member);
    setIsModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (memberToDelete) {
      await deleteMutation.mutateAsync(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  // Helper for generating deterministic avatar colors
  const getAvatarBg = (name: string) => {
    const colors = [
      "from-emerald-600 to-teal-700",
      "from-sky-600 to-indigo-700",
      "from-violet-600 to-purple-700",
      "from-amber-600 to-orange-700",
      "from-pink-600 to-rose-700",
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) hash += name.charCodeAt(i);
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-md p-5 rounded-2xl border border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <Users className="w-5 h-5 text-violet-400" />
              Danh sách Thành Viên
            </h2>
            <span className="text-xs bg-violet-500/10 text-violet-400 font-semibold px-2.5 py-0.5 rounded-full border border-violet-500/20">
              {members.length} người
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Quản lý danh sách thành viên tham gia các buổi đánh cầu và tính tiền
          </p>
        </div>

        <Button
          variant="primary"
          onClick={handleOpenCreate}
          icon={<Plus className="w-4 h-4" />}
          className="bg-violet-600 hover:bg-violet-500 shadow-violet-950"
        >
          Thêm thành viên
        </Button>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            placeholder="Tìm theo tên thành viên..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 transition-all"
          />
        </div>
      </div>

      {/* Content Area */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 bg-slate-900/40 rounded-2xl border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : isError ? (
        <div className="p-8 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl">
          <ShieldAlert className="w-10 h-10 text-rose-400 mx-auto mb-2" />
          <h3 className="text-sm font-semibold text-rose-300">
            Không thể tải danh sách thành viên
          </h3>
          <p className="text-xs text-rose-400/80 mt-1 max-w-sm mx-auto">
            {(error as Error)?.message || "Vui lòng kiểm tra backend server"}
          </p>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => refetch()}
            className="mt-4"
          >
            Thử lại
          </Button>
        </div>
      ) : filteredMembers.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/30 border border-slate-800 rounded-2xl">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center mx-auto mb-3 text-slate-400">
            👥
          </div>
          <h4 className="text-slate-200 font-semibold text-sm">
            Chưa có thành viên nào
          </h4>
          <p className="text-slate-400 text-xs mt-1">
            Bấm nút 'Thêm thành viên' để đăng ký người chơi đầu tiên!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="group bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-slate-700/80 p-4 rounded-2xl transition-all duration-200 hover:shadow-xl hover:shadow-violet-950/20 flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-11 h-11 rounded-xl bg-gradient-to-br ${getAvatarBg(
                    member.fullName
                  )} flex items-center justify-center text-white font-bold text-base shadow-sm`}
                >
                  {member.fullName.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-100 group-hover:text-violet-300 transition-colors">
                    {member.fullName}
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    ID: #{member.id}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(member)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
                  title="Sửa tên"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setMemberToDelete(member)}
                  disabled={deleteMutation.isPending}
                  className="p-1.5 rounded-lg text-rose-400 hover:text-rose-200 hover:bg-rose-950/30 transition-colors cursor-pointer"
                  title="Xóa thành viên"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal create/edit */}
      <MemberFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        memberToEdit={memberToEdit}
      />

      {/* Modal confirm delete */}
      <ConfirmDeleteModal
        isOpen={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xác nhận xóa thành viên"
        itemName={memberToDelete?.fullName || ""}
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
