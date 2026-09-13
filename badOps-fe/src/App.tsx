import { useState } from "react";
import { Navbar } from "./components/layout/Navbar";
import type { ActiveTab } from "./components/layout/Navbar";
import { StatsHeader } from "./components/layout/StatsHeader";
import { CourtList } from "./components/court/CourtList";
import { ShuttleList } from "./components/shuttle/ShuttleList";
import { MemberList } from "./components/member/MemberList";
import { useCourts } from "./hooks/useCourts";
import { useShuttles } from "./hooks/useShuttles";
import { useMembers } from "./hooks/useMembers";

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("courts");

  const { data: courts = [] } = useCourts();
  const { data: shuttles = [] } = useShuttles();
  const { data: members = [] } = useMembers();

  // Computed summary values for quick stats
  const activeCourts = courts.filter((c) => c.status === "IN_USE").length;
  const totalShuttleStock = shuttles.reduce((sum, s) => sum + (s.remainingQuantity || 0), 0);
  const totalShuttleCostValue = shuttles.reduce(
    (sum, s) => sum + (s.remainingQuantity || 0) * (s.pieceCostPrice || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-black">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        courtCount={courts.length}
        shuttleCount={shuttles.length}
        memberCount={members.length}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Real-time stats summary */}
        <StatsHeader
          totalCourts={courts.length}
          activeCourts={activeCourts}
          totalShuttleStock={totalShuttleStock}
          totalShuttleCostValue={totalShuttleCostValue}
          totalMembers={members.length}
        />

        {/* Tab content views */}
        <div className="pt-2">
          {activeTab === "courts" && <CourtList />}
          {activeTab === "shuttles" && <ShuttleList />}
          {activeTab === "members" && <MemberList />}
        </div>
      </main>

      <footer className="border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
        <p>
          BadmiOps Frontend • Xây dựng với React, TypeScript, Vite, TanStack Query, React Hook Form, Zod & Tailwind CSS
        </p>
      </footer>
    </div>
  );
};

export default App;
