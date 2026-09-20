import { useState, useEffect, useCallback } from "react";
import { Shuttle, CreateShuttleDto, UpdateShuttleDto } from "@/types/shuttle";
import { ShuttleReceipt, CreateShuttleReceiptDto } from "@/types/shuttleReceipt";
import { shuttleService } from "@/services/shuttleService";
import { shuttleReceiptService } from "@/services/shuttleReceiptService";

export function useShuttles() {
  const [shuttles, setShuttles] = useState<Shuttle[]>([]);
  const [receipts, setReceipts] = useState<ShuttleReceipt[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [notice, setNotice] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const [shuttleData, receiptData] = await Promise.all([
        shuttleService.getAll(),
        shuttleReceiptService.getAll(),
      ]);
      setShuttles(Array.isArray(shuttleData) ? shuttleData : []);
      setReceipts(Array.isArray(receiptData) ? receiptData : []);
    } catch {
      setNotice({ type: "error", text: "Không thể tải dữ liệu kho cầu từ máy chủ" });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleCreateShuttle = async (dto: CreateShuttleDto) => {
    setIsMutating(true);
    try {
      const created = await shuttleService.create(dto);
      setShuttles((prev) => [...prev, created]);
      setNotice({ type: "success", text: `Đã thêm loại cầu "${created.shuttleName}" thành công` });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Thêm loại cầu thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleUpdateShuttle = async (id: number, dto: UpdateShuttleDto) => {
    setIsMutating(true);
    try {
      const updated = await shuttleService.update(id, dto);
      setShuttles((prev) => prev.map((s) => (s.id === id ? updated : s)));
      setNotice({ type: "success", text: "Cập nhật loại cầu thành công" });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Cập nhật loại cầu thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleDeleteShuttle = async (id: number) => {
    setIsMutating(true);
    try {
      await shuttleService.delete(id);
      setShuttles((prev) => prev.filter((s) => s.id !== id));
      setNotice({ type: "success", text: "Đã xóa loại cầu thành công" });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Xóa loại cầu thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  const handleCreateReceipt = async (dto: CreateShuttleReceiptDto) => {
    setIsMutating(true);
    try {
      const created = await shuttleReceiptService.create(dto);
      setReceipts((prev) => [created, ...prev]);
      // Refetch shuttles to update inventory
      const updatedShuttles = await shuttleService.getAll();
      setShuttles(updatedShuttles);
      setNotice({ type: "success", text: "Tạo phiếu nhập kho thành công! Đã tăng tồn kho" });
      return true;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Tạo phiếu nhập thất bại";
      setNotice({ type: "error", text: msg });
      return false;
    } finally {
      setIsMutating(false);
    }
  };

  return {
    shuttles,
    receipts,
    totalShuttles: shuttles.length,
    totalStockPieces: shuttles.reduce((acc, s) => acc + (s.remainingQuantity || 0), 0),
    isLoading,
    isMutating,
    notice,
    clearNotice: () => setNotice(null),
    refreshShuttles: fetchAll,
    createShuttle: handleCreateShuttle,
    updateShuttle: handleUpdateShuttle,
    deleteShuttle: handleDeleteShuttle,
    createReceipt: handleCreateReceipt,
  };
}
