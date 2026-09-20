import React, { useState } from "react";
import {
  Zap,
  RotateCw,
  Plus,
  Inbox,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Database,
} from "lucide-react";
import { usePlaySessions } from "@/hooks/usePlaySessions";
import { StatusMetricsChart } from "@/components/home/StatusMetricsChart";
import { SessionCard } from "@/components/home/SessionCard";
import { PaymentDrawer } from "@/components/home/PaymentDrawer";
import { CreateSessionModal } from "@/components/home/CreateSessionModal";
import { BottomNav, NavTabId } from "@/components/BottomNav";
import { MembersPage } from "@/pages/MembersPage";
import { CourtsPage } from "@/pages/CourtsPage";
import { ShuttlesPage } from "@/pages/ShuttlesPage";
import { getVietnameseHeaderDate, cn } from "@/lib/utils";
import { seedDemoData } from "@/lib/seedDemoData";

export const Home: React.FC = () => {
  const {
    filteredSessions,
    metrics,
    totalSessions,
    selectedStatusFilter,
    activeDrawerSession,
    isLoading,
    isUpdating,
    notice,
    toggleStatusFilter,
    refreshSessions,
    createSession,
    handleCancelSession,
    openPaymentDrawer,
    closePaymentDrawer,
    handleSettlePayment,
    clearNotice,
  } = usePlaySessions();

  const [activeTab, setActiveTab] = useState<NavTabId>("home");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);
  const headerDate = getVietnameseHeaderDate();

  // Find count of WAITING_PAYMENT to badge BottomNav
  const waitingCount =
    metrics.find((m) => m.status === "WAITING_PAYMENT")?.count || 0;

  const handleRunSeed = async () => {
    setIsSeeding(true);
    const ok = await seedDemoData();
    setIsSeeding(false);
    if (ok) {
      refreshSessions();
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 antialiased selection:bg-sky-500/20">
      {/* Mobile-first centered shell */}
      <div className="mx-auto max-w-md min-h-screen flex flex-col bg-slate-50 shadow-xl border-x border-slate-200/80 relative pb-24">
        {/* App Sticky Header (Clean White / Blue) */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-4 py-3 safe-top">
          <div className="flex items-center justify-between">
            {/* Logo & App Name */}
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-600 to-blue-500 text-white shadow-xs">
                <Zap className="h-5 w-5 fill-current" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black tracking-tight text-slate-900">
                    bad<span className="text-sky-600">Ops</span>
                  </span>
                  <span className="rounded-md bg-sky-50 px-1.5 py-0.5 text-[10px] font-bold text-sky-700 border border-sky-200">
                    Club Pro
                  </span>
                </div>
                <p className="text-[11px] font-medium text-slate-500">
                  {headerDate}
                </p>
              </div>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-1.5">
              {activeTab === "home" && (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-sky-700 active:scale-95 transition-all"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Đặt sân</span>
                </button>
              )}

              <button
                type="button"
                onClick={refreshSessions}
                disabled={isLoading}
                title="Làm mới dữ liệu"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 active:scale-95 transition-all"
              >
                <RotateCw
                  className={cn("h-4 w-4", isLoading && "animate-spin text-sky-600")}
                />
              </button>
            </div>
          </div>
        </header>

        {/* Global Feedback Banner */}
        {notice && (
          <div
            className={cn(
              "mx-4 mt-3 flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold shadow-xs transition-all",
              notice.type === "success" &&
                "bg-emerald-50 text-emerald-800 border border-emerald-200",
              notice.type === "error" &&
                "bg-rose-50 text-rose-800 border border-rose-200",
              notice.type === "info" &&
                "bg-sky-50 text-sky-800 border border-sky-200"
            )}
          >
            <div className="flex items-center gap-2">
              {notice.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 text-rose-600 shrink-0" />
              )}
              <span>{notice.text}</span>
            </div>
            <button
              onClick={clearNotice}
              className="text-slate-400 hover:text-slate-700 text-xs ml-2 font-bold"
            >
              &times;
            </button>
          </div>
        )}

        {/* Main Tab Content Switching */}
        <main className="flex-1 px-4 py-4 space-y-4">
          {activeTab === "home" && (
            <>
              {/* 1. Metric Summary Widget */}
              <StatusMetricsChart
                metrics={metrics}
                totalSessions={totalSessions}
                selectedFilter={selectedStatusFilter}
                onSelectFilter={toggleStatusFilter}
              />

              {/* Quick demo seeder prompt if database has 0 items */}
              {totalSessions === 0 && !isLoading && (
                <div className="rounded-2xl border border-sky-200 bg-sky-50/70 p-3.5 text-center space-y-2">
                  <p className="text-xs text-sky-900 font-medium">
                    Hệ thống chưa có dữ liệu buổi chơi. Bạn muốn nạp dữ liệu mẫu ban đầu để trải nghiệm thử không?
                  </p>
                  <button
                    type="button"
                    onClick={handleRunSeed}
                    disabled={isSeeding}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-sky-700 transition-all"
                  >
                    <Database className="h-3.5 w-3.5" />
                    <span>{isSeeding ? "Đang nạp..." : "Nạp dữ liệu mẫu nhanh"}</span>
                  </button>
                </div>
              )}

              {/* Section Title */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-bold tracking-tight text-slate-900">
                    Danh Sách Buổi Chơi
                  </h2>
                  {selectedStatusFilter && (
                    <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      Đang lọc
                    </span>
                  )}
                </div>
                <span className="text-xs text-slate-500">
                  {filteredSessions.length} buổi
                </span>
              </div>

              {/* 2. Danh sách Buổi Chơi (Session Cards) */}
              {isLoading && filteredSessions.length === 0 ? (
                /* Skeleton Loading */
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="animate-pulse rounded-2xl bg-white border border-slate-200 p-4 space-y-3"
                    >
                      <div className="h-4 bg-slate-200 rounded w-1/3" />
                      <div className="h-3 bg-slate-200 rounded w-1/2" />
                      <div className="h-8 bg-slate-200 rounded-xl" />
                    </div>
                  ))}
                </div>
              ) : filteredSessions.length > 0 ? (
                /* Cards List */
                <div className="space-y-3.5">
                  {filteredSessions.map((session) => (
                    <SessionCard
                      key={session.id}
                      session={session}
                      onCancel={handleCancelSession}
                      onOpenPaymentDrawer={openPaymentDrawer}
                      isUpdating={isUpdating}
                    />
                  ))}
                </div>
              ) : (
                /* Empty State */
                <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 mb-3">
                    <Inbox className="h-6 w-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Không tìm thấy buổi chơi nào
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 max-w-xs">
                    {selectedStatusFilter
                      ? "Không có buổi chơi nào thuộc trạng thái này. Hãy nhấp vào ô trạng thái để bỏ lọc."
                      : "Chưa có buổi chơi nào được lên lịch."}
                  </p>
                  {selectedStatusFilter ? (
                    <button
                      type="button"
                      onClick={() => toggleStatusFilter(selectedStatusFilter)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-sky-600" />
                      <span>Xem tất cả buổi chơi</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsCreateModalOpen(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-sky-700 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                      <span>Tạo buổi chơi đầu tiên</span>
                    </button>
                  )}
                </div>
              )}
            </>
          )}

          {/* TAB 2: Kho Cầu */}
          {activeTab === "shuttles" && <ShuttlesPage />}

          {/* TAB 3: Thành Viên */}
          {activeTab === "members" && <MembersPage />}

          {/* TAB 4: Sân Cầu Lông */}
          {activeTab === "courts" && <CourtsPage />}
        </main>

        {/* 3. Drawer Chốt Sổ & Thu Tiền */}
        <PaymentDrawer
          session={activeDrawerSession}
          isOpen={Boolean(activeDrawerSession)}
          onClose={closePaymentDrawer}
          onConfirmSettle={handleSettlePayment}
          isUpdating={isUpdating}
        />

        {/* Modal Tạo Buổi Chơi Mới */}
        <CreateSessionModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={createSession}
          isSubmitting={isUpdating}
        />

        {/* 4. Fixed Native Bottom Navigation (Clean White) */}
        <BottomNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          waitingPaymentCount={waitingCount}
        />
      </div>
    </div>
  );
};

export default Home;
