export type WalletType = 'cash' | 'bank' | 'ewallet' | 'credit' | 'savings';

export type TransactionType = 'income' | 'expense';

export type CategoryIcon =
  | 'salary'
  | 'freelance'
  | 'investment'
  | 'refund'
  | 'housing'
  | 'groceries'
  | 'dining'
  | 'transport'
  | 'utilities'
  | 'health'
  | 'shopping'
  | 'entertainment'
  | 'subscriptions'
  | 'travel'
  | 'other';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'VND';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  institution: string;
  color: string;
}

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: CategoryIcon;
  color: string;
}

export interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: TransactionType;
  categoryId: string;
  walletId: string;
  date: string;
  note: string;
}

export interface Budget {
  id: string;
  categoryId: string;
  limit: number;
}

export interface Transfer {
  id: string;
  fromWalletId: string;
  toWalletId: string;
  amount: number;
  date: string;
  note: string;
}

export interface Settings {
  displayName: string;
  email: string;
  currency: CurrencyCode;
  weekStartsOn: 'monday' | 'sunday';
  emailAlerts: boolean;
  budgetAlerts: boolean;
}

export interface FinanceState {
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  transfers: Transfer[];
  settings: Settings;
}
