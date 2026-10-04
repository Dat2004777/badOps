import React from 'react';
import { LayoutDashboard, Calendar, Feather, LayoutGrid, Users } from 'lucide-react';
import { useBadOps } from '@/context/BadOpsContext';
import { MainTabType } from '@/types';
import { cn } from '@/lib/utils';

interface NavItem {
  id: MainTabType;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'booking', label: 'Đặt Lịch', icon: Calendar },
  { id: 'shuttlecock', label: 'Cầu', icon: Feather },
  { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { id: 'court', label: 'Sân', icon: LayoutGrid },
  { id: 'members', label: 'Thành Viên', icon: Users },
];

export const BottomNav: React.FC = () => {
  const { activeTab, setActiveTab } = useBadOps();

  return (
    <nav className="absolute bottom-0 left-0 right-0 h-[68px] bg-white border-t border-slate-200/80 px-1.5 grid grid-cols-5 items-center z-30 shadow-nav">
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = activeTab === item.id;

        return (
          <button
            key={item.id}
            id={`bottom-nav-${item.id}`}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full py-1 px-0.5 rounded-xl flex flex-col items-center justify-center transition active:scale-95",
              isActive
                ? "text-brand-600 font-bold"
                : "text-slate-400 hover:text-brand-600 hover:bg-slate-50/80 font-medium"
            )}
          >
            <Icon className={cn("w-5 h-5 mb-0.5 shrink-0", isActive ? "stroke-[2.5]" : "stroke-2")} />
            <span className="text-[10.5px] leading-tight truncate max-w-full text-center">
              {item.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
};
