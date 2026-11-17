import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { cloneSampleState } from '../data/sample';
import { requiresAvailableFunds, roundMoney, uid } from '../lib/finance';
import type {
  Budget,
  Category,
  FinanceState,
  Settings,
  Transaction,
  Transfer,
  Wallet,
} from '../types';

const STORAGE_KEY = 'meridian.finance.v1';

export type LoadStatus = 'loading' | 'ready' | 'error';
export type ActionResult = { ok: true } | { ok: false; error: string };

type WalletInput = Omit<Wallet, 'id'>;
type CategoryInput = Omit<Category, 'id'>;
type TransactionInput = Omit<Transaction, 'id'>;
type BudgetInput = Omit<Budget, 'id'>;
type TransferInput = Omit<Transfer, 'id'>;

interface FinanceContextValue {
  status: LoadStatus;
  wallets: Wallet[];
  categories: Category[];
  transactions: Transaction[];
  budgets: Budget[];
  transfers: Transfer[];
  settings: Settings;
  restoreSample: () => void;
  addWallet: (input: WalletInput) => void;
  updateWallet: (id: string, input: WalletInput) => void;
  deleteWallet: (id: string) => ActionResult;
  addCategory: (input: CategoryInput) => void;
  updateCategory: (id: string, input: CategoryInput) => ActionResult;
  deleteCategory: (id: string) => ActionResult;
  addTransaction: (input: TransactionInput) => void;
  updateTransaction: (id: string, input: TransactionInput) => void;
  deleteTransaction: (id: string) => void;
  addBudget: (input: BudgetInput) => ActionResult;
  updateBudget: (id: string, input: BudgetInput) => ActionResult;
  deleteBudget: (id: string) => void;
  addTransfer: (input: TransferInput) => ActionResult;
  deleteTransfer: (id: string) => void;
  updateSettings: (input: Settings) => void;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

function isFinanceState(value: unknown): value is FinanceState {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as FinanceState;
  return (
    Array.isArray(candidate.wallets) &&
    Array.isArray(candidate.categories) &&
    Array.isArray(candidate.transactions) &&
    Array.isArray(candidate.budgets) &&
    Array.isArray(candidate.transfers) &&
    typeof candidate.settings?.displayName === 'string'
  );
}

function applyTransaction(wallets: Wallet[], transaction: Transaction, direction: 1 | -1) {
  const delta = (transaction.type === 'income' ? transaction.amount : -transaction.amount) * direction;
  return wallets.map((wallet) =>
    wallet.id === transaction.walletId
      ? { ...wallet, balance: roundMoney(wallet.balance + delta) }
      : wallet,
  );
}

function applyTransfer(wallets: Wallet[], transfer: Transfer, direction: 1 | -1) {
  return wallets.map((wallet) => {
    if (wallet.id === transfer.fromWalletId) {
      return { ...wallet, balance: roundMoney(wallet.balance - transfer.amount * direction) };
    }
    if (wallet.id === transfer.toWalletId) {
      return { ...wallet, balance: roundMoney(wallet.balance + transfer.amount * direction) };
    }
    return wallet;
  });
}

function normalizeTransaction(input: TransactionInput, id: string): Transaction {
  return {
    ...input,
    id,
    title: input.title.trim(),
    note: input.note.trim(),
    amount: roundMoney(input.amount),
    date: input.date.slice(0, 10),
  };
}

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<FinanceState>(() => cloneSampleState());
  const [status, setStatus] = useState<LoadStatus>('loading');
  const stateRef = useRef(state);
  stateRef.current = state;

  const commit = useCallback((next: FinanceState) => {
    stateRef.current = next;
    setState(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
          const fresh = cloneSampleState();
          commit(fresh);
          setStatus('ready');
          return;
        }
        const parsed: unknown = JSON.parse(raw);
        if (!isFinanceState(parsed)) throw new Error('Invalid workspace');
        stateRef.current = parsed;
        setState(parsed);
        setStatus('ready');
      } catch {
        setStatus('error');
      }
    }, 420);
    return () => window.clearTimeout(timer);
  }, [commit]);

  const restoreSample = useCallback(() => {
    const fresh = cloneSampleState();
    commit(fresh);
    setStatus('ready');
  }, [commit]);

  const addWallet = useCallback(
    (input: WalletInput) => {
      const current = stateRef.current;
      const wallet: Wallet = {
        ...input,
        id: uid('wal'),
        name: input.name.trim(),
        institution: input.institution.trim(),
        balance: roundMoney(input.balance),
      };
      commit({ ...current, wallets: [wallet, ...current.wallets] });
    },
    [commit],
  );

  const updateWallet = useCallback(
    (id: string, input: WalletInput) => {
      const current = stateRef.current;
      commit({
        ...current,
        wallets: current.wallets.map((wallet) =>
          wallet.id === id
            ? {
                ...wallet,
                ...input,
                name: input.name.trim(),
                institution: input.institution.trim(),
                balance: roundMoney(input.balance),
              }
            : wallet,
        ),
      });
    },
    [commit],
  );

  const deleteWallet = useCallback(
    (id: string): ActionResult => {
      const current = stateRef.current;
      const usedByTransaction = current.transactions.some((item) => item.walletId === id);
      const usedByTransfer = current.transfers.some((item) => item.fromWalletId === id || item.toWalletId === id);
      if (usedByTransaction || usedByTransfer) {
        return {
          ok: false,
          error: 'This wallet is used by transactions or transfers. Remove those records first.',
        };
      }
      commit({ ...current, wallets: current.wallets.filter((wallet) => wallet.id !== id) });
      return { ok: true };
    },
    [commit],
  );

  const addCategory = useCallback(
    (input: CategoryInput) => {
      const current = stateRef.current;
      const category: Category = { ...input, id: uid('cat'), name: input.name.trim() };
      commit({ ...current, categories: [...current.categories, category] });
    },
    [commit],
  );

  const updateCategory = useCallback(
    (id: string, input: CategoryInput): ActionResult => {
      const current = stateRef.current;
      const existing = current.categories.find((category) => category.id === id);
      if (!existing) return { ok: false, error: 'Category not found.' };
      const used = current.transactions.some((item) => item.categoryId === id);
      if (used && input.type !== existing.type) {
        return { ok: false, error: 'Change the type only after this category has no transactions.' };
      }
      commit({
        ...current,
        categories: current.categories.map((category) =>
          category.id === id ? { ...category, ...input, name: input.name.trim() } : category,
        ),
      });
      return { ok: true };
    },
    [commit],
  );

  const deleteCategory = useCallback(
    (id: string): ActionResult => {
      const current = stateRef.current;
      const transactionCount = current.transactions.filter((item) => item.categoryId === id).length;
      const budget = current.budgets.find((item) => item.categoryId === id);
      if (transactionCount > 0 || budget) {
        return {
          ok: false,
          error: 'This category is used by transactions or a budget. Reassign those records first.',
        };
      }
      commit({ ...current, categories: current.categories.filter((category) => category.id !== id) });
      return { ok: true };
    },
    [commit],
  );

  const addTransaction = useCallback(
    (input: TransactionInput) => {
      const current = stateRef.current;
      const transaction = normalizeTransaction(input, uid('tx'));
      commit({
        ...current,
        transactions: [transaction, ...current.transactions],
        wallets: applyTransaction(current.wallets, transaction, 1),
      });
    },
    [commit],
  );

  const updateTransaction = useCallback(
    (id: string, input: TransactionInput) => {
      const current = stateRef.current;
      const existing = current.transactions.find((item) => item.id === id);
      if (!existing) return;
      const transaction = normalizeTransaction(input, id);
      const wallets = applyTransaction(applyTransaction(current.wallets, existing, -1), transaction, 1);
      commit({
        ...current,
        wallets,
        transactions: current.transactions.map((item) => (item.id === id ? transaction : item)),
      });
    },
    [commit],
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      const current = stateRef.current;
      const existing = current.transactions.find((item) => item.id === id);
      if (!existing) return;
      commit({
        ...current,
        wallets: applyTransaction(current.wallets, existing, -1),
        transactions: current.transactions.filter((item) => item.id !== id),
      });
    },
    [commit],
  );

  const addBudget = useCallback(
    (input: BudgetInput): ActionResult => {
      const current = stateRef.current;
      if (current.budgets.some((budget) => budget.categoryId === input.categoryId)) {
        return { ok: false, error: 'This category already has a budget. Edit the existing one.' };
      }
      commit({
        ...current,
        budgets: [...current.budgets, { ...input, id: uid('bud'), limit: roundMoney(input.limit) }],
      });
      return { ok: true };
    },
    [commit],
  );

  const updateBudget = useCallback(
    (id: string, input: BudgetInput): ActionResult => {
      const current = stateRef.current;
      const clash = current.budgets.some((budget) => budget.id !== id && budget.categoryId === input.categoryId);
      if (clash) return { ok: false, error: 'Another budget already uses this category.' };
      commit({
        ...current,
        budgets: current.budgets.map((budget) =>
          budget.id === id ? { ...budget, categoryId: input.categoryId, limit: roundMoney(input.limit) } : budget,
        ),
      });
      return { ok: true };
    },
    [commit],
  );

  const deleteBudget = useCallback(
    (id: string) => {
      const current = stateRef.current;
      commit({ ...current, budgets: current.budgets.filter((budget) => budget.id !== id) });
    },
    [commit],
  );

  const addTransfer = useCallback(
    (input: TransferInput): ActionResult => {
      const current = stateRef.current;
      if (input.fromWalletId === input.toWalletId) {
        return { ok: false, error: 'Choose two different wallets.' };
      }
      const source = current.wallets.find((wallet) => wallet.id === input.fromWalletId);
      const destination = current.wallets.find((wallet) => wallet.id === input.toWalletId);
      if (!source || !destination) return { ok: false, error: 'Choose both wallets.' };
      const amount = roundMoney(input.amount);
      if (requiresAvailableFunds(source.type) && source.balance < amount) {
        return { ok: false, error: `${source.name} does not have enough available funds.` };
      }
      const transfer: Transfer = {
        ...input,
        id: uid('tr'),
        amount,
        note: input.note.trim(),
        date: input.date.slice(0, 10),
      };
      commit({
        ...current,
        transfers: [transfer, ...current.transfers],
        wallets: applyTransfer(current.wallets, transfer, 1),
      });
      return { ok: true };
    },
    [commit],
  );

  const deleteTransfer = useCallback(
    (id: string) => {
      const current = stateRef.current;
      const existing = current.transfers.find((item) => item.id === id);
      if (!existing) return;
      commit({
        ...current,
        wallets: applyTransfer(current.wallets, existing, -1),
        transfers: current.transfers.filter((item) => item.id !== id),
      });
    },
    [commit],
  );

  const updateSettings = useCallback(
    (input: Settings) => {
      const current = stateRef.current;
      commit({
        ...current,
        settings: { ...input, displayName: input.displayName.trim(), email: input.email.trim() },
      });
    },
    [commit],
  );

  const value = useMemo<FinanceContextValue>(
    () => ({
      status,
      wallets: state.wallets,
      categories: state.categories,
      transactions: state.transactions,
      budgets: state.budgets,
      transfers: state.transfers,
      settings: state.settings,
      restoreSample,
      addWallet,
      updateWallet,
      deleteWallet,
      addCategory,
      updateCategory,
      deleteCategory,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addTransfer,
      deleteTransfer,
      updateSettings,
    }),
    [
      status,
      state,
      restoreSample,
      addWallet,
      updateWallet,
      deleteWallet,
      addCategory,
      updateCategory,
      deleteCategory,
      addTransaction,
      updateTransaction,
      deleteTransaction,
      addBudget,
      updateBudget,
      deleteBudget,
      addTransfer,
      deleteTransfer,
      updateSettings,
    ],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) throw new Error('useFinance must be used within FinanceProvider');
  return context;
}
