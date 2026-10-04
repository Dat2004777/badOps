import { apiClient } from './apiClient';
import {
  RealtimeAlertsData,
  FinancialSummaryData,
  ShuttleStatsData,
  TimeRangeFilter,
} from '@/types';
import { mapBackendPlaySession } from './playSessionApi';

export const analyticsApi = {
  getRealtimeAlerts: async (options?: {
    debtorPage?: number;
    debtorLimit?: number;
  }): Promise<RealtimeAlertsData> => {
    const params: Record<string, any> = {};
    if (options?.debtorPage) params.debtorPage = options.debtorPage;
    if (options?.debtorLimit) params.debtorLimit = options.debtorLimit;
    const res = await apiClient.get<RealtimeAlertsData>('/analytics/realtime-alerts', { params });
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

  getDebtors: async (
    page: number = 1,
    limit: number = 10
  ): Promise<{
    totalDebtAmount: number;
    debtorCount: number;
    debtors: any[];
    pagination: any;
  }> => {
    const res = await apiClient.get<any>('/analytics/debtors', { params: { page, limit } });
    return res.data;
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
