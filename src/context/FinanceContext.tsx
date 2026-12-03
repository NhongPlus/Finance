import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { categoryApi, walletApi } from '../api/services';
import type { Category, Wallet } from '../types';

// Dữ liệu dùng chung giữa các trang: ví và danh mục.
// Các trang khác (giao dịch, ngân sách, dashboard...) tự tải dữ liệu theo tháng/bộ lọc của mình.

type LoadStatus = 'loading' | 'ready' | 'error';

interface FinanceContextValue {
  status: LoadStatus;
  wallets: Wallet[];
  categories: Category[];
  reload: () => Promise<void>;
  refreshWallets: () => Promise<void>;
  refreshCategories: () => Promise<void>;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [status, setStatus] = useState<LoadStatus>('loading');

  const refreshWallets = useCallback(async () => {
    setWallets(await walletApi.list());
  }, []);

  const refreshCategories = useCallback(async () => {
    setCategories(await categoryApi.list());
  }, []);

  const reload = useCallback(async () => {
    setStatus('loading');
    try {
      await Promise.all([refreshWallets(), refreshCategories()]);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [refreshWallets, refreshCategories]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const value = useMemo(
    () => ({ status, wallets, categories, reload, refreshWallets, refreshCategories }),
    [status, wallets, categories, reload, refreshWallets, refreshCategories],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
}
