export interface MonthKey {
  year: number;
  month: number; // 1-12
}

export const CHART_COLORS = [
  '#4f46e5',
  '#0f766e',
  '#d97706',
  '#e11d48',
  '#0284c7',
  '#7c3aed',
  '#059669',
  '#db2777',
  '#ea580c',
  '#334155',
];

// Backend không lưu tiền tệ, toàn bộ số tiền hiển thị theo VND.
export function formatMoney(value: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatSignedMoney(value: number, type: 0 | 1) {
  const amount = formatMoney(value);
  return type === 1 ? `+${amount}` : `−${amount}`;
}

export function formatPercent(value: number) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function currentMonthKey(anchor = new Date()): MonthKey {
  return { year: anchor.getFullYear(), month: anchor.getMonth() + 1 };
}

export function shiftMonth(key: MonthKey, delta: number): MonthKey {
  const date = new Date(key.year, key.month - 1 + delta, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export function monthLabel(key: MonthKey) {
  return new Date(key.year, key.month - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function monthShortLabel(key: MonthKey) {
  return new Date(key.year, key.month - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

// Khoảng ngày của cả tháng, dùng cho bộ lọc (endDate bao gồm cả ngày cuối).
export function monthRange(key: MonthKey) {
  const pad = (n: number) => String(n).padStart(2, '0');
  const lastDay = new Date(key.year, key.month, 0).getDate();
  return {
    startDate: `${key.year}-${pad(key.month)}-01`,
    endDate: `${key.year}-${pad(key.month)}-${pad(lastDay)}`,
  };
}

export function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function initials(name: string) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '');
  return letters.join('') || 'M';
}

export function greeting(name: string, anchor = new Date()) {
  const hour = anchor.getHours();
  const salutation = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const first = name.trim().split(' ')[0] || 'there';
  return `${salutation}, ${first}`;
}
