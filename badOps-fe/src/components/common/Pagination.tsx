import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  pageSize?: number;
  itemName?: string;
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  pageSize,
  itemName = 'mục',
  className,
}) => {
  if (totalPages <= 1 && (!totalItems || totalItems <= (pageSize || 10))) {
    return null;
  }

  // Generate page numbers to display with smart ellipsis
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    if (totalPages <= 5) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) {
        if (!pages.includes(i)) pages.push(i);
      }
      if (currentPage < totalPages - 2) pages.push('...');
      if (!pages.includes(totalPages)) pages.push(totalPages);
    }
    return pages;
  };

  const pages = getPageNumbers();

  return (
    <div
      className={cn(
        "flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-3 pb-1 border-t border-slate-200/80 text-xs",
        className
      )}
    >
      {/* Item count summary */}
      <div className="text-[11px] font-medium text-slate-500 order-2 sm:order-1">
        <span>
          Trang <strong className="text-slate-800 font-black">{currentPage}</strong> /{' '}
          <strong className="text-slate-800 font-bold">{totalPages}</strong>
        </span>
        {totalItems !== undefined && (
          <span className="ml-1 text-slate-400">
            • Tổng <strong className="text-slate-700 font-semibold">{totalItems}</strong> {itemName}
          </span>
        )}
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center gap-1 order-1 sm:order-2">
        {/* Previous Button */}
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage <= 1}
          aria-label="Trang trước"
          className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center transition active:scale-95 border",
            currentPage <= 1
              ? "bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed"
              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm"
          )}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Page Pills */}
        {pages.map((p, idx) => {
          if (p === '...') {
            return (
              <span
                key={`ellipsis-${idx}`}
                className="w-6 text-center text-slate-400 font-bold select-none text-[10px]"
              >
                •••
              </span>
            );
          }

          const pageNum = Number(p);
          const isActive = pageNum === currentPage;

          return (
            <button
              key={`page-${pageNum}`}
              onClick={() => onPageChange(pageNum)}
              className={cn(
                "min-w-[28px] h-7 px-1.5 rounded-lg text-xs font-bold transition active:scale-95 flex items-center justify-center",
                isActive
                  ? "bg-brand-600 text-white shadow-sm font-extrabold ring-1 ring-brand-700/30"
                  : "bg-white hover:bg-slate-50 text-slate-600 border border-slate-200"
              )}
            >
              {pageNum}
            </button>
          );
        })}

        {/* Next Button */}
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages}
          aria-label="Trang sau"
          className={cn(
            "w-7 h-7 rounded-lg flex items-center justify-center transition active:scale-95 border",
            currentPage >= totalPages
              ? "bg-slate-100 border-slate-200 text-slate-300 cursor-not-allowed"
              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-sm"
          )}
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
