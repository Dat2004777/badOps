import { TimeRangeFilter } from '@/types';

export function navigateDate(
  currentDate: Date,
  filter: TimeRangeFilter,
  direction: 'prev' | 'next'
): Date {
  const d = new Date(currentDate);
  const factor = direction === 'next' ? 1 : -1;

  switch (filter) {
    case 'day':
      d.setDate(d.getDate() + factor);
      break;
    case 'week':
      d.setDate(d.getDate() + factor * 7);
      break;
    case 'month':
      d.setMonth(d.getMonth() + factor);
      break;
    case 'year':
      d.setFullYear(d.getFullYear() + factor);
      break;
    case 'all':
    default:
      break;
  }

  return d;
}

export function formatPeriodLabel(currentDate: Date, filter: TimeRangeFilter): string {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const date = currentDate.getDate();

  const pad = (n: number) => String(n).padStart(2, '0');

  switch (filter) {
    case 'day': {
      const now = new Date();
      const isToday =
        now.getFullYear() === year && now.getMonth() === month && now.getDate() === date;
      const dayNames = ['Chủ Nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];
      const dayName = dayNames[currentDate.getDay()];
      const formatted = `${pad(date)}/${pad(month + 1)}/${year}`;
      return isToday ? `Hôm nay (${formatted})` : `${dayName}, ${formatted}`;
    }

    case 'week': {
      // Thứ 2 đến CN
      const day = currentDate.getDay();
      const diffToMonday = day === 0 ? -6 : 1 - day;
      const monday = new Date(year, month, date + diffToMonday);
      const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

      return `${pad(monday.getDate())}/${pad(monday.getMonth() + 1)} - ${pad(sunday.getDate())}/${pad(
        sunday.getMonth() + 1
      )}/${sunday.getFullYear()}`;
    }

    case 'month': {
      return `Tháng ${month + 1}, ${year}`;
    }

    case 'year': {
      return `Năm ${year}`;
    }

    case 'all':
    default:
      return 'Toàn bộ dữ liệu lũy kế';
  }
}

export function isCurrentPeriod(currentDate: Date, filter: TimeRangeFilter): boolean {
  const now = new Date();
  const curY = currentDate.getFullYear();
  const curM = currentDate.getMonth();
  const curD = currentDate.getDate();

  const nowY = now.getFullYear();
  const nowM = now.getMonth();
  const nowD = now.getDate();

  switch (filter) {
    case 'day':
      return curY === nowY && curM === nowM && curD === nowD;
    case 'week': {
      const day = currentDate.getDay();
      const diffM = day === 0 ? -6 : 1 - day;
      const m1 = new Date(curY, curM, curD + diffM, 0, 0, 0, 0).getTime();
      const s1 = new Date(curY, curM, curD + diffM + 6, 23, 59, 59, 999).getTime();
      const nowTime = now.getTime();
      return nowTime >= m1 && nowTime <= s1;
    }
    case 'month':
      return curY === nowY && curM === nowM;
    case 'year':
      return curY === nowY;
    case 'all':
    default:
      return true;
  }
}
