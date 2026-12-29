import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildBackupPayload,
  clearAllDataStorage,
  deleteReceipt,
  loadAppData,
  replaceAllReceipts,
  saveAppData,
  saveReceipt,
} from './db';
import { getCategoryLabel, TRANSLATIONS, type Translations } from './i18n';
import type {
  AppData,
  AppSettings,
  BackupPayload,
  CategoryId,
  DebtDirection,
  DebtEntry,
  DebtPayment,
  Language,
  Person,
  TabId,
  ThemeMode,
  ToastMessage,
  Transaction,
  TransactionType,
  Wallet,
  WalletType,
} from './types';
import { downloadTextFile, escapeCSV, getDebtStatus, hashPin, todayISO, uid } from './utils';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

function getInitialData(): AppData {
  const prefersDark =
    typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  const now = new Date().toISOString();
  return {
    version: 1,
    wallets: [
      {
        id: 'w_cash',
        name: 'كاش في الجيب',
        type: 'cash',
        balance: 0,
        color: '#10b981',
        createdAt: now,
      },
      {
        id: 'w_bank',
        name: 'الحساب البنكي',
        type: 'bank',
        balance: 0,
        color: '#3b82f6',
        createdAt: now,
      },
      {
        id: 'w_mobile',
        name: 'فودافون كاش / إنستاباي',
        type: 'mobile_wallet',
        balance: 0,
        color: '#8b5cf6',
        createdAt: now,
      },
    ],
    people: [],
    debts: [],
    payments: [],
    transactions: [],
    settings: {
      language: 'ar',
      theme: prefersDark ? 'dark' : 'light',
      hideBalances: false,
      pinEnabled: false,
    },
  };
}

export interface AddDebtInput {
  personId?: string;
  personName: string;
  phone?: string;
  direction: DebtDirection;
  amount: number;
  walletId?: string;
  affectWallet: boolean;
  date: string;
  dueDate?: string;
  note?: string;
  receiptDataUrl?: string;
}

export interface UpdateDebtInput {
  id: string;
  personName: string;
  phone?: string;
  amount: number;
  date: string;
  dueDate?: string;
  note?: string;
  receiptDataUrl?: string | null; // null removes
}

export interface AddPaymentInput {
  debtId: string;
  amount: number;
  date: string;
  walletId?: string;
  note?: string;
  receiptDataUrl?: string;
}

export interface AddTransactionInput {
  type: TransactionType;
  amount: number;
  category: CategoryId;
  walletId: string;
  toWalletId?: string;
  date: string;
  note?: string;
  receiptDataUrl?: string;
}

export interface QuickAddConfig {
  open: boolean;
  mode: 'lent' | 'borrowed' | 'expense' | 'income' | 'transfer';
  preselectedPersonId?: string;
}

interface AppContextValue {
  loaded: boolean;
  data: AppData;
  t: Translations;
  lang: Language;
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  quickAdd: QuickAddConfig;
  openQuickAdd: (mode?: QuickAddConfig['mode'], preselectedPersonId?: string) => void;
  closeQuickAdd: () => void;
  isLocked: boolean;
  unlockWithPin: (pin: string) => Promise<boolean>;
  lockNow: () => void;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  // PWA
  canInstallPwa: boolean;
  isStandalone: boolean;
  installPwa: () => Promise<boolean>;
  // Settings
  setLanguage: (lang: Language) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleHideBalances: () => void;
  enablePin: (pin: string) => Promise<void>;
  verifyPin: (currentPin: string) => Promise<boolean>;
  disablePin: (currentPin: string) => Promise<boolean>;
  // Wallets
  addWallet: (input: { name: string; type: WalletType; balance: number; color: string; note?: string }) => void;
  updateWallet: (id: string, updates: Partial<Pick<Wallet, 'name' | 'type' | 'balance' | 'color' | 'note'>>) => void;
  deleteWallet: (id: string) => boolean;
  // People
  updatePerson: (id: string, updates: Partial<Pick<Person, 'name' | 'phone' | 'note'>>) => void;
  deletePerson: (id: string) => void;
  // Debts
  addDebt: (input: AddDebtInput) => Promise<void>;
  updateDebt: (input: UpdateDebtInput) => Promise<void>;
  deleteDebt: (id: string) => void;
  toggleDebtSettled: (id: string) => void;
  addPayment: (input: AddPaymentInput) => Promise<void>;
  deletePayment: (paymentId: string) => void;
  // Transactions
  addTransaction: (input: AddTransactionInput) => Promise<void>;
  updateTransaction: (
    id: string,
    updates: {
      amount: number;
      category: CategoryId;
      walletId: string;
      toWalletId?: string;
      date: string;
      note?: string;
      receiptDataUrl?: string | null;
    }
  ) => Promise<void>;
  deleteTransaction: (id: string) => void;
  // Backup & Export
  exportJsonBackup: () => Promise<void>;
  importJsonBackup: (file: File) => Promise<boolean>;
  exportDebtsCsv: () => void;
  exportTransactionsCsv: () => void;
  resetAllData: () => Promise<void>;
  // Totals
  totalCash: number;
  totalOwedToMe: number;
  totalIOwe: number;
  netWorth: number;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [loaded, setLoaded] = useState(false);
  const [data, setData] = useState<AppData>(getInitialData);
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [quickAdd, setQuickAdd] = useState<QuickAddConfig>({ open: false, mode: 'lent' });
  const [isLocked, setIsLocked] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const saveTimer = useRef<number | null>(null);

  const lang = data.settings.language;
  const t = TRANSLATIONS[lang];

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = uid('toast');
    setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Load initial data from IndexedDB
  useEffect(() => {
    let active = true;
    loadAppData().then((stored) => {
      if (!active) return;
      if (stored && stored.wallets && stored.settings) {
        setData(stored);
        if (stored.settings.pinEnabled && stored.settings.pinHash) {
          setIsLocked(true);
        }
      } else {
        const init = getInitialData();
        setData(init);
        saveAppData(init).catch(() => {});
      }
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist changes to IndexedDB (debounced slightly)
  useEffect(() => {
    if (!loaded) return;
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      saveAppData(data).catch(() => {});
    }, 120);
    return () => {
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
    };
  }, [data, loaded]);

  // Apply dir, lang, theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
    root.classList.toggle('dark', data.settings.theme === 'dark');
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', data.settings.theme === 'dark' ? '#070d19' : '#f4f6f9');
    }
    document.title = lang === 'ar' ? 'محفظتي — متابعة الفلوس والديون' : 'Mahfazti — Money & Debts Tracker';
  }, [lang, data.settings.theme]);

  // PWA install prompt listener
  useEffect(() => {
    const checkStandalone = () => {
      const mq = window.matchMedia?.('(display-mode: standalone)').matches;
      const iosStandalone = Boolean((window.navigator as { standalone?: boolean }).standalone);
      setIsStandalone(Boolean(mq || iosStandalone));
    };
    checkStandalone();

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const installPwa = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    return choice.outcome === 'accepted';
  }, [deferredPrompt]);

  const openQuickAdd = useCallback(
    (mode: QuickAddConfig['mode'] = 'lent', preselectedPersonId?: string) => {
      setQuickAdd({ open: true, mode, preselectedPersonId });
    },
    []
  );

  const closeQuickAdd = useCallback(() => {
    setQuickAdd((prev) => ({ ...prev, open: false, preselectedPersonId: undefined }));
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setLanguage = useCallback(
    (newLang: Language) => {
      updateSettings({ language: newLang });
    },
    [updateSettings]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      updateSettings({ theme });
    },
    [updateSettings]
  );

  const toggleHideBalances = useCallback(() => {
    setData((prev) => ({
      ...prev,
      settings: { ...prev.settings, hideBalances: !prev.settings.hideBalances },
    }));
  }, []);

  const enablePin = useCallback(
    async (pin: string) => {
      const { hash, salt } = await hashPin(pin);
      updateSettings({ pinEnabled: true, pinHash: hash, pinSalt: salt });
      showToast(t.settings.pinEnabledMsg);
    },
    [updateSettings, showToast, t.settings.pinEnabledMsg]
  );

  const verifyPin = useCallback(
    async (currentPin: string) => {
      if (!data.settings.pinHash || !data.settings.pinSalt) return true;
      const { hash } = await hashPin(currentPin, data.settings.pinSalt);
      return hash === data.settings.pinHash;
    },
    [data.settings.pinHash, data.settings.pinSalt]
  );

  const disablePin = useCallback(
    async (currentPin: string) => {
      if (!data.settings.pinHash || !data.settings.pinSalt) {
        updateSettings({ pinEnabled: false, pinHash: undefined, pinSalt: undefined });
        return true;
      }
      const ok = await verifyPin(currentPin);
      if (!ok) return false;
      updateSettings({ pinEnabled: false, pinHash: undefined, pinSalt: undefined });
      showToast(t.settings.pinDisabledMsg);
      return true;
    },
    [data.settings.pinHash, data.settings.pinSalt, verifyPin, updateSettings, showToast, t.settings.pinDisabledMsg]
  );

  const unlockWithPin = useCallback(
    async (pin: string) => {
      if (!data.settings.pinHash || !data.settings.pinSalt) {
        setIsLocked(false);
        return true;
      }
      const { hash } = await hashPin(pin, data.settings.pinSalt);
      if (hash === data.settings.pinHash) {
        setIsLocked(false);
        return true;
      }
      return false;
    },
    [data.settings.pinHash, data.settings.pinSalt]
  );

  const lockNow = useCallback(() => {
    if (data.settings.pinEnabled && data.settings.pinHash) {
      setIsLocked(true);
    }
  }, [data.settings.pinEnabled, data.settings.pinHash]);

  // Wallet CRUD
  const addWallet = useCallback(
    (input: { name: string; type: WalletType; balance: number; color: string; note?: string }) => {
      const wallet: Wallet = {
        id: uid('w'),
        name: input.name.trim(),
        type: input.type,
        balance: input.balance,
        color: input.color,
        note: input.note?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      setData((prev) => ({ ...prev, wallets: [...prev.wallets, wallet] }));
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const updateWallet = useCallback(
    (id: string, updates: Partial<Pick<Wallet, 'name' | 'type' | 'balance' | 'color' | 'note'>>) => {
      setData((prev) => ({
        ...prev,
        wallets: prev.wallets.map((w) => (w.id === id ? { ...w, ...updates } : w)),
      }));
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const deleteWallet = useCallback(
    (id: string) => {
      let deleted = false;
      setData((prev) => {
        if (prev.wallets.length <= 1) return prev;
        deleted = true;
        return { ...prev, wallets: prev.wallets.filter((w) => w.id !== id) };
      });
      if (deleted) {
        showToast(t.toasts.deleted, 'info');
      } else {
        showToast(t.wallets.cannotDeleteLast, 'error');
      }
      return deleted;
    },
    [showToast, t.toasts.deleted, t.wallets.cannotDeleteLast]
  );

  // Person CRUD
  const updatePerson = useCallback(
    (id: string, updates: Partial<Pick<Person, 'name' | 'phone' | 'note'>>) => {
      setData((prev) => ({
        ...prev,
        people: prev.people.map((p) => (p.id === id ? { ...p, ...updates } : p)),
      }));
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const deletePerson = useCallback(
    (id: string) => {
      setData((prev) => {
        const debtIds = new Set(prev.debts.filter((d) => d.personId === id).map((d) => d.id));
        prev.debts
          .filter((d) => d.personId === id && d.receiptId)
          .forEach((d) => deleteReceipt(d.receiptId!));
        prev.payments
          .filter((p) => debtIds.has(p.debtId) && p.receiptId)
          .forEach((p) => deleteReceipt(p.receiptId!));
        return {
          ...prev,
          people: prev.people.filter((p) => p.id !== id),
          debts: prev.debts.filter((d) => d.personId !== id),
          payments: prev.payments.filter((p) => !debtIds.has(p.debtId)),
        };
      });
      showToast(t.toasts.deleted, 'info');
    },
    [showToast, t.toasts.deleted]
  );

  // Debt CRUD
  const addDebt = useCallback(
    async (input: AddDebtInput) => {
      let receiptId: string | undefined;
      if (input.receiptDataUrl) {
        receiptId = uid('rcpt');
        await saveReceipt(receiptId, input.receiptDataUrl);
      }

      const now = new Date().toISOString();
      const targetWalletId = input.affectWallet ? input.walletId : undefined;

      setData((prev) => {
        let person = input.personId ? prev.people.find((p) => p.id === input.personId) : undefined;
        let nextPeople = prev.people;
        if (!person) {
          const normalized = input.personName.trim().toLowerCase();
          person = prev.people.find((p) => p.name.trim().toLowerCase() === normalized);
        }
        if (!person) {
          person = {
            id: uid('per'),
            name: input.personName.trim(),
            phone: input.phone?.trim() || undefined,
            createdAt: now,
          };
          nextPeople = [...prev.people, person];
        } else if (input.phone?.trim() && input.phone.trim() !== person.phone) {
          nextPeople = prev.people.map((p) =>
            p.id === person!.id ? { ...p, phone: input.phone!.trim() } : p
          );
        }

        const debt: DebtEntry = {
          id: uid('debt'),
          personId: person.id,
          direction: input.direction,
          amount: input.amount,
          paidAmount: 0,
          walletId: targetWalletId,
          date: input.date || todayISO(),
          dueDate: input.dueDate || undefined,
          note: input.note?.trim() || undefined,
          receiptId,
          settled: false,
          createdAt: now,
          updatedAt: now,
        };

        const nextWallets = targetWalletId
          ? prev.wallets.map((w) => {
              if (w.id !== targetWalletId) return w;
              const delta = input.direction === 'lent' ? -input.amount : input.amount;
              return { ...w, balance: w.balance + delta };
            })
          : prev.wallets;

        return {
          ...prev,
          people: nextPeople,
          debts: [debt, ...prev.debts],
          wallets: nextWallets,
        };
      });
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const updateDebt = useCallback(
    async (input: UpdateDebtInput) => {
      let newReceiptId: string | undefined | null = undefined;
      if (input.receiptDataUrl === null) {
        newReceiptId = null;
      } else if (input.receiptDataUrl) {
        newReceiptId = uid('rcpt');
        await saveReceipt(newReceiptId, input.receiptDataUrl);
      }

      setData((prev) => {
        const existing = prev.debts.find((d) => d.id === input.id);
        if (!existing) return prev;
        if (newReceiptId !== undefined && existing.receiptId) {
          deleteReceipt(existing.receiptId);
        }
        const paidAmount = existing.paidAmount;
        const settled = paidAmount >= input.amount - 0.009 ? true : existing.settled && input.amount <= existing.amount;
        const amountDelta = input.amount - existing.amount;

        const nextWallets =
          existing.walletId && amountDelta !== 0
            ? prev.wallets.map((w) => {
                if (w.id !== existing.walletId) return w;
                const sign = existing.direction === 'lent' ? -1 : 1;
                return { ...w, balance: w.balance + sign * amountDelta };
              })
            : prev.wallets;

        const nextPeople = prev.people.map((p) => {
          if (p.id !== existing.personId) return p;
          return {
            ...p,
            name: input.personName.trim() || p.name,
            phone: input.phone !== undefined ? input.phone.trim() || undefined : p.phone,
          };
        });

        const nextDebts = prev.debts.map((d) =>
          d.id === input.id
            ? {
                ...d,
                amount: input.amount,
                date: input.date,
                dueDate: input.dueDate || undefined,
                note: input.note?.trim() || undefined,
                receiptId:
                  newReceiptId === null ? undefined : newReceiptId !== undefined ? newReceiptId : d.receiptId,
                settled,
                updatedAt: new Date().toISOString(),
              }
            : d
        );

        return { ...prev, people: nextPeople, debts: nextDebts, wallets: nextWallets };
      });
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const deleteDebt = useCallback(
    (id: string) => {
      setData((prev) => {
        const target = prev.debts.find((d) => d.id === id);
        if (!target) return prev;
        if (target.receiptId) deleteReceipt(target.receiptId);
        const relatedPayments = prev.payments.filter((p) => p.debtId === id);
        relatedPayments.forEach((p) => {
          if (p.receiptId) deleteReceipt(p.receiptId);
        });

        // Reverse wallet effect carefully
        let nextWallets = prev.wallets;
        if (target.walletId) {
          const sign = target.direction === 'lent' ? 1 : -1;
          nextWallets = nextWallets.map((w) =>
            w.id === target.walletId ? { ...w, balance: w.balance + sign * target.amount } : w
          );
        }
        for (const pay of relatedPayments) {
          if (pay.walletId) {
            const sign = target.direction === 'lent' ? -1 : 1;
            nextWallets = nextWallets.map((w) =>
              w.id === pay.walletId ? { ...w, balance: w.balance + sign * pay.amount } : w
            );
          }
        }

        return {
          ...prev,
          debts: prev.debts.filter((d) => d.id !== id),
          payments: prev.payments.filter((p) => p.debtId !== id),
          wallets: nextWallets,
        };
      });
      showToast(t.toasts.deleted, 'info');
    },
    [showToast, t.toasts.deleted]
  );

  const toggleDebtSettled = useCallback(
    (id: string) => {
      setData((prev) => ({
        ...prev,
        debts: prev.debts.map((d) => {
          if (d.id !== id) return d;
          const nextSettled = !d.settled;
          return {
            ...d,
            settled: nextSettled,
            paidAmount: nextSettled ? d.amount : Math.min(d.paidAmount, d.amount),
            updatedAt: new Date().toISOString(),
          };
        }),
      }));
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const addPayment = useCallback(
    async (input: AddPaymentInput) => {
      let receiptId: string | undefined;
      if (input.receiptDataUrl) {
        receiptId = uid('rcpt');
        await saveReceipt(receiptId, input.receiptDataUrl);
      }

      setData((prev) => {
        const debt = prev.debts.find((d) => d.id === input.debtId);
        if (!debt) return prev;
        const payment: DebtPayment = {
          id: uid('pay'),
          debtId: debt.id,
          amount: input.amount,
          date: input.date || todayISO(),
          walletId: input.walletId || undefined,
          note: input.note?.trim() || undefined,
          receiptId,
          createdAt: new Date().toISOString(),
        };
        const nextPaid = debt.paidAmount + input.amount;
        const isNowSettled = nextPaid >= debt.amount - 0.009;

        const nextWallets = input.walletId
          ? prev.wallets.map((w) => {
              if (w.id !== input.walletId) return w;
              // If I lent money, repayment adds to my wallet. If I borrowed, repayment deducts.
              const delta = debt.direction === 'lent' ? input.amount : -input.amount;
              return { ...w, balance: w.balance + delta };
            })
          : prev.wallets;

        return {
          ...prev,
          payments: [payment, ...prev.payments],
          debts: prev.debts.map((d) =>
            d.id === debt.id
              ? {
                  ...d,
                  paidAmount: Math.min(nextPaid, d.amount),
                  settled: isNowSettled,
                  updatedAt: new Date().toISOString(),
                }
              : d
          ),
          wallets: nextWallets,
        };
      });
      showToast(t.toasts.paymentAdded);
    },
    [showToast, t.toasts.paymentAdded]
  );

  const deletePayment = useCallback(
    (paymentId: string) => {
      setData((prev) => {
        const pay = prev.payments.find((p) => p.id === paymentId);
        if (!pay) return prev;
        const debt = prev.debts.find((d) => d.id === pay.debtId);
        if (pay.receiptId) deleteReceipt(pay.receiptId);

        const nextWallets =
          debt && pay.walletId
            ? prev.wallets.map((w) => {
                if (w.id !== pay.walletId) return w;
                const delta = debt.direction === 'lent' ? -pay.amount : pay.amount;
                return { ...w, balance: w.balance + delta };
              })
            : prev.wallets;

        const remainingPayments = prev.payments.filter((p) => p.id !== paymentId);
        const nextDebts = prev.debts.map((d) => {
          if (d.id !== pay.debtId) return d;
          const recalc = remainingPayments
            .filter((p) => p.debtId === d.id)
            .reduce((sum, p) => sum + p.amount, 0);
          return {
            ...d,
            paidAmount: Math.max(0, recalc),
            settled: recalc >= d.amount - 0.009,
            updatedAt: new Date().toISOString(),
          };
        });

        return { ...prev, payments: remainingPayments, debts: nextDebts, wallets: nextWallets };
      });
      showToast(t.toasts.deleted, 'info');
    },
    [showToast, t.toasts.deleted]
  );

  // Transactions CRUD
  const addTransaction = useCallback(
    async (input: AddTransactionInput) => {
      let receiptId: string | undefined;
      if (input.receiptDataUrl) {
        receiptId = uid('rcpt');
        await saveReceipt(receiptId, input.receiptDataUrl);
      }

      const tx: Transaction = {
        id: uid('tx'),
        type: input.type,
        amount: input.amount,
        category: input.type === 'transfer' ? 'transfer' : input.category,
        walletId: input.walletId,
        toWalletId: input.type === 'transfer' ? input.toWalletId : undefined,
        date: input.date || todayISO(),
        note: input.note?.trim() || undefined,
        receiptId,
        createdAt: new Date().toISOString(),
      };

      setData((prev) => {
        const nextWallets = prev.wallets.map((w) => {
          if (input.type === 'income' && w.id === input.walletId) {
            return { ...w, balance: w.balance + input.amount };
          }
          if (input.type === 'expense' && w.id === input.walletId) {
            return { ...w, balance: w.balance - input.amount };
          }
          if (input.type === 'transfer') {
            if (w.id === input.walletId) return { ...w, balance: w.balance - input.amount };
            if (w.id === input.toWalletId) return { ...w, balance: w.balance + input.amount };
          }
          return w;
        });

        return {
          ...prev,
          transactions: [tx, ...prev.transactions],
          wallets: nextWallets,
        };
      });
      showToast(input.type === 'transfer' ? t.toasts.transferDone : t.toasts.saved);
    },
    [showToast, t.toasts.saved, t.toasts.transferDone]
  );

  const updateTransaction = useCallback(
    async (
      id: string,
      updates: {
        amount: number;
        category: CategoryId;
        walletId: string;
        toWalletId?: string;
        date: string;
        note?: string;
        receiptDataUrl?: string | null;
      }
    ) => {
      let newReceiptId: string | undefined | null = undefined;
      if (updates.receiptDataUrl === null) {
        newReceiptId = null;
      } else if (updates.receiptDataUrl) {
        newReceiptId = uid('rcpt');
        await saveReceipt(newReceiptId, updates.receiptDataUrl);
      }

      setData((prev) => {
        const old = prev.transactions.find((item) => item.id === id);
        if (!old) return prev;
        if (newReceiptId !== undefined && old.receiptId) {
          deleteReceipt(old.receiptId);
        }

        // Reverse old wallet impact, apply new impact
        let nextWallets = prev.wallets.map((w) => {
          let bal = w.balance;
          if (old.type === 'income' && w.id === old.walletId) bal -= old.amount;
          if (old.type === 'expense' && w.id === old.walletId) bal += old.amount;
          if (old.type === 'transfer') {
            if (w.id === old.walletId) bal += old.amount;
            if (w.id === old.toWalletId) bal -= old.amount;
          }
          if (old.type === 'income' && w.id === updates.walletId) bal += updates.amount;
          if (old.type === 'expense' && w.id === updates.walletId) bal -= updates.amount;
          if (old.type === 'transfer') {
            if (w.id === updates.walletId) bal -= updates.amount;
            if (w.id === updates.toWalletId) bal += updates.amount;
          }
          return bal === w.balance ? w : { ...w, balance: bal };
        });

        return {
          ...prev,
          wallets: nextWallets,
          transactions: prev.transactions.map((item) =>
            item.id === id
              ? {
                  ...item,
                  amount: updates.amount,
                  category: old.type === 'transfer' ? 'transfer' : updates.category,
                  walletId: updates.walletId,
                  toWalletId: old.type === 'transfer' ? updates.toWalletId : undefined,
                  date: updates.date,
                  note: updates.note?.trim() || undefined,
                  receiptId:
                    newReceiptId === null ? undefined : newReceiptId !== undefined ? newReceiptId : item.receiptId,
                }
              : item
          ),
        };
      });
      showToast(t.toasts.saved);
    },
    [showToast, t.toasts.saved]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      setData((prev) => {
        const old = prev.transactions.find((item) => item.id === id);
        if (!old) return prev;
        if (old.receiptId) deleteReceipt(old.receiptId);

        const nextWallets = prev.wallets.map((w) => {
          if (old.type === 'income' && w.id === old.walletId) {
            return { ...w, balance: w.balance - old.amount };
          }
          if (old.type === 'expense' && w.id === old.walletId) {
            return { ...w, balance: w.balance + old.amount };
          }
          if (old.type === 'transfer') {
            if (w.id === old.walletId) return { ...w, balance: w.balance + old.amount };
            if (w.id === old.toWalletId) return { ...w, balance: w.balance - old.amount };
          }
          return w;
        });

        return {
          ...prev,
          transactions: prev.transactions.filter((item) => item.id !== id),
          wallets: nextWallets,
        };
      });
      showToast(t.toasts.deleted, 'info');
    },
    [showToast, t.toasts.deleted]
  );

  // Backups & CSV Exports
  const exportJsonBackup = useCallback(async () => {
    const payload = await buildBackupPayload(data);
    const filename = `mahfazti-backup-${todayISO()}.json`;
    downloadTextFile(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
    updateSettings({ lastBackupAt: payload.exportedAt });
    showToast(t.settings.backupSuccess);
  }, [data, updateSettings, showToast, t.settings.backupSuccess]);

  const importJsonBackup = useCallback(
    async (file: File) => {
      try {
        const text = await file.text();
        const parsed = JSON.parse(text) as Partial<BackupPayload>;
        if (!Array.isArray(parsed.wallets) || !Array.isArray(parsed.debts) || !Array.isArray(parsed.transactions)) {
          showToast(t.settings.restoreError, 'error');
          return false;
        }
        const nextData: AppData = {
          version: 1,
          wallets: parsed.wallets,
          people: Array.isArray(parsed.people) ? parsed.people : [],
          debts: parsed.debts,
          payments: Array.isArray(parsed.payments) ? parsed.payments : [],
          transactions: parsed.transactions,
          settings: parsed.settings
            ? { ...data.settings, ...parsed.settings }
            : data.settings,
        };
        if (parsed.receipts && typeof parsed.receipts === 'object') {
          await replaceAllReceipts(parsed.receipts);
        }
        setData(nextData);
        await saveAppData(nextData);
        setIsLocked(false);
        showToast(t.settings.restoreSuccess);
        return true;
      } catch {
        showToast(t.settings.restoreError, 'error');
        return false;
      }
    },
    [data.settings, showToast, t.settings.restoreError, t.settings.restoreSuccess]
  );

  const exportDebtsCsv = useCallback(() => {
    const personMap = new Map(data.people.map((p) => [p.id, p]));
    const headers =
      lang === 'ar'
        ? ['الشخص', 'الموبايل', 'النوع', 'المبلغ الأصلي', 'المسدد', 'المتبقي', 'الحالة', 'التاريخ', 'ميعاد السداد', 'ملاحظات']
        : ['Person', 'Phone', 'Direction', 'Original Amount', 'Paid', 'Remaining', 'Status', 'Date', 'Due Date', 'Notes'];
    const rows = data.debts.map((d) => {
      const person = personMap.get(d.personId);
      const remaining = Math.max(0, d.amount - d.paidAmount);
      const status = getDebtStatus(d);
      const dirLabel = d.direction === 'lent' ? t.debts.lent : t.debts.borrowed;
      const statusLabel =
        status === 'settled'
          ? t.debts.badgeSettled
          : status === 'overdue'
          ? t.debts.badgeOverdue
          : status === 'upcoming'
          ? t.debts.badgeUpcoming
          : t.debts.badgeActive;
      return [
        escapeCSV(person?.name),
        escapeCSV(person?.phone),
        escapeCSV(dirLabel),
        escapeCSV(d.amount),
        escapeCSV(d.paidAmount),
        escapeCSV(remaining),
        escapeCSV(statusLabel),
        escapeCSV(d.date),
        escapeCSV(d.dueDate),
        escapeCSV(d.note),
      ].join(',');
    });
    const csv = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows].join('\r\n');
    downloadTextFile(`mahfazti-debts-${todayISO()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast(t.toasts.csvExported);
  }, [data.debts, data.people, lang, showToast, t]);

  const exportTransactionsCsv = useCallback(() => {
    const walletMap = new Map(data.wallets.map((w) => [w.id, w.name]));
    const headers =
      lang === 'ar'
        ? ['النوع', 'التصنيف', 'المبلغ', 'المحفظة', 'إلى محفظة', 'التاريخ', 'ملاحظات']
        : ['Type', 'Category', 'Amount', 'Wallet', 'To Wallet', 'Date', 'Notes'];
    const rows = data.transactions.map((tx) => {
      const typeLabel =
        tx.type === 'income'
          ? t.transactions.income
          : tx.type === 'expense'
          ? t.transactions.expense
          : t.transactions.transfer;
      return [
        escapeCSV(typeLabel),
        escapeCSV(getCategoryLabel(tx.category, lang)),
        escapeCSV(tx.amount),
        escapeCSV(walletMap.get(tx.walletId)),
        escapeCSV(tx.toWalletId ? walletMap.get(tx.toWalletId) : ''),
        escapeCSV(tx.date),
        escapeCSV(tx.note),
      ].join(',');
    });
    const csv = '\uFEFF' + [headers.map(escapeCSV).join(','), ...rows].join('\r\n');
    downloadTextFile(`mahfazti-transactions-${todayISO()}.csv`, csv, 'text/csv;charset=utf-8');
    showToast(t.toasts.csvExported);
  }, [data.transactions, data.wallets, lang, showToast, t]);

  const resetAllData = useCallback(async () => {
    await clearAllDataStorage();
    const fresh = getInitialData();
    fresh.settings.language = data.settings.language;
    fresh.settings.theme = data.settings.theme;
    setData(fresh);
    setIsLocked(false);
    await saveAppData(fresh);
    showToast(t.settings.resetSuccess, 'info');
  }, [data.settings.language, data.settings.theme, showToast, t.settings.resetSuccess]);

  // Derived totals
  const totals = useMemo(() => {
    const totalCash = data.wallets.reduce((sum, w) => sum + w.balance, 0);
    let totalOwedToMe = 0;
    let totalIOwe = 0;
    for (const d of data.debts) {
      const status = getDebtStatus(d);
      if (status === 'settled') continue;
      const remaining = Math.max(0, d.amount - d.paidAmount);
      if (d.direction === 'lent') totalOwedToMe += remaining;
      else totalIOwe += remaining;
    }
    return {
      totalCash,
      totalOwedToMe,
      totalIOwe,
      netWorth: totalCash + totalOwedToMe - totalIOwe,
    };
  }, [data.wallets, data.debts]);

  const value: AppContextValue = {
    loaded,
    data,
    t,
    lang,
    activeTab,
    setActiveTab,
    quickAdd,
    openQuickAdd,
    closeQuickAdd,
    isLocked,
    unlockWithPin,
    lockNow,
    toasts,
    showToast,
    dismissToast,
    canInstallPwa: Boolean(deferredPrompt),
    isStandalone,
    installPwa,
    setLanguage,
    setTheme,
    toggleHideBalances,
    enablePin,
    verifyPin,
    disablePin,
    addWallet,
    updateWallet,
    deleteWallet,
    updatePerson,
    deletePerson,
    addDebt,
    updateDebt,
    deleteDebt,
    toggleDebtSettled,
    addPayment,
    deletePayment,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    exportJsonBackup,
    importJsonBackup,
    exportDebtsCsv,
    exportTransactionsCsv,
    resetAllData,
    ...totals,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
