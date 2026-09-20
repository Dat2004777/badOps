import React from "react";
import {
  CalendarDays,
  Archive,
  Users,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type NavTabId = "home" | "shuttles" | "members" | "courts";

interface BottomNavProps {
  activeTab?: NavTabId;
  onTabChange?: (tab: NavTabId) => void;
  waitingPaymentCount?: number;
}

interface NavItemConfig {
  id: NavTabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab = "home",
  onTabChange,
  waitingPaymentCount = 0,
}) => {
  const navItems: NavItemConfig[] = [
    {
      id: "home",
      label: "Lịch Sân",
      icon: CalendarDays,
      badge: waitingPaymentCount > 0 ? waitingPaymentCount : undefined,
    },
    {
      id: "shuttles",
      label: "Kho Cầu",
      icon: Archive,
    },
    {
      id: "members",
      label: "Thành Viên",
      icon: Users,
    },
    {
      id: "courts",
      label: "Sân Đấu",
      icon: LayoutDashboard,
    },
  ];

  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t border-slate-200 shadow-[0_-4px_12px_rgba(0,0,0,0.04)] safe-bottom"
    >
      <div className="mx-auto max-w-md flex items-center justify-around px-2 py-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange && onTabChange(item.id)}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center py-1.5 text-center transition-all duration-200 active:scale-95",
                isActive ? "text-sky-600 font-bold" : "text-slate-500 hover:text-slate-800"
              )}
            >
              <div className="relative">
                <Icon
                  className={cn(
                    "h-5 w-5 transition-transform",
                    isActive && "scale-110 text-sky-600"
                  )}
                />
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-purple-600 px-1 text-[9px] font-bold text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="mt-1 text-[11px] tracking-tight font-medium">
                {item.label}
              </span>

              {/* Active subtle pill underneath */}
              {isActive && (
                <span className="mt-0.5 h-0.5 w-6 rounded-full bg-sky-600" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
