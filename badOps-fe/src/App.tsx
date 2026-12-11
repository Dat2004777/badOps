  import React, { Suspense, useEffect } from 'react';
  import { BadOpsProvider, useBadOps } from '@/context/BadOpsContext';
  import { Header } from '@/components/common/Header';
  import { BottomNav } from '@/components/common/BottomNav';
  import { Toast } from '@/components/ui/toast';
  import { SignIn, SignedIn, SignedOut, useAuth } from "@clerk/clerk-react";
  import { setAuthTokenGetter } from '@/services/apiClient'; // chỉnh đúng đường dẫn tới file apiClient của bạn

  // Component khởi tạo token cho axios ngay khi vừa đăng nhập
  const AxiosAuthInitializer: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { getToken } = useAuth();

    useEffect(() => {
      setAuthTokenGetter(getToken);
    }, [getToken]);

    return <>{children}</>;
  };

  // Lazy-loaded Views / Pages
  const DashboardView = React.lazy(() =>
    import('@/modules/dashboard/DashboardView').then((m) => ({ default: m.DashboardView }))
  );
  const PlaySessionsView = React.lazy(() =>
    import('@/modules/sessions/PlaySessionsView').then((m) => ({ default: m.PlaySessionsView }))
  );
  const ShuttlecockView = React.lazy(() =>
    import('@/modules/shuttles/ShuttlecockView').then((m) => ({ default: m.ShuttlecockView }))
  );
  const CourtsView = React.lazy(() =>
    import('@/modules/courts/CourtsView').then((m) => ({ default: m.CourtsView }))
  );
  const MembersView = React.lazy(() =>
    import('@/modules/members/MembersView').then((m) => ({ default: m.MembersView }))
  );

  // Lazy-loaded Modals
  const PlaySessionDetailModal = React.lazy(() =>
    import('@/modules/sessions/PlaySessionDetailModal').then((m) => ({ default: m.PlaySessionDetailModal }))
  );
  const NewPlaySessionModal = React.lazy(() =>
    import('@/modules/sessions/NewPlaySessionModal').then((m) => ({ default: m.NewPlaySessionModal }))
  );
  const MemberModal = React.lazy(() =>
    import('@/modules/members/MemberModal').then((m) => ({ default: m.MemberModal }))
  );
  const CourtModal = React.lazy(() =>
    import('@/modules/courts/CourtModal').then((m) => ({ default: m.CourtModal }))
  );
  const ShuttleModal = React.lazy(() =>
    import('@/modules/shuttles/ShuttleModal').then((m) => ({ default: m.ShuttleModal }))
  );
  const NewReceiptModal = React.lazy(() =>
    import('@/modules/shuttles/NewReceiptModal').then((m) => ({ default: m.NewReceiptModal }))
  );
  const StockAuditModal = React.lazy(() =>
    import('@/modules/shuttles/StockAuditModal').then((m) => ({ default: m.StockAuditModal }))
  );

  const ViewFallback: React.FC = () => (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
      <div className="w-8 h-8 border-3 border-emerald-500 border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold text-slate-400">Đang tải...</span>
    </div>
  );

  const BadOpsMain: React.FC = () => {
    const {
      activeTab,
      toast,
      selectedSessionId,
      isNewSessionModalOpen,
      editingMemberId,
      editingCourtId,
      editingShuttleId,
      isNewReceiptModalOpen,
      isStockAuditModalOpen,
    } = useBadOps();

    return (
      <div className="w-full max-w-md h-screen bg-slate-50 flex flex-col relative overflow-hidden shadow-xl">
        {/* App Header */}
        <Header />

        {/* Main Screens Container with Lazy Loading */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 space-y-4">
          <Suspense fallback={<ViewFallback />}>
            {activeTab === 'dashboard' && <DashboardView />}
            {activeTab === 'booking' && <PlaySessionsView />}
            {activeTab === 'shuttlecock' && <ShuttlecockView />}
            {activeTab === 'court' && <CourtsView />}
            {activeTab === 'members' && <MembersView />}
          </Suspense>
        </main>

        {/* Bottom Navigation */}
        <BottomNav />

        {/* Lazy-loaded Modals: only mounted on-demand when open */}
        <Suspense fallback={null}>
          {selectedSessionId !== null && <PlaySessionDetailModal />}
          {isNewSessionModalOpen && <NewPlaySessionModal />}
          {editingMemberId !== null && <MemberModal />}
          {editingCourtId !== null && <CourtModal />}
          {editingShuttleId !== null && <ShuttleModal />}
          {isNewReceiptModalOpen && <NewReceiptModal />}
          {isStockAuditModalOpen && <StockAuditModal />}
        </Suspense>

        {/* Toast Notification (Highest z-index & DOM position above all modals) */}
        <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} />
      </div>
    );
  };

  const isDev = import.meta.env.DEV;

  export default function App() {
    if (isDev) {
      return (
        <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center">
          <BadOpsProvider>
            <BadOpsMain />
          </BadOpsProvider>
        </div>
      );
    }

    return (
      <div className="min-h-screen w-full bg-slate-100 flex items-center justify-center">
        {/* 1. Khi chưa đăng nhập: Hiện khung Sign-in */}
        <SignedOut>
          <div className="w-full max-w-md p-4 flex flex-col items-center gap-3">
            <div className="w-full max-w-[380px] rounded-2xl border border-teal-200 bg-teal-50/90 px-4 py-3 text-xs text-teal-900 shadow-sm">
              <p className="font-bold text-teal-800 mb-1">Thông tin đăng nhập</p>
              <div className="flex items-center justify-between">
                <span>
                  Tài khoản: <code className="font-bold bg-white px-1.5 py-0.5 rounded border border-teal-200">admin</code>
                </span>
                <span>
                  Mật khẩu: <code className="font-bold bg-white px-1.5 py-0.5 rounded border border-teal-200">admin</code>
                </span>
              </div>
            </div>
            <SignIn
              signUpUrl={undefined}
              appearance={{
                elements: {
                  footerAction: "hidden", // Ẩn hoàn toàn dòng đăng ký tài khoản
                },
              }}
            />
          </div>
        </SignedOut>

        {/* 2. Khi đã đăng nhập: Khởi tạo Context và render ứng dụng */}
        <SignedIn>
          <AxiosAuthInitializer>
            <BadOpsProvider>
              <BadOpsMain />
            </BadOpsProvider>
          </AxiosAuthInitializer>
        </SignedIn>
      </div>
    );
  }
