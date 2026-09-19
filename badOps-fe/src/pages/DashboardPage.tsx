import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Layers,
  Package,
  Users,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Server,
  AlertTriangle,
  TrendingUp,
  Clock,
} from "lucide-react";
import { useCourts } from "../hooks/useCourts";
import { useShuttles } from "../hooks/useShuttles";
import { useMembers } from "../hooks/useMembers";
import { formatVND } from "../lib/utils";

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();

  const { data: courts = [], isLoading: loadingCourts, isError: errorCourts } = useCourts();
  const { data: shuttles = [], isLoading: loadingShuttles, isError: errorShuttles } = useShuttles();
  const { data: members = [], isLoading: loadingMembers, isError: errorMembers } = useMembers();

  const activeCourts = courts.filter((c) => c.status === "IN_USE").length;
  const totalShuttleStock = shuttles.reduce((acc, s) => acc + (s.remainingQuantity || 0), 0);
  const totalShuttleCostValue = shuttles.reduce(
    (acc, s) => acc + (s.remainingQuantity || 0) * (s.pieceCostPrice || 0),
    0
  );
  const lowStockShuttles = shuttles.filter((s) => (s.remainingQuantity || 0) <= 12);

  const hasAnyError = errorCourts || errorShuttles || errorMembers;

  return (
    <div className="space-y-4 text-neutral-100">
      {/* iOS Greeting & Welcome */}
      <div className="px-1 pt-1">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
              <span>Xin chào</span>
              <Sparkles className="w-4 h-4 text-emerald-400" />
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Bảng điều khiển & kiểm thử hệ thống BadOps
            </p>
          </div>
          <div className="flex items-center gap-1 px-2 py-1 bg-neutral-900 border border-neutral-800 rounded-full text-[11px] text-neutral-400">
            <Clock className="w-3 h-3 text-neutral-500" />
            <span>Hôm nay</span>
          </div>
        </div>
      </div>

      {/* Backend Health Check Alert if error */}
      {hasAnyError && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-start gap-2.5 text-xs text-rose-300">
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold text-rose-200">Không kết nối được Backend</p>
            <p className="text-[11px] text-rose-300/80 mt-0.5">
              Đảm bảo máy chủ Backend đang chạy tại <code className="bg-rose-950 px-1 rounded">http://localhost:5000</code>.
            </p>
          </div>
        </div>
      )}

      {/* iOS Inset Widgets Grid (2x2) */}
      <div className="grid grid-cols-2 gap-2.5">
        {/* Widget 1: Sân hoạt động */}
        <button
          onClick={() => navigate("/courts")}
          className="p-3.5 bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-neutral-800/80 rounded-2xl flex flex-col justify-between text-left transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Layers className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
              Sân
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-white">
              {loadingCourts ? "..." : `${activeCourts}/${courts.length}`}
            </div>
            <div className="text-[11px] text-neutral-400 flex items-center justify-between mt-0.5">
              <span>Đang hoạt động</span>
              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-emerald-400" />
            </div>
          </div>
        </button>

        {/* Widget 2: Tồn kho Cầu */}
        <button
          onClick={() => navigate("/shuttles")}
          className="p-3.5 bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-neutral-800/80 rounded-2xl flex flex-col justify-between text-left transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-8 h-8 rounded-xl bg-teal-500/15 border border-teal-500/30 flex items-center justify-center text-teal-400">
              <Package className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
              Kho cầu
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-white">
              {loadingShuttles ? "..." : `${totalShuttleStock}`}
              <span className="text-xs font-normal text-neutral-400 ml-1">quả</span>
            </div>
            <div className="text-[11px] text-neutral-400 flex items-center justify-between mt-0.5">
              <span>{shuttles.length} loại cầu</span>
              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-teal-400" />
            </div>
          </div>
        </button>

        {/* Widget 3: Thành viên */}
        <button
          onClick={() => navigate("/members")}
          className="p-3.5 bg-neutral-900/90 hover:bg-neutral-850 active:scale-[0.98] border border-neutral-800/80 rounded-2xl flex flex-col justify-between text-left transition-all group"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
              <Users className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
              Hội viên
            </span>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold tracking-tight text-white">
              {loadingMembers ? "..." : members.length}
              <span className="text-xs font-normal text-neutral-400 ml-1">người</span>
            </div>
            <div className="text-[11px] text-neutral-400 flex items-center justify-between mt-0.5">
              <span>Danh bạ người chơi</span>
              <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity text-blue-400" />
            </div>
          </div>
        </button>

        {/* Widget 4: Giá trị tồn kho cầu */}
        <div className="p-3.5 bg-neutral-900/90 border border-neutral-800/80 rounded-2xl flex flex-col justify-between text-left">
          <div className="flex items-center justify-between w-full">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-neutral-800 text-neutral-400">
              Tồn vốn
            </span>
          </div>
          <div className="mt-3">
            <div className="text-base font-bold tracking-tight text-white truncate">
              {formatVND(totalShuttleCostValue)}
            </div>
            <div className="text-[11px] text-neutral-400 mt-0.5">
              Giá trị tồn dự tính
            </div>
          </div>
        </div>
      </div>

      {/* Low stock warning banner if any */}
      {lowStockShuttles.length > 0 && (
        <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 font-bold">⚠️</span>
            <span className="text-neutral-300">
              Có <strong className="text-amber-300">{lowStockShuttles.length}</strong> loại cầu sắp hết (&le; 1 ống)
            </span>
          </div>
          <button
            onClick={() => navigate("/shuttles")}
            className="text-amber-400 hover:text-amber-300 font-medium text-[11px] flex items-center gap-0.5"
          >
            Xem <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* iOS Inset Grouped Section: Quick Actions / Test Modules */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-2">
          Thao tác nhanh
        </span>
        <div className="bg-neutral-900/90 border border-neutral-800/80 rounded-2xl divide-y divide-neutral-800/60 overflow-hidden shadow-sm">
          {/* Action 1: Thêm sân mới */}
          <button
            onClick={() => navigate("/courts?action=new")}
            className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-neutral-800/50 active:bg-neutral-800 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-200">Thêm sân cầu lông</p>
                <p className="text-[11px] text-neutral-500">Tạo mới sân & thiết lập giá mỗi giờ</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-500" />
          </button>

          {/* Action 2: Thêm loại cầu */}
          <button
            onClick={() => navigate("/shuttles?action=new")}
            className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-neutral-800/50 active:bg-neutral-800 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-200">Thêm loại cầu mới</p>
                <p className="text-[11px] text-neutral-500">Khai báo mã cầu, quy cách và đơn giá</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-500" />
          </button>

          {/* Action 3: Thêm thành viên */}
          <button
            onClick={() => navigate("/members?action=new")}
            className="w-full px-3.5 py-3 flex items-center justify-between hover:bg-neutral-800/50 active:bg-neutral-800 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
                <PlusCircle className="w-4 h-4" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-200">Thêm thành viên mới</p>
                <p className="text-[11px] text-neutral-500">Đăng ký người chơi tham gia nhóm</p>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-neutral-500" />
          </button>
        </div>
      </div>

      {/* Backend API Endpoints Test Status */}
      <div className="space-y-1.5 pt-1">
        <span className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider px-2">
          Thông tin API Backend
        </span>
        <div className="bg-neutral-900/60 border border-neutral-800/80 rounded-2xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-neutral-400 flex items-center gap-1.5">
              <Server className="w-3.5 h-3.5 text-neutral-400" />
              Base URL
            </span>
            <span className="font-mono text-[11px] text-neutral-300">http://localhost:5000/api</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 pt-1 text-[11px]">
            <div className="px-2 py-1 bg-neutral-950 rounded-lg text-center border border-neutral-800/60">
              <span className="text-neutral-400">/courts: </span>
              <strong className={errorCourts ? "text-rose-400" : "text-emerald-400"}>
                {errorCourts ? "ERR" : "200 OK"}
              </strong>
            </div>
            <div className="px-2 py-1 bg-neutral-950 rounded-lg text-center border border-neutral-800/60">
              <span className="text-neutral-400">/shuttles: </span>
              <strong className={errorShuttles ? "text-rose-400" : "text-emerald-400"}>
                {errorShuttles ? "ERR" : "200 OK"}
              </strong>
            </div>
            <div className="px-2 py-1 bg-neutral-950 rounded-lg text-center border border-neutral-800/60">
              <span className="text-neutral-400">/members: </span>
              <strong className={errorMembers ? "text-rose-400" : "text-emerald-400"}>
                {errorMembers ? "ERR" : "200 OK"}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
