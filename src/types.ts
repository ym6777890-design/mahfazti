export type Language = 'ar' | 'en';
export type ThemeMode = 'light' | 'dark';
export type TabId = 'dashboard' | 'debts' | 'transactions' | 'wallets' | 'analytics' | 'settings';

export type WalletType = 'cash' | 'bank' | 'mobile_wallet' | 'card' | 'savings' | 'other';

export interface Wallet {
  id: string;
  name: string;
  type: WalletType;
  balance: number;
  color: string;
  note?: string;
  createdAt: string;
}

export interface Person {
  id: string;
  name: string;
  phone?: string;
  note?: string;
  createdAt: string;
}

export type DebtDirection = 'lent' | 'borrowed';

export interface DebtPayment {
  id: string;
  debtId: string;
  amount: number;
  date: string; // YYYY-MM-DD
  walletId?: string;
  note?: string;
  receiptId?: string;
  createdAt: string;
}

export interface DebtEntry {
  id: string;
  personId: string;
  direction: DebtDirection; // 'lent' = I gave money (owed to me), 'borrowed' = I took money (I owe)
  amount: number;
  paidAmount: number;
  walletId?: string;
  date: string; // YYYY-MM-DD
  dueDate?: string; // YYYY-MM-DD
  note?: string;
  receiptId?: string;
  settled: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TransactionType = 'income' | 'expense' | 'transfer';

export type IncomeCategory = 'salary' | 'freelance' | 'business' | 'gift' | 'investment' | 'other_income';
export type ExpenseCategory =
  | 'food'
  | 'transport'
  | 'bills'
  | 'shopping'
  | 'health'
  | 'entertainment'
  | 'education'
  | 'family'
  | 'other_expense';

export type CategoryId = IncomeCategory | ExpenseCategory | 'transfer';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: CategoryId;
  walletId: string;
  toWalletId?: string; // only for transfer
  date: string; // YYYY-MM-DD
  note?: string;
  receiptId?: string;
  createdAt: string;
}

export interface AppSettings {
  language: Language;
  theme: ThemeMode;
  hideBalances: boolean;
  pinEnabled: boolean;
  pinHash?: string;
  pinSalt?: string;
  lastBackupAt?: string;
  onboarded?: boolean;
}

export interface AppData {
  version: number;
  wallets: Wallet[];
  people: Person[];
  debts: DebtEntry[];
  payments: DebtPayment[];
  transactions: Transaction[];
  settings: AppSettings;
}

export interface BackupPayload extends AppData {
  exportedAt: string;
  receipts: Record<string, string>; // receiptId -> dataUrl
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

export interface PersonSummary {
  person: Person;
  totalLentRemaining: number;
  totalBorrowedRemaining: number;
  totalLentOriginal: number;
  totalBorrowedOriginal: number;
  netBalance: number; // positive = owes me, negative = I owe them
  activeCount: number;
  overdueCount: number;
  settledCount: number;
  lastActivityDate: string;
}
