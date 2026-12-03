import type { MonthKey } from '../lib/finance';
import { apiRequest } from './client';
import type {
  AppNotification,
  AuthResponse,
  Budget,
  Category,
  DashboardData,
  PagedResult,
  Transaction,
  TransactionInput,
  Transfer,
  TxType,
  UserProfile,
  Wallet,
} from '../types';

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/Auth/login', { method: 'POST', body: { email, password } }),
  register: (fullName: string, email: string, password: string) =>
    apiRequest<AuthResponse>('/Auth/register', { method: 'POST', body: { fullName, email, password } }),
  me: () => apiRequest<UserProfile>('/Auth/me'),
};

export const accountApi = {
  updateProfile: (fullName: string) =>
    apiRequest<UserProfile>('/users/profile', { method: 'PUT', body: { fullName } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    apiRequest<void>('/users/password', {
      method: 'PUT',
      body: { currentPassword, newPassword },
    }),
};

export const walletApi = {
  list: () => apiRequest<Wallet[]>('/Wallet/all'),
  // Backend nhận Balance dạng chuỗi số nguyên (VND không có phần thập phân)
  create: (name: string, balance: number) =>
    apiRequest<Wallet>('/Wallet', { method: 'POST', body: { name, balance: String(Math.round(balance)) } }),
  // Chỉ đổi tên. Số dư thay đổi qua giao dịch và chuyển tiền.
  rename: (id: number, name: string) => apiRequest<Wallet>(`/Wallet/${id}`, { method: 'PUT', body: { name } }),
  remove: (id: number) => apiRequest<void>(`/Wallet/${id}`, { method: 'DELETE' }),
};

export const categoryApi = {
  list: () => apiRequest<Category[]>('/Category'),
  create: (name: string, type: TxType) =>
    apiRequest<Category>('/Category', { method: 'POST', body: { name, type } }),
  update: (id: number, name: string, type: TxType) =>
    apiRequest<Category>(`/Category/${id}`, { method: 'PUT', body: { name, type } }),
  remove: (id: number) => apiRequest<void>(`/Category/${id}`, { method: 'DELETE' }),
};

export interface TransactionFilter {
  page?: number;
  pageSize?: number;
  sortBy?: 'date' | 'amount' | 'title';
  sortDesc?: boolean;
  title?: string;
  type?: TxType;
  categoryId?: number;
  walletId?: number;
  startDate?: string;
  endDate?: string;
}

export const transactionApi = {
  filter: (filter: TransactionFilter) =>
    apiRequest<PagedResult<Transaction>>('/transactions/filter', { query: filter }),
  create: (input: TransactionInput) =>
    apiRequest<Transaction>('/transactions', { method: 'POST', body: input }),
  update: (id: number, input: TransactionInput) =>
    apiRequest<Transaction>(`/transactions/${id}`, { method: 'PUT', body: input }),
  remove: (id: number) => apiRequest<void>(`/transactions/${id}`, { method: 'DELETE' }),
};

export const transferApi = {
  list: () => apiRequest<Transfer[]>('/Transfer'),
  create: (fromWalletId: number, toWalletId: number, amount: number) =>
    apiRequest<Transfer>('/Transfer', { method: 'POST', body: { fromWalletId, toWalletId, amount } }),
  remove: (id: number) => apiRequest<void>(`/Transfer/${id}`, { method: 'DELETE' }),
};

export const budgetApi = {
  list: (month: MonthKey) =>
    apiRequest<Budget[]>('/Budget', { query: { month: month.month, year: month.year } }),
  create: (input: { categoryId: number; limitAmount: number; month: number; year: number }) =>
    apiRequest<Budget>('/Budget', { method: 'POST', body: input }),
  // Chỉ sửa hạn mức. Muốn đổi danh mục hoặc tháng thì xóa và tạo lại.
  update: (id: number, limitAmount: number) =>
    apiRequest<Budget>(`/Budget/${id}`, { method: 'PUT', body: { limitAmount } }),
  remove: (id: number) => apiRequest<void>(`/Budget/${id}`, { method: 'DELETE' }),
};

export const dashboardApi = {
  get: (month: MonthKey) =>
    apiRequest<DashboardData>('/dashboard', { query: { month: month.month, year: month.year } }),
};

export const notificationApi = {
  list: () => apiRequest<AppNotification[]>('/notifications'),
  unreadCount: () => apiRequest<{ count: number }>('/notifications/unread-count'),
  markRead: (id: number) => apiRequest<void>(`/notifications/${id}/read`, { method: 'POST' }),
  generateBudget: () => apiRequest<void>('/notifications/generate-budget', { method: 'POST' }),
};
