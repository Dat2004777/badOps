import React, { useState, useEffect } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Layers,
  Package,
  Users,
  Wifi,
  Battery,
  Smartphone,
  Maximize2,
  Minimize2,
  ChevronLeft,
  Plus,
  RefreshCw,
  ExternalLink,
  Activity,
} from "lucide-react";
import { useCourts } from "../../hooks/useCourts";
import { useShuttles } from "../../hooks/useShuttles";
import { useMembers } from "../../hooks/useMembers";

export const IPhoneLayout: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Mode: framed (looks like iPhone 16 on desktop) or fullscreen (responsive mobile)
  const [isFramed, setIsFramed] = useState(true);

  // Live time for iPhone status bar
  const [currentTime, setCurrentTime] = useState("");
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Fetch counts for badges
  const { data: courts = [], isError: courtsError, refetch: refetchCourts } = useCourts();
  const { data: shuttles = [], isError: shuttlesError, refetch: refetchShuttles } = useShuttles();
  const { data: members = [], isError: membersError, refetch: refetchMembers } = useMembers();

  const isBackendConnected = !courtsError && !shuttlesError && !membersError;

  const handleRefreshAll = () => {
    refetchCourts();
    refetchShuttles();
    refetchMembers();
  };

  // Determine current screen title & actions
  const getHeaderInfo = () => {
    switch (location.pathname) {
      case "/courts":
        return {
          title: "Quản lý Sân",
          subtitle: "Danh sách sân & giá thuê",
          actionAddPath: "/courts?action=new",
          canGoBack: true,
        };
      case "/shuttles":
        return {
          title: "Kho Cầu Lông",
          subtitle: "Quản lý số lượng & giá",
          actionAddPath: "/shuttles?action=new",
          canGoBack: true,
        };
      case "/members":
        return {
          title: "Thành viên",
          subtitle: "Danh sách người chơi",
          actionAddPath: "/members?action=new",
          canGoBack: true,
        };
      case "/":
      default:
        return {
          title: "BadOps Mobile",
          subtitle: "Trung tâm quản lý & kiểm thử",
          actionAddPath: null,
          canGoBack: false,
        };
    }
  };

  const headerInfo = getHeaderInfo();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center justify-center p-0 md:p-6 select-none">
      {/* Top Floating Control Bar (Desktop Only) */}
      <aside aria-label="Khung điều khiển" className="hidden md:flex items-center justify-between w-full max-w-107.5 mb-3 px-3 py-2 bg-neutral-900/90 border border-neutral-800/80 rounded-2xl backdrop-blur-md text-xs text-neutral-400 shadow-xl">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 font-medium text-neutral-200">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span>iPhone 16 Pro View</span>
          </div>
          <span className="text-neutral-600">•</span>
          <div className="flex items-center gap-1">
            <span
              className={`w-2 h-2 rounded-full ${
                isBackendConnected ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
              }`}
            />
            <span className={isBackendConnected ? "text-emerald-400" : "text-amber-400"}>
              {isBackendConnected ? "BE Online" : "BE Offline / 5000"}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={handleRefreshAll}
            title="Tải lại dữ liệu từ BE"
            className="p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
          <a
            href="http://localhost:5000/docs"
            target="_blank"
            rel="noreferrer"
            title="Mở Swagger Docs BE"
            className="p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-400 hover:text-white transition-colors flex items-center gap-1"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            onClick={() => setIsFramed(!isFramed)}
            title={isFramed ? "Mở rộng toàn màn hình" : "Chế độ khung iPhone"}
            className="p-1.5 hover:bg-neutral-800 rounded-lg text-neutral-300 hover:text-white transition-colors"
          >
            {isFramed ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </aside>

      {/* Main iPhone Device Outer Shell */}
      <div
        className={`relative transition-all duration-300 flex flex-col bg-black overflow-hidden ${
          isFramed
            ? "w-full md:w-102.5 md:h-215 md:rounded-[52px] md:border-10 md:border-neutral-800 md:ring-1 md:ring-neutral-700/60 md:shadow-[0_25px_70px_-15px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.08)] h-screen"
            : "w-full max-w-lg h-screen rounded-none border-0"
        }`}
      >
        {/* Hardware side button accents (Visual only on desktop framed mode) */}
        {isFramed && (
          <>
            {/* Left Action & Volume Buttons */}
            <div className="hidden md:block absolute -left-3.5 top-27.5 w-1 h-6.5 bg-neutral-700 rounded-l-sm" />
            <div className="hidden md:block absolute -left-3.5 top-38.75 w-1 h-12 bg-neutral-700 rounded-l-sm" />
            <div className="hidden md:block absolute -left-3.5 top-53.75 w-1 h-12 bg-neutral-700 rounded-l-sm" />
            {/* Right Power Button */}
            <div className="hidden md:block absolute -right-3.5 top-42.5 w-1 h-17 bg-neutral-700 rounded-r-sm" />
          </>
        )}

        {/* ================= iOS STATUS BAR ================= */}
        <header className="relative z-30 pt-3 px-7 pb-1 flex items-center justify-between text-white font-medium text-xs tracking-tight select-none">
          {/* Status Left: Live Clock */}
          <span className="font-semibold text-[14px] tracking-tight text-neutral-100 pl-1">
            {currentTime || "09:41"}
          </span>

          {/* Center: Dynamic Island */}
          <div className="absolute left-1/2 -translate-x-1/2 top-2.5 bg-black w-29 h-7 rounded-full border border-neutral-800/80 flex items-center justify-between px-2.5 shadow-inner">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-neutral-900 border border-neutral-700/40 flex items-center justify-center">
                <span className="w-1 h-1 rounded-full bg-blue-900/60" />
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Activity className="w-3 h-3 text-emerald-400 animate-pulse" />
            </div>
          </div>

          {/* Status Right: Connectivity Icons */}
          <div className="flex items-center gap-1.5 text-neutral-200 pr-1">
            <span className="text-[11px] font-bold">5G</span>
            <Wifi className="w-3.5 h-3.5" />
            <div className="flex items-center gap-0.5">
              <Battery className="w-5 h-3.5 fill-current text-white" />
            </div>
          </div>
        </header>

        {/* ================= iOS TOP NAVIGATION BAR ================= */}
        <div className="relative z-20 px-4 pt-2 pb-2.5 bg-neutral-950/80 backdrop-blur-xl border-b border-neutral-900 flex items-center justify-between">
          <div className="flex items-center gap-1">
            {headerInfo.canGoBack ? (
              <button
                onClick={() => navigate("/")}
                className="flex items-center text-emerald-400 hover:text-emerald-300 font-medium text-sm -ml-1 py-1 pr-2 transition-colors active:opacity-60"
              >
                <ChevronLeft className="w-5 h-5" />
                <span>Tổng quan</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-linear-to-tr from-emerald-500 to-teal-400 flex items-center justify-center shadow-md shadow-emerald-500/20 text-black font-black text-sm">
                  🏸
                </div>
                <div>
                  <h1 className="text-sm font-bold text-neutral-100 leading-none">
                    badOps Native
                  </h1>
                  <span className="text-[10px] text-neutral-500">v1.0 • Badminton Ops</span>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {headerInfo.actionAddPath && (
              <button
                onClick={() => navigate(headerInfo.actionAddPath!)}
                className="w-8 h-8 rounded-full bg-emerald-500/15 hover:bg-emerald-500/25 active:scale-95 border border-emerald-500/30 flex items-center justify-center text-emerald-400 transition-all"
                title="Thêm mới"
              >
                <Plus className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={handleRefreshAll}
              className="w-8 h-8 rounded-full bg-neutral-900 hover:bg-neutral-800 active:scale-95 border border-neutral-800 flex items-center justify-center text-neutral-400 hover:text-neutral-200 transition-all"
              title="Làm mới"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* ================= SCROLLABLE CONTENT AREA (OUTLET) ================= */}
        <main className="flex-1 overflow-y-auto bg-neutral-950 pb-24 px-4 pt-3 scrollbar-none">
          <Outlet />
        </main>

        {/* ================= iOS BOTTOM TAB BAR ================= */}
        <nav aria-label="Điều hướng chính" className="absolute bottom-0 left-0 right-0 z-30 bg-neutral-950/90 backdrop-blur-2xl border-t border-neutral-900 pt-2 pb-1 px-3">
          <div className="flex items-center justify-around">
            {/* Tab: Dashboard / Tổng quan */}
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 active:scale-90 ${
                  isActive ? "text-emerald-400" : "text-neutral-400 hover:text-neutral-200"
                }`
              }
            >
              <LayoutDashboard className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] font-medium tracking-tight">Tổng quan</span>
            </NavLink>

            {/* Tab: Sân Cầu Lông */}
            <NavLink
              to="/courts"
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 active:scale-90 ${
                  isActive ? "text-emerald-400" : "text-neutral-400 hover:text-neutral-200"
                }`
              }
            >
              <div className="relative">
                <Layers className="w-5 h-5 mb-0.5" />
                {courts.length > 0 && (
                  <span className="absolute -top-1 -right-2 bg-emerald-500 text-black text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-3.75 text-center shadow-sm">
                    {courts.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium tracking-tight">Sân</span>
            </NavLink>

            {/* Tab: Kho Cầu */}
            <NavLink
              to="/shuttles"
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 active:scale-90 ${
                  isActive ? "text-emerald-400" : "text-neutral-400 hover:text-neutral-200"
                }`
              }
            >
              <div className="relative">
                <Package className="w-5 h-5 mb-0.5" />
                {shuttles.length > 0 && (
                  <span className="absolute -top-1 -right-2 bg-emerald-500 text-black text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-3.75 text-center shadow-sm">
                    {shuttles.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium tracking-tight">Cầu</span>
            </NavLink>

            {/* Tab: Thành viên */}
            <NavLink
              to="/members"
              className={({ isActive }) =>
                `relative flex flex-col items-center justify-center py-1 px-3 rounded-xl transition-all duration-150 active:scale-90 ${
                  isActive ? "text-emerald-400" : "text-neutral-400 hover:text-neutral-200"
                }`
              }
            >
              <div className="relative">
                <Users className="w-5 h-5 mb-0.5" />
                {members.length > 0 && (
                  <span className="absolute -top-1 -right-2 bg-emerald-500 text-black text-[9px] font-bold px-1.5 py-0.2 rounded-full min-w-3.75 text-center shadow-sm">
                    {members.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-medium tracking-tight">Thành viên</span>
            </NavLink>
          </div>

          {/* ================= iOS HOME INDICATOR BAR ================= */}
          <div className="pt-2 pb-1 flex justify-center">
            <div className="w-32 h-1 bg-neutral-600/60 rounded-full" />
          </div>
        </nav>
      </div>
    </div>
  );
};
