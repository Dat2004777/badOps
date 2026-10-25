import React, { useState, useEffect, useCallback, Suspense } from "react";
import { Calendar, AlertCircle, TrendingUp, Layers } from "lucide-react";
import {
  TimeRangeFilter,
  FinancialSummaryData,
  ShuttleStatsData,
} from "@/types";
import { analyticsApi } from "@/services/analyticsApi";
import { TimeFilterControl } from "./TimeFilterControl";
import { StockAlertCard } from "./StockAlertCard";
import { UpcomingSessionsSection } from "./UpcomingSessionsSection";
import { FinancialMetricsGrid } from "./FinancialMetricsGrid";
import { navigateDate } from "./dashboardUtils";
import { cn } from "@/lib/utils";

import { DebtorsSection } from "./DebtorsSection";
import { ShuttleConsumptionTable } from "./ShuttleConsumptionTable";
import { useBadOps } from "@/context/BadOpsContext";

// Lazy-loaded chart to isolate heavy Recharts bundle
const ShuttlePriceHistoryChart = React.lazy(() =>
  import("./ShuttlePriceHistoryChart").then((m) => ({
    default: m.ShuttlePriceHistoryChart,
  }))
);

const DashboardSectionLoading: React.FC = () => (
  <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col items-center justify-center space-y-2">
    <div className="w-5 h-5 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
    <span className="text-[11px] font-semibold text-slate-400">Đang tải...</span>
  </div>
);

type DashboardSubTab = "sessions_shuttles" | "debtors" | "financial";

export const DashboardView: React.FC = () => {
  const {
    realtimeAlerts,
    isLoadingRealtimeAlerts,
    refreshRealtimeAlerts,
    getCachedFinancial,
    setCachedFinancial,
    getCachedShuttleStats,
    setCachedShuttleStats,
  } = useBadOps();

  // 3-Subtab state: Phiên & Cầu | Công nợ | Tài chính
  const [activeSubTab, setActiveSubTab] =
    useState<DashboardSubTab>("sessions_shuttles");

  // Filter state for Phần 1: Chỉ số tài chính
  const [finTimeRange, setFinTimeRange] = useState<TimeRangeFilter>("month");
  const [finTargetDate, setFinTargetDate] = useState<Date>(new Date());

  // Filter state for Phần 2: Biến động giá vốn & Phân tích kho cầu
  const [shuttleTimeRange, setShuttleTimeRange] =
    useState<TimeRangeFilter>("month");
  const [shuttleTargetDate, setShuttleTargetDate] = useState<Date>(new Date());

  // Khởi tạo ngay từ Context cache nếu đã có sẵn (0ms render khi chuyển tab hoặc remount!)
  const [financial, setFinancial] = useState<FinancialSummaryData | null>(() =>
    getCachedFinancial(finTimeRange, finTargetDate) || null
  );
  const [shuttleStats, setShuttleStats] = useState<ShuttleStatsData | null>(() =>
    getCachedShuttleStats(shuttleTimeRange, shuttleTargetDate) || null
  );

  // Loading states
  const [isLoadingFin, setIsLoadingFin] = useState(false);
  const [isLoadingShuttle, setIsLoadingShuttle] = useState(false);

  // Fetch financial summary (Phần 1) - Ưu tiên đọc từ cache
  const fetchFinancialAnalytics = useCallback(async (force = false) => {
    const cached = getCachedFinancial(finTimeRange, finTargetDate);
    if (cached && !force) {
      setFinancial(cached);
      setIsLoadingFin(false);
      return;
    }

    try {
      setIsLoadingFin(true);
      const targetIso = finTargetDate.toISOString();
      const finData = await analyticsApi.getFinancialSummary(finTimeRange, targetIso);
      setCachedFinancial(finTimeRange, finTargetDate, finData);
      setFinancial(finData);
    } catch (err: any) {
      console.error("Lỗi tải chỉ số tài chính:", err);
    } finally {
      setIsLoadingFin(false);
    }
  }, [finTimeRange, finTargetDate, getCachedFinancial, setCachedFinancial]);

  // Fetch shuttle stats (Phần 2) - Ưu tiên đọc từ cache
  const fetchShuttleAnalytics = useCallback(async (force = false) => {
    const cached = getCachedShuttleStats(shuttleTimeRange, shuttleTargetDate);
    if (cached && !force) {
      setShuttleStats(cached);
      setIsLoadingShuttle(false);
      return;
    }

    try {
      setIsLoadingShuttle(true);
      const targetIso = shuttleTargetDate.toISOString();
      const statsData = await analyticsApi.getShuttleStats(shuttleTimeRange, targetIso);
      setCachedShuttleStats(shuttleTimeRange, shuttleTargetDate, statsData);
      setShuttleStats(statsData);
    } catch (err: any) {
      console.error("Lỗi tải thống kê kho cầu:", err);
    } finally {
      setIsLoadingShuttle(false);
    }
  }, [shuttleTimeRange, shuttleTargetDate, getCachedShuttleStats, setCachedShuttleStats]);

  // SWR: Tự động revalidate ngầm realtime alerts khi màn hình Dashboard mount
  useEffect(() => {
    refreshRealtimeAlerts(true);
  }, [refreshRealtimeAlerts]);

  // Lazy-load API for Financial metrics: only when subtab is financial
  useEffect(() => {
    if (activeSubTab === "financial") {
      fetchFinancialAnalytics();
    }
  }, [fetchFinancialAnalytics, activeSubTab]);

  // Lazy-load API for Shuttle stats: only when subtab is financial
  useEffect(() => {
    if (activeSubTab === "financial") {
      fetchShuttleAnalytics();
    }
  }, [fetchShuttleAnalytics, activeSubTab]);

  // Handlers for Phần 1
  const handleNavigateFin = (dir: "prev" | "next") => {
    setFinTargetDate((prev) => navigateDate(prev, finTimeRange, dir));
  };

  const handleResetFin = () => {
    setFinTargetDate(new Date());
  };

  // Handlers for Phần 2
  const handleNavigateShuttle = (dir: "prev" | "next") => {
    setShuttleTargetDate((prev) => navigateDate(prev, shuttleTimeRange, dir));
  };

  const handleResetShuttle = () => {
    setShuttleTargetDate(new Date());
  };

  const debtorCount = realtimeAlerts?.debtParticipants?.debtorCount || 0;

  return (
    <div className="space-y-4">
      {/* Top Bar with Title */}
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
          Tổng quan
        </h2>
      </div>

      {/* 3 Dashboard Sub-tabs Switcher */}
      <div className="bg-slate-200/90 p-1 rounded-2xl flex gap-1 text-xs font-bold shadow-inner">
        <button
          onClick={() => setActiveSubTab("sessions_shuttles")}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95",
            activeSubTab === "sessions_shuttles"
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold",
          )}
        >
          <Calendar className="w-3.5 h-3.5 text-brand-600" />
          <span>Phiên & Cầu</span>
        </button>

        <button
          onClick={() => setActiveSubTab("debtors")}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95 relative",
            activeSubTab === "debtors"
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold",
          )}
        >
          <AlertCircle className="w-3.5 h-3.5 text-rose-500" />
          <span>Công nợ</span>
          {debtorCount > 0 && (
            <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0" />
          )}
        </button>

        <button
          onClick={() => setActiveSubTab("financial")}
          className={cn(
            "flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 active:scale-95",
            activeSubTab === "financial"
              ? "bg-white text-emerald-950 shadow-sm font-bold"
              : "text-slate-500 hover:text-slate-800 font-semibold",
          )}
        >
          <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
          <span>Tài chính</span>
        </button>
      </div>

      {/* TAB 1: Phiên đánh cầu & Thông báo tồn kho cầu */}
      {activeSubTab === "sessions_shuttles" && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-200">
          {isLoadingRealtimeAlerts && !realtimeAlerts ? (
            <DashboardSectionLoading />
          ) : (
            <>
              {/* Phiên đánh cầu sắp tới */}
              <UpcomingSessionsSection
                sessions={realtimeAlerts?.upcomingSessions || []}
              />

              {/* Tồn kho cầu hiện tại */}
              <StockAlertCard stockSummary={realtimeAlerts?.stockSummary} />
            </>
          )}
        </div>
      )}

      {/* TAB 2: Công nợ thành viên */}
      {activeSubTab === "debtors" && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-200">
          {isLoadingRealtimeAlerts && !realtimeAlerts ? (
            <DashboardSectionLoading />
          ) : (
            <DebtorsSection debtorsData={realtimeAlerts?.debtParticipants} />
          )}
        </div>
      )}

      {/* TAB 3: Chỉ số tài chính & Phân tích kho cầu (Tách 2 phần với bộ lọc thời gian riêng) */}
      {activeSubTab === "financial" && (
        <div className="space-y-5 pt-1 animate-in fade-in duration-200">
          {/* PHẦN 1: CHỈ SỐ TÀI CHÍNH */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                <span>Chỉ số tài chính</span>
              </h3>
            </div>

            {/* Bộ lọc thời gian riêng cho Phần 1 */}
            <TimeFilterControl
              filter={finTimeRange}
              onFilterChange={setFinTimeRange}
              targetDate={finTargetDate}
              onNavigate={handleNavigateFin}
              onResetToCurrent={handleResetFin}
            />

            {/* Các thẻ chỉ số tài chính */}
            <FinancialMetricsGrid
              financial={financial || undefined}
              isLoading={isLoadingFin}
              hideHeader
            />
          </section>

          {/* Đường phân cách giữa 2 phần */}
          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-slate-50 px-3 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                Kho & Tiêu thụ cầu
              </span>
            </div>
          </div>

          {/* PHẦN 2: BIẾN ĐỘNG GIÁ VỐN & PHÂN TÍCH TIÊU THỤ CẦU */}
          <section className="space-y-3">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-xs font-black text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                <Layers className="w-4 h-4 text-teal-600" />
                <span>Biến động giá vốn & Tiêu thụ cầu</span>
              </h3>
            </div>

            {/* Bộ lọc thời gian riêng cho Phần 2 */}
            <TimeFilterControl
              filter={shuttleTimeRange}
              onFilterChange={setShuttleTimeRange}
              targetDate={shuttleTargetDate}
              onNavigate={handleNavigateShuttle}
              onResetToCurrent={handleResetShuttle}
            />

            {/* Biểu đồ biến động giá vốn nhập cầu */}
            <Suspense fallback={<DashboardSectionLoading />}>
              <ShuttlePriceHistoryChart
                data={shuttleStats?.priceHistory || []}
                shuttleNames={shuttleStats?.shuttleNames || []}
                isLoading={isLoadingShuttle}
              />
            </Suspense>

            {/* Bảng phân tích lời/lỗ & tiêu thụ theo từng loại cầu */}
            <ShuttleConsumptionTable
              items={shuttleStats?.consumptionBreakdown || []}
              isLoading={isLoadingShuttle}
            />
          </section>
        </div>
      )}
    </div>
  );
};
