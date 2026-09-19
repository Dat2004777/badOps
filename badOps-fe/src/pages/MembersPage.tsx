import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Plus,
  Edit2,
  Trash2,
  Search,
  X,
  ShieldAlert,
} from "lucide-react";
import { useMembers, useDeleteMember } from "../hooks/useMembers";
import type { MemberResponseDto } from "../types/member";
import { MemberFormModal } from "../components/member/MemberFormModal";
import { ConfirmDeleteModal } from "../components/ui/ConfirmDeleteModal";

export const MembersPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: members = [], isLoading, isError, error, refetch } = useMembers();
  const deleteMutation = useDeleteMember();

  const isActionNew = searchParams.get("action") === "new";
  const [isModalOpen, setIsModalOpen] = useState(isActionNew);
  const [memberToEdit, setMemberToEdit] = useState<MemberResponseDto | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<MemberResponseDto | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const handleCloseModal = () => {
    setIsModalOpen(false);
    if (searchParams.get("action")) {
      setSearchParams({}, { replace: true });
    }
  };

  const filteredMembers = members.filter((member) =>
    member.fullName.toLowerCase().includes(searchTerm.toLowerCase())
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

  // Helper to generate initials from full name
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  };

  // Helper for color avatar background
  const getAvatarBg = (id: number) => {
    const colors = [
      "from-blue-600 to-indigo-700",
      "from-emerald-600 to-teal-700",
      "from-purple-600 to-pink-700",
      "from-amber-600 to-orange-700",
      "from-rose-600 to-red-700",
    ];
    return colors[id % colors.length];
  };

  return (
    <div className="space-y-3 pb-6 text-neutral-100">
      {/* iOS Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Tìm tên thành viên..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-9 py-2 bg-neutral-900 border border-neutral-800 rounded-xl text-xs text-neutral-100 placeholder-neutral-500 focus:outline-none focus:border-blue-500 transition-all"
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Header with Quick Add Button */}
      <div className="flex items-center justify-between px-1 pt-1">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
          Danh bạ thành viên ({filteredMembers.length})
        </span>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1 text-xs font-semibold text-blue-400 hover:text-blue-300 py-0.5 px-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 rounded-full transition-all"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Thêm hội viên</span>
        </button>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-16 bg-neutral-900/60 border border-neutral-800/80 rounded-2xl animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div className="p-4 text-center bg-rose-950/20 border border-rose-900/40 rounded-2xl space-y-2">
          <ShieldAlert className="w-8 h-8 text-rose-400 mx-auto" />
          <h3 className="text-xs font-semibold text-rose-300">Không thể tải danh sách thành viên</h3>
          <p className="text-[11px] text-rose-400/80">
            {(error as Error)?.message || "Vui lòng kiểm tra backend server"}
          </p>
          <button
            onClick={() => refetch()}
            className="px-3 py-1 bg-neutral-800 hover:bg-neutral-700 text-xs rounded-lg text-neutral-200 mt-2"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !isError && filteredMembers.length === 0 && (
        <div className="p-8 text-center bg-neutral-900/40 border border-neutral-800/80 rounded-2xl space-y-2">
          <div className="w-10 h-10 rounded-full bg-neutral-800 flex items-center justify-center mx-auto text-neutral-400 text-lg">
            👥
          </div>
          <p className="text-xs font-semibold text-neutral-200">Không tìm thấy thành viên nào</p>
          <p className="text-[11px] text-neutral-500">
            {searchTerm ? "Thử tìm kiếm với từ khoá khác" : "Chưa có thành viên nào trong danh sách"}
          </p>
          {!searchTerm && (
            <button
              onClick={handleOpenCreate}
              className="mt-2 px-3 py-1.5 bg-blue-500 text-white text-xs font-semibold rounded-xl hover:bg-blue-400 transition-colors"
            >
              Thêm thành viên đầu tiên
            </button>
          )}
        </div>
      )}

      {/* iOS Contact Inset Grouped List */}
      {!isLoading && !isError && filteredMembers.length > 0 && (
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-2xl divide-y divide-neutral-800/60 overflow-hidden shadow-sm">
          {filteredMembers.map((member) => (
            <div
              key={member.id}
              className="p-3 flex items-center justify-between hover:bg-neutral-850/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full bg-linear-to-tr ${getAvatarBg(
                    member.id
                  )} flex items-center justify-center font-bold text-xs text-white shadow-sm shrink-0`}
                >
                  {getInitials(member.fullName)}
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-neutral-100 leading-snug">
                    {member.fullName}
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-neutral-400 mt-0.5">
                    <span className="text-emerald-400 font-medium">Hội viên</span>
                    <span>•</span>
                    <span className="font-mono text-neutral-500">Mã: #{member.id}</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleOpenEdit(member)}
                  className="p-1.5 bg-neutral-800/80 hover:bg-neutral-700 text-neutral-300 hover:text-white rounded-lg transition-colors"
                  title="Sửa tên"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setMemberToDelete(member)}
                  className="p-1.5 bg-neutral-800/80 hover:bg-rose-950/60 text-neutral-400 hover:text-rose-400 rounded-lg transition-colors"
                  title="Xoá thành viên"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <MemberFormModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        memberToEdit={memberToEdit}
      />

      <ConfirmDeleteModal
        isOpen={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Xoá thành viên"
        itemName={memberToDelete?.fullName || ""}
        description="Thao tác này sẽ xoá thành viên khỏi hệ thống. Bạn có chắc chắn muốn tiếp tục?"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};
