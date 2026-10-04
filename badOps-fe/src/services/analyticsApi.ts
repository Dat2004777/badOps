import { apiClient } from './apiClient';
import {
  RealtimeAlertsData,
  FinancialSummaryData,
  ShuttleStatsData,
  TimeRangeFilter,
} from '@/types';
import { mapBackendPlaySession } from './playSessionApi';

export const analyticsApi = {
  getRealtimeAlerts: async (): Promise<RealtimeAlertsData> => {
    const res = await apiClient.get<RealtimeAlertsData>('/analytics/realtime-alerts');
    const raw = res.data;
    return {
      stockSummary: raw.stockSummary,
      upcomingSessions: (raw.upcomingSessions || []).map(mapBackendPlaySession),
      debtParticipants: raw.debtParticipants || {
        totalDebtAmount: 0,
        debtorCount: 0,
        debtors: [],
      },
    };
  },

  getFinancialSummary: async (
    timeRange: TimeRangeFilter = 'month',
    targetDate?: string
  ): Promise<FinancialSummaryData> => {
    const params: Record<string, string> = { timeRange };
    if (targetDate) params.targetDate = targetDate;
    const res = await apiClient.get<FinancialSummaryData>('/analytics/financial-summary', { params });
    return res.data;
  },

  getShuttleStats: async (
    timeRange: TimeRangeFilter = 'month',
    targetDate?: string
  ): Promise<ShuttleStatsData> => {
    const params: Record<string, string> = { timeRange };
    if (targetDate) params.targetDate = targetDate;
    const res = await apiClient.get<ShuttleStatsData>('/analytics/shuttle-stats', { params });
    return res.data;
  },
};
