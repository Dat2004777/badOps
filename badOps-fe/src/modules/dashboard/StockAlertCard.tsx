import React from "react";
import { StockSummaryAlert } from "@/types";
import { useBadOps } from "@/context/BadOpsContext";
import { cn } from "@/lib/utils";

interface StockAlertCardProps {
  stockSummary?: StockSummaryAlert;
}

export const StockAlertCard: React.FC<StockAlertCardProps> = ({
  stockSummary,
}) => {
  const { setActiveTab } = useBadOps();

  const totalPieces = stockSummary?.totalPieces ?? 0;
  const estimatedTubes =
    stockSummary?.totalTubes ?? Number((totalPieces / 12).toFixed(1));
  const TARGET_STOCK = 48; // 48 quả chuẩn
  const percentage = Math.min(
    100,
    Math.round((totalPieces / TARGET_STOCK) * 100),
  );

  const alertLevel =
    stockSummary?.alertLevel ??
    (totalPieces <= 12 ? "danger" : totalPieces <= 24 ? "warning" : "normal");

  // Background and bar color based on alert level
  let bgGradient = "from-teal-800 to-emerald-900";
  let barColor = "bg-emerald-400";

  if (alertLevel === "danger") {
    bgGradient = "from-rose-800 via-rose-900 to-red-950";
    barColor = "bg-rose-400";
  } else if (alertLevel === "warning") {
    bgGradient = "from-amber-700 via-amber-800 to-yellow-900";
    barColor = "bg-amber-400";
  }

  return (
    <div
      onClick={() => setActiveTab("shuttlecock")}
      className={cn(
        "cursor-pointer text-white p-4 rounded-2xl shadow-sm transition transform hover:scale-[1.01] active:scale-[0.99] relative overflow-hidden bg-gradient-to-r",
        bgGradient,
      )}
    >
      <div className="flex justify-between items-start gap-2">
        <div>
          <span className="text-[11px] uppercase tracking-wider text-emerald-200/90 font-bold">
            Tồn kho cầu hiện tại
          </span>
          <h3 className="text-2xl font-black mt-0.5 tracking-tight flex items-baseline gap-1.5">
            {totalPieces} Quả
            <span className="text-xs font-normal text-white/80">
              (~{estimatedTubes} ống)
            </span>
          </h3>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-white/20 h-2 rounded-full mt-3 overflow-hidden">
        <div
          className={cn(
            "h-full rounded-full transition-all duration-500",
            barColor,
          )}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
