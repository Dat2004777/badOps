import { useState, useEffect, useCallback } from "react";
import { Court, CreateCourtDto, UpdateCourtDto, CourtStatus } from "@/types/court";
import { courtService } from "@/services/courtService";

export function useCourts() {
  const [courts, setCourts] = useState<Court[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchCourts = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await courtService.getAll();
      setCourts(Array.isArray(data) ? data : []);
    } catch {
      setNotice({ type: "error", text: "Không thể tải danh sách sân từ máy chủ" });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCourts();
  }, [fetchCourts]);

  const handleCreateCourt = async (dto: CreateCourtDto) => {
    setIsMutating(true);
    try {
      const created = await courtService.create(dto);
      setCourts((prev) => [...prev, created]);
      setNotice({ type: "success", text: `Đã thêm sân "${created.courtName}" thành công` });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Thêm sân thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateCourt = async (id: number, dto: UpdateCourtDto) => {
    setIsMutating(true);
    try {
      const updated = await courtService.update(id, dto);
      setCourts((prev) => prev.map((c) => (c.id === id ? updated : c)));
      setNotice({ type: "success", text: `Đã cập nhật sân thành công` });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cập nhật sân thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleToggleStatus = async (court: Court) => {
    const nextStatus: CourtStatus = court.status === "IN_USE" ? "STOPPED" : "IN_USE";
    const dto: UpdateCourtDto = {
      courtName: court.courtName,
      pricePerHour: court.pricePerHour,
      status: nextStatus,
    };
    return await handleUpdateCourt(court.id, dto);
  };

  const handleDeleteCourt = async (id: number) => {
    setIsMutating(true);
    try {
      await courtService.delete(id);
      setCourts((prev) => prev.filter((c) => c.id !== id));
      setNotice({ type: "success", text: "Đã xóa sân thành công" });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Xóa sân thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  return {
    courts,
    totalCount: courts.length,
    activeCount: courts.filter((c) => c.status === "IN_USE").length,
    isLoading,
    isMutating,
    notice,
    clearNotice: () => setNotice(null),
    refreshCourts: fetchCourts,
    createCourt: handleCreateCourt,
    updateCourt: handleUpdateCourt,
    toggleStatus: handleToggleStatus,
    deleteCourt: handleDeleteCourt,
  };
}
