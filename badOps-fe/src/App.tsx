import React from 'react';
import { BadOpsProvider, useBadOps } from '@/context/BadOpsContext';
import { Header } from '@/components/common/Header';
import { BottomNav } from '@/components/common/BottomNav';
import { Toast } from '@/components/ui/toast';

// Modules
import { DashboardView } from '@/modules/dashboard/DashboardView';
import { PlaySessionsView } from '@/modules/sessions/PlaySessionsView';
import { PlaySessionDetailModal } from '@/modules/sessions/PlaySessionDetailModal';
import { NewPlaySessionModal } from '@/modules/sessions/NewPlaySessionModal';
import { ShuttlecockView } from '@/modules/shuttles/ShuttlecockView';
import { ShuttleModal } from '@/modules/shuttles/ShuttleModal';
import { NewReceiptModal } from '@/modules/shuttles/NewReceiptModal';
import { CourtsView } from '@/modules/courts/CourtsView';
import { CourtModal } from '@/modules/courts/CourtModal';
import { MembersView } from '@/modules/members/MembersView';
import { MemberModal } from '@/modules/members/MemberModal';

const BadOpsMain: React.FC = () => {
  const { activeTab, toast } = useBadOps();

  return (
    <div className="w-full max-w-md h-screen bg-slate-50 flex flex-col relative overflow-hidden shadow-xl">
      {/* App Header */}
      <Header />

      {/* Main Screens Container */}
      <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 pb-24 space-y-4">
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'booking' && <PlaySessionsView />}
        {activeTab === 'shuttlecock' && <ShuttlecockView />}
        {activeTab === 'court' && <CourtsView />}
        {activeTab === 'members' && <MembersView />}
      </main>

      {/* Bottom Navigation */}
      <BottomNav />

      {/* All Modals */}
      <PlaySessionDetailModal />
      <NewPlaySessionModal />
      <MemberModal />
      <CourtModal />
      <ShuttleModal />
      <NewReceiptModal />

      {/* Toast Notification (Highest z-index & DOM position above all modals) */}
      <Toast message={toast.message} type={toast.type} isVisible={toast.isVisible} />
    </div>
  );
};

export default function App() {
  return (
    <BadOpsProvider>
      <BadOpsMain />
    </BadOpsProvider>
  );
}
