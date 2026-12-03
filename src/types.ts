// Kiểu dữ liệu khớp với DTO của PersonalFinanceAPI.
// Lưu ý: enum được serialize thành số (Expense = 0, Income = 1).

export const TX_TYPE = { EXPENSE: 0, INCOME: 1 } as const;
export type TxType = (typeof TX_TYPE)[keyof typeof TX_TYPE];

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface AuthResponse {
  id: number;
  fullName: string;
  email: string;
  token: string;
}

export interface UserProfile {
  id: number;
  fullName: string;
  email: string;
}

export interface Wallet {
  id: number;
  name: string;
  balance: number;
}

export interface Category {
  id: number;
  name: string;
  type: TxType;
  isSystem: boolean;
}

export interface Transaction {
  id: number;
  title: string;
  amount: number;
  type: TxType;
  categoryId: number;
  walletId: number;
  note: string | null;
  createAt: string;
}

export interface TransactionInput {
  title: string;
  amount: number;
  type: TxType;
  categoryId: number;
  walletId: number;
  note: string | null;
}

export interface Transfer {
  id: number;
  fromWalletId: number;
  toWalletId: number;
  amount: number;
  createAt: string;
}

export interface Budget {
  id: number;
  categoryId: number;
  categoryName: string;
  limitAmount: number;
  month: number;
  year: number;
  spent: number;
  remaining: number;
  percentUsed: number;
  isOverLimit: boolean;
}

export interface CategorySummary {
  categoryId: number;
  categoryName: string;
  amount: number;
}

export interface DashboardData {
  month: number;
  year: number;
  totalIncome: number;
  totalExpense: number;
  netAmount: number;
  totalWalletBalance: number;
  expenseByCategory: CategorySummary[];
  incomeByCategory: CategorySummary[];
}

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}
