import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { formatVND } from '@/utils/formatters';
import { TrendingUp, Package } from 'lucide-react';

interface ShuttlePriceHistoryChartProps {
  data: Array<Record<string, any>>;
  shuttleNames: string[];
  isLoading?: boolean;
}

const LINE_COLORS = [
  '#059669', // Emerald
  '#0284c7', // Sky
  '#d97706', // Amber
  '#7c3aed', // Purple
  '#e11d48', // Rose
  '#0d9488', // Teal
];

export const ShuttlePriceHistoryChart: React.FC<ShuttlePriceHistoryChartProps> = ({
  data,
  shuttleNames,
  isLoading,
}) => {
  return (
    <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <h4 className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
            <TrendingUp className="w-4 h-4 text-brand-600" />
            <span>Biến động giá vốn nhập cầu</span>
          </h4>
          <p className="text-[11px] text-slate-400 font-medium">
            (Đơn vị: đ/quả theo từng đợt nhập kho)
          </p>
        </div>
      </div>

      {isLoading ? (
        <div className="h-52 flex items-center justify-center text-xs text-slate-400">
          Đang tải dữ liệu biểu đồ...
        </div>
      ) : data.length > 0 && shuttleNames.length > 0 ? (
        <div className="w-full h-56 pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 10, left: -15, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis
                dataKey="date"
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={{ stroke: '#e2e8f0' }}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={10}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${Math.round(v / 1000)}k` : v)}
              />
              <Tooltip
                content={({ active, payload, label }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-white/95 backdrop-blur-sm p-2.5 rounded-xl border border-slate-200 shadow-lg text-xs space-y-1">
                        <p className="font-extrabold text-slate-800 border-b border-slate-100 pb-1">
                          Ngày: {label}
                        </p>
                        {payload.map((entry, index) => (
                          <div
                            key={`item-${index}`}
                            className="flex items-center justify-between gap-3 text-[11px]"
                          >
                            <span className="flex items-center gap-1 font-semibold" style={{ color: entry.color }}>
                              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                              {entry.name}:
                            </span>
                            <span className="font-black text-slate-900">
                              {formatVND(Number(entry.value))}/quả
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={28}
                iconType="circle"
                wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
              />
              {shuttleNames.map((name, idx) => (
                <Line
                  key={name}
                  type="monotone"
                  dataKey={name}
                  name={name}
                  stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: LINE_COLORS[idx % LINE_COLORS.length] }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <div className="h-44 bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center p-4 text-center">
          <Package className="w-8 h-8 text-slate-300 mb-1" />
          <p className="text-xs font-bold text-slate-600">
            Chưa có phiếu nhập cầu nào
          </p>
          <p className="text-[11px] text-slate-400">
            Không phát sinh đợt nhập kho trong khoảng thời gian đã chọn.
          </p>
        </div>
      )}
    </div>
  );
};
