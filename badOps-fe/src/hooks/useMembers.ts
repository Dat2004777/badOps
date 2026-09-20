import { useState, useEffect, useCallback, useMemo } from "react";
import { Member, CreateMemberDto, UpdateMemberDto } from "@/types/member";
import { memberService } from "@/services/memberService";

export function useMembers() {
  const [members, setMembers] = useState<Member[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchMembers = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await memberService.getAll();
      setMembers(Array.isArray(data) ? data : []);
    } catch {
      setNotice({ type: "error", text: "Không thể tải danh sách thành viên từ máy chủ" });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  const filteredMembers = useMemo(() => {
    if (!searchTerm.trim()) return members;
    const term = searchTerm.toLowerCase();
    return members.filter((m) => m.fullName.toLowerCase().includes(term));
  }, [members, searchTerm]);

  const handleCreateMember = async (dto: CreateMemberDto) => {
    setIsMutating(true);
    try {
      const created = await memberService.create(dto);
      setMembers((prev) => [created, ...prev]);
      setNotice({ type: "success", text: `Đã thêm thành viên "${created.fullName}" thành công` });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Thêm thành viên thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateMember = async (id: number, dto: UpdateMemberDto) => {
    setIsMutating(true);
    try {
      const updated = await memberService.update(id, dto);
      setMembers((prev) => prev.map((m) => (m.id === id ? updated : m)));
      setNotice({ type: "success", text: `Đã cập nhật thành viên thành công` });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cập nhật thành viên thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteMember = async (id: number) => {
    setIsMutating(true);
    try {
      await memberService.delete(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setNotice({ type: "success", text: "Đã xóa thành viên thành công" });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Xóa thành viên thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  return {
    members: filteredMembers,
    totalCount: members.length,
    isLoading,
    isMutating,
    searchTerm,
    setSearchTerm,
    notice,
    clearNotice: () => setNotice(null),
    refreshMembers: fetchMembers,
    createMember: handleCreateMember,
    updateMember: handleUpdateMember,
    deleteMember: handleDeleteMember,
  };
}
