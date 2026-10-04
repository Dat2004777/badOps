import React, { useState, useEffect, useCallback } from "react";
import { Calendar, AlertCircle, TrendingUp } from "lucide-react";
import {
  TimeRangeFilter,
  RealtimeAlertsData,
  FinancialSummaryData,
  ShuttleStatsData,
} from "@/types";
import { analyticsApi } from "@/services/analyticsApi";
import { useBadOps } from "@/context/BadOpsContext";
import { TimeFilterControl } from "./TimeFilterControl";
import { StockAlertCard } from "./StockAlertCard";
import { UpcomingSessionsSection } from "./UpcomingSessionsSection";
import { DebtorsSection } from "./DebtorsSection";
import { FinancialMetricsGrid } from "./FinancialMetricsGrid";
import { ShuttlePriceHistoryChart } from "./ShuttlePriceHistoryChart";
import { ShuttleConsumptionTable } from "./ShuttleConsumptionTable";
import { navigateDate } from "./dashboardUtils";
import { cn } from "@/lib/utils";

type DashboardSubTab = "sessions_shuttles" | "debtors" | "financial";

export const DashboardView: React.FC = () => {
  const { sessions, shuttles } = useBadOps();

  // 3-Subtab state: Phiên & Cầu | Công nợ | Tài chính
  const [activeSubTab, setActiveSubTab] =
    useState<DashboardSubTab>("sessions_shuttles");

  // Filter state for Financial tab
  const [timeRange, setTimeRange] = useState<TimeRangeFilter>("month");
  const [targetDate, setTargetDate] = useState<Date>(new Date());

  // Data states
  const [realtimeAlerts, setRealtimeAlerts] =
    useState<RealtimeAlertsData | null>(null);
  const [financial, setFinancial] = useState<FinancialSummaryData | null>(null);
  const [shuttleStats, setShuttleStats] = useState<ShuttleStatsData | null>(
    null,
  );

  // Loading states
  const [isLoadingMetrics, setIsLoadingMetrics] = useState(false);

  // Fetch realtime alerts (Group A)
  const fetchRealtimeAlerts = useCallback(async () => {
    try {
      const data = await analyticsApi.getRealtimeAlerts();
      setRealtimeAlerts(data);
    } catch (err: any) {
      console.error("Lỗi tải realtime alerts:", err);
    }
  }, []);

  // Fetch financial summary and shuttle stats based on time filter (Group B & C)
  const fetchFilteredAnalytics = useCallback(async () => {
    try {
      setIsLoadingMetrics(true);
      const targetIso = targetDate.toISOString();
      const [finData, statsData] = await Promise.all([
        analyticsApi.getFinancialSummary(timeRange, targetIso),
        analyticsApi.getShuttleStats(timeRange, targetIso),
      ]);
      setFinancial(finData);
      setShuttleStats(statsData);
    } catch (err: any) {
      console.error("Lỗi tải thống kê theo bộ lọc:", err);
    } finally {
      setIsLoadingMetrics(false);
    }
  }, [timeRange, targetDate]);

  // Initial and reactive fetch
  useEffect(() => {
    fetchRealtimeAlerts();
  }, [fetchRealtimeAlerts, sessions, shuttles]);

  useEffect(() => {
    fetchFilteredAnalytics();
  }, [fetchFilteredAnalytics]);

  const handleNavigate = (dir: "prev" | "next") => {
    setTargetDate((prev) => navigateDate(prev, timeRange, dir));
  };

  const handleResetToCurrent = () => {
    setTargetDate(new Date());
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
          {/* Phiên đánh cầu sắp tới */}
          <UpcomingSessionsSection
            sessions={realtimeAlerts?.upcomingSessions || []}
          />

          {/* Tồn kho cầu hiện tại */}
          <StockAlertCard stockSummary={realtimeAlerts?.stockSummary} />
        </div>
      )}

      {/* TAB 2: Công nợ thành viên */}
      {activeSubTab === "debtors" && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-200">
          <DebtorsSection debtorsData={realtimeAlerts?.debtParticipants} />
        </div>
      )}

      {/* TAB 3: Chỉ số tài chính & Dòng tiền & Kho cầu */}
      {activeSubTab === "financial" && (
        <div className="space-y-4 pt-1 animate-in fade-in duration-200">
          {/* Global Time Filter Bar (áp dụng cho tài chính & phân tích kho) */}
          <TimeFilterControl
            filter={timeRange}
            onFilterChange={setTimeRange}
            targetDate={targetDate}
            onNavigate={handleNavigate}
            onResetToCurrent={handleResetToCurrent}
          />

          {/* Chỉ số tài chính */}
          <FinancialMetricsGrid
            financial={financial || undefined}
            isLoading={isLoadingMetrics}
          />

          {/* Biểu đồ biến động giá vốn nhập cầu */}
          <ShuttlePriceHistoryChart
            data={shuttleStats?.priceHistory || []}
            shuttleNames={shuttleStats?.shuttleNames || []}
            isLoading={isLoadingMetrics}
          />

          {/* Bảng phân tích lời/lỗ & tiêu thụ theo từng loại cầu */}
          <ShuttleConsumptionTable
            items={shuttleStats?.consumptionBreakdown || []}
            isLoading={isLoadingMetrics}
          />
        </div>
      )}
    </div>
  );
};
