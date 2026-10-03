import { SessionStatus, StatusMeta } from '@/types';

export function formatVND(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return '0đ';
  return `${val.toLocaleString('vi-VN')}đ`;
}

export function formatNumberVN(val: number | null | undefined): string {
  if (val === null || val === undefined || isNaN(val)) return '0';
  return val.toLocaleString('vi-VN');
}

export function cleanNumber(val: string | number | undefined | null): number {
  if (val === null || val === undefined) return 0;
  if (typeof val === 'number') return isNaN(val) ? 0 : val;
  const digits = val.replace(/[^\d]/g, '');
  return digits ? parseInt(digits, 10) : 0;
}

export function formatTimeRange(startStr: string, endStr: string): string {
  try {
    const start = new Date(startStr);
    const end = new Date(endStr);
    const sHours = String(start.getHours()).padStart(2, '0');
    const sMins = String(start.getMinutes()).padStart(2, '0');
    const eHours = String(end.getHours()).padStart(2, '0');
    const eMins = String(end.getMinutes()).padStart(2, '0');
    return `${sHours}:${sMins} - ${eHours}:${eMins}`;
  } catch {
    return '18:00 - 20:00';
  }
}

export function formatDateOnly(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export function formatDateDisplay(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const today = new Date();
    if (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    ) {
      return 'Hôm nay';
    }
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}/${d.getFullYear()}`;
  } catch {
    return 'Hôm nay';
  }
}

export function formatCurrentDateHeader(): string {
  const now = new Date();
  const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  return `${days[now.getDay()]}, ${now.getDate()} Thg ${now.getMonth() + 1}, ${now.getFullYear()}`;
}

export function getStatusMeta(status: SessionStatus): StatusMeta {
  const map: Record<SessionStatus, StatusMeta> = {
    UPCOMING: {
      label: 'Sắp tới',
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-200',
      dotColor: 'bg-slate-400',
    },
    READY: {
      label: 'Sẵn sàng',
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      dotColor: 'bg-blue-500',
    },
    IN_PROGRESS: {
      label: 'Đang đánh',
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      dotColor: 'bg-amber-500',
    },
    WAITING_PAYMENT: {
      label: 'Chờ thanh toán',
      bg: 'bg-orange-50',
      text: 'text-orange-800',
      border: 'border-orange-200',
      dotColor: 'bg-orange-500',
    },
    COMPLETED: {
      label: 'Đã xong',
      bg: 'bg-emerald-50',
      text: 'text-brand-700',
      border: 'border-brand-200',
      dotColor: 'bg-emerald-500',
    },
    CANCELLED: {
      label: 'Đã hủy',
      bg: 'bg-rose-50',
      text: 'text-rose-700',
      border: 'border-rose-200',
      dotColor: 'bg-rose-500',
    },
  };
  return map[status] || {
    label: status,
    bg: 'bg-slate-100',
    text: 'text-slate-600',
    border: 'border-slate-200',
    dotColor: 'bg-slate-400',
  };
}

export function calculateDurationHours(startIso: string, endIso: string): number {
  try {
    const s = new Date(startIso);
    const e = new Date(endIso);
    const sHours = s.getHours() + s.getMinutes() / 60;
    const eHours = e.getHours() + e.getMinutes() / 60;
    let dur = eHours - sHours;
    if (dur <= 0) dur = 2;
    return dur;
  } catch {
    return 2;
  }
}
