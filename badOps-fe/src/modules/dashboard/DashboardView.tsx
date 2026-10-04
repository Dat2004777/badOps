import React, { useState, useEffect, useCallback } from "react";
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

export const DashboardView: React.FC = () => {
  const { sessions, shuttles } = useBadOps();

  // Filter state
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

  return (
    <div className="space-y-4">
      {/* Top Bar with Title & Refresh */}
      <div className="flex items-center justify-between px-0.5">
        <h2 className="text-base font-extrabold text-slate-900 tracking-tight">
          Tổng quan
        </h2>
      </div>

      {/* Global Time Filter Bar (Mục 2 - Time Filter Specification) */}
      <TimeFilterControl
        filter={timeRange}
        onFilterChange={setTimeRange}
        targetDate={targetDate}
        onNavigate={handleNavigate}
        onResetToCurrent={handleResetToCurrent}
      />

      {/* NHÓM A: Cảnh Báo & Phiên Chơi Sắp Tới (Realtime - Không đổi theo bộ lọc lịch sử) */}
      <div className="space-y-4 pt-1">
        {/* A.1 Các phiên đánh cầu sắp tới trong 3 ngày */}
        <UpcomingSessionsSection
          sessions={realtimeAlerts?.upcomingSessions || []}
        />

        {/* A.2 Tồn kho cầu hiện tại */}
        <StockAlertCard stockSummary={realtimeAlerts?.stockSummary} />

        {/* A.3 Danh sách thành viên còn nợ tiền */}
        <DebtorsSection debtorsData={realtimeAlerts?.debtParticipants} />
      </div>

      {/* NHÓM B: Chỉ Số Tài Chính & Dòng Tiền (Thay đổi theo Bộ Lọc Thời Gian) */}
      <div className="pt-2">
        <FinancialMetricsGrid
          financial={financial || undefined}
          isLoading={isLoadingMetrics}
        />
      </div>

      {/* NHÓM C: Thống Kê Kho Cầu & Tiêu Thụ (Thay đổi theo Bộ Lọc Thời Gian) */}
      <div className="space-y-4 pt-1">
        {/* C.1 Biểu đồ biến động giá vốn nhập cầu */}
        <ShuttlePriceHistoryChart
          data={shuttleStats?.priceHistory || []}
          shuttleNames={shuttleStats?.shuttleNames || []}
          isLoading={isLoadingMetrics}
        />

        {/* C.2 Bảng phân tích lời/lỗ & tiêu thụ theo từng loại cầu */}
        <ShuttleConsumptionTable
          items={shuttleStats?.consumptionBreakdown || []}
          isLoading={isLoadingMetrics}
        />
      </div>
    </div>
  );
};
