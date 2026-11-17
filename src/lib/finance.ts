import type { CurrencyCode, Transaction, TransactionType, Wallet, WalletType } from '../types';

export type Period = 'month' | 'last' | 'quarter' | 'all';

export function roundMoney(value: number) {
  return Math.round(value * 100) / 100;
}

export function uid(prefix: string) {
  return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
}

export function currencySymbol(currency: CurrencyCode) {
  const part = new Intl.NumberFormat('en-US', { style: 'currency', currency })
    .formatToParts(0)
    .find((item) => item.type === 'currency');
  return part?.value ?? '$';
}

export function formatMoney(value: number, currency: CurrencyCode) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: currency === 'VND' ? 0 : 2,
    maximumFractionDigits: currency === 'VND' ? 0 : 2,
  }).format(value);
}

export function formatSignedMoney(value: number, currency: CurrencyCode, type: TransactionType) {
  const amount = formatMoney(value, currency);
  return type === 'income' ? `+${amount}` : `−${amount}`;
}

export function formatPercent(value: number) {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

export function currentMonth(anchor = new Date()) {
  return `${anchor.getFullYear()}-${String(anchor.getMonth() + 1).padStart(2, '0')}`;
}

export function todayISO(anchor = new Date()) {
  return `${anchor.getFullYear()}-${String(anchor.getMonth() + 1).padStart(2, '0')}-${String(anchor.getDate()).padStart(2, '0')}`;
}

export function shiftMonth(month: string, delta: number) {
  const [year, monthIndex] = month.split('-').map(Number);
  const date = new Date(year, monthIndex - 1 + delta, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function formatMonth(month: string) {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortMonth(month: string) {
  const [year, monthIndex] = month.split('-').map(Number);
  return new Date(year, monthIndex - 1, 1).toLocaleDateString('en-US', { month: 'short' });
}

export function formatDate(iso: string) {
  const [year, month, day] = iso.slice(0, 10).split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function recentMonths(count: number, anchor = new Date()) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date(anchor.getFullYear(), anchor.getMonth() - (count - 1 - index), 1);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return {
      key,
      label: date.toLocaleDateString('en-US', { month: 'short' }),
    };
  });
}

export function inPeriod(date: string, period: Period, month: string) {
  if (period === 'all') return true;
  if (period === 'month') return date.startsWith(month);
  if (period === 'last') return date.startsWith(shiftMonth(month, -1));
  const start = shiftMonth(month, -2);
  return date >= `${start}-01` && date <= `${month}-31`;
}

export function totalsForMonth(transactions: Transaction[], month: string) {
  return transactions.reduce(
    (totals, transaction) => {
      if (!transaction.date.startsWith(month)) return totals;
      totals[transaction.type] = roundMoney(totals[transaction.type] + transaction.amount);
      return totals;
    },
    { income: 0, expense: 0 },
  );
}

export function percentChange(current: number, previous: number) {
  if (previous === 0) return current === 0 ? 0 : 100;
  return ((current - previous) / Math.abs(previous)) * 100;
}

export function spentInCategory(transactions: Transaction[], categoryId: string, month: string) {
  return roundMoney(
    transactions.reduce((sum, transaction) => {
      if (transaction.categoryId !== categoryId || transaction.type !== 'expense') return sum;
      if (!transaction.date.startsWith(month)) return sum;
      return sum + transaction.amount;
    }, 0),
  );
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

const guardedWallets = new Set<WalletType>(['cash', 'ewallet', 'savings']);

export function requiresAvailableFunds(type: WalletType) {
  return guardedWallets.has(type);
}

export function balanceAfterReversal(wallet: Wallet, transaction: Transaction | null) {
  if (!transaction || transaction.walletId !== wallet.id) return wallet.balance;
  const reversal = transaction.type === 'income' ? -transaction.amount : transaction.amount;
  return roundMoney(wallet.balance + reversal);
}

export const COLOR_SWATCHES = [
  '#4f46e5',
  '#0284c7',
  '#0f766e',
  '#059669',
  '#d97706',
  '#ea580c',
  '#e11d48',
  '#7c3aed',
  '#db2777',
  '#334155',
];
