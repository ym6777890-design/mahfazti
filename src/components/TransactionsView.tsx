import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  Edit3,
  Trash2,
  Image as ImageIcon,
} from 'lucide-react';
import { useApp } from '../store';
import { EXPENSE_CATEGORIES, getCategoryLabel, getCategoryMeta, INCOME_CATEGORIES } from '../i18n';
import type { CategoryId, Transaction, TransactionType } from '../types';
import { formatCurrency, formatDate, formatMonthLabel } from '../utils';
import { Modal } from './Modal';
import { ReceiptField } from './ReceiptField';
import { ImageLightbox } from './ImageLightbox';

export const TransactionsView: React.FC = () => {
  const {
    t,
    lang,
    data,
    openQuickAdd,
    updateTransaction,
    deleteTransaction,
    showToast,
  } = useApp();

  const hidden = data.settings.hideBalances;
  const [typeFilter, setTypeFilter] = useState<'all' | TransactionType>('all');
  const [walletFilter, setWalletFilter] = useState<string>('all');
  const [monthFilter, setMonthFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [lightboxId, setLightboxId] = useState<string | null>(null);

  // Edit modal
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [editAmount, setEditAmount] = useState('');
  const [editCategory, setEditCategory] = useState<CategoryId>('food');
  const [editWalletId, setEditWalletId] = useState('');
  const [editToWalletId, setEditToWalletId] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editReceipt, setEditReceipt] = useState<string | null | undefined>(undefined);

  const walletMap = useMemo(() => new Map(data.wallets.map((w) => [w.id, w])), [data.wallets]);

  const months = useMemo(() => {
    const set = new Set<string>();
    for (const tx of data.transactions) {
      if (tx.date.length >= 7) set.add(tx.date.slice(0, 7));
    }
    return Array.from(set).sort((a, b) => b.localeCompare(a));
  }, [data.transactions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.transactions
      .filter((tx) => {
        if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
        if (walletFilter !== 'all' && tx.walletId !== walletFilter && tx.toWalletId !== walletFilter)
          return false;
        if (monthFilter !== 'all' && !tx.date.startsWith(monthFilter)) return false;
        if (q) {
          const catLabel = getCategoryLabel(tx.category, lang);
          const hay = `${catLabel} ${tx.note || ''} ${walletMap.get(tx.walletId)?.name || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [data.transactions, typeFilter, walletFilter, monthFilter, search, lang, walletMap]);

  const stats = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amount;
      else if (tx.type === 'expense') expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  const openEdit = (tx: Transaction) => {
    setEditing(tx);
    setEditAmount(String(tx.amount));
    setEditCategory(tx.category);
    setEditWalletId(tx.walletId);
    setEditToWalletId(tx.toWalletId || '');
    setEditDate(tx.date);
    setEditNote(tx.note || '');
    setEditReceipt(undefined);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const num = Number(editAmount);
    if (!num || num <= 0) {
      showToast(t.common.invalidAmount, 'error');
      return;
    }
    if (editing.type === 'transfer' && (!editToWalletId || editToWalletId === editWalletId)) {
      showToast(t.transactions.sameWalletError, 'error');
      return;
    }
    await updateTransaction(editing.id, {
      amount: num,
      category: editCategory,
      walletId: editWalletId,
      toWalletId: editing.type === 'transfer' ? editToWalletId : undefined,
      date: editDate,
      note: editNote.trim() || undefined,
      receiptDataUrl: editReceipt,
    });
    setEditing(null);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.transactions.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.transactions.subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => openQuickAdd('expense')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {t.transactions.addTx}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl bg-teal-50 dark:bg-teal-500/10 border border-teal-200/70 dark:border-teal-500/20 p-3.5 sm:p-4">
          <div className="text-[11px] sm:text-xs font-medium text-teal-700 dark:text-teal-300">
            {t.transactions.totalIncome}
          </div>
          <div className="text-base sm:text-xl font-bold text-teal-700 dark:text-teal-300 tabular-nums mt-1 truncate">
            {formatCurrency(stats.income, lang, hidden)}
          </div>
        </div>
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 p-3.5 sm:p-4">
          <div className="text-[11px] sm:text-xs font-medium text-rose-700 dark:text-rose-300">
            {t.transactions.totalExpense}
          </div>
          <div className="text-base sm:text-xl font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-1 truncate">
            {formatCurrency(stats.expense, lang, hidden)}
          </div>
        </div>
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-4">
          <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.transactions.netFlow}
          </div>
          <div
            className={`text-base sm:text-xl font-bold tabular-nums mt-1 truncate ${
              stats.net >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {formatCurrency(stats.net, lang, hidden)}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.transactions.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="grid grid-cols-3 md:flex gap-2">
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | TransactionType)}
            className="px-3 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{t.common.all}</option>
            <option value="income">{t.transactions.income}</option>
            <option value="expense">{t.transactions.expense}</option>
            <option value="transfer">{t.transactions.transfer}</option>
          </select>
          <select
            value={walletFilter}
            onChange={(e) => setWalletFilter(e.target.value)}
            className="px-3 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{t.transactions.allWallets}</option>
            {data.wallets.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          <select
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="px-3 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{t.transactions.allMonths}</option>
            {months.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m, lang)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center">
          <p className="text-sm text-slate-500 dark:text-slate-400">{t.transactions.noTx}</p>
        </div>
      ) : (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {filtered.map((tx) => {
            const meta = getCategoryMeta(tx.category);
            const fromW = walletMap.get(tx.walletId)?.name || '—';
            const toW = tx.toWalletId ? walletMap.get(tx.toWalletId)?.name || '—' : '';
            const Icon =
              tx.type === 'income' ? TrendingUp : tx.type === 'transfer' ? ArrowLeftRight : TrendingDown;

            return (
              <div
                key={tx.id}
                className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: meta.color }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {meta[lang]}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {formatDate(tx.date, lang)} •{' '}
                      {tx.type === 'transfer' ? `${fromW} → ${toW}` : fromW}
                    </div>
                    {tx.note && (
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 truncate">
                        {tx.note}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div
                    className={`text-sm sm:text-base font-bold tabular-nums ${
                      tx.type === 'income'
                        ? 'text-teal-600 dark:text-teal-400'
                        : tx.type === 'transfer'
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : tx.type === 'expense' ? '−' : ''}
                    {formatCurrency(tx.amount, lang, hidden)}
                  </div>

                  <div className="flex items-center gap-0.5">
                    {tx.receiptId && (
                      <button
                        type="button"
                        onClick={() => setLightboxId(tx.receiptId!)}
                        className="p-1.5 rounded-lg text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 cursor-pointer"
                        title={t.common.viewReceipt}
                      >
                        <ImageIcon className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(tx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (window.confirm(t.transactions.deleteTxConfirm)) {
                          deleteTransaction(tx.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Transaction Modal */}
      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={t.transactions.editTx}
      >
        {editing && (
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.amount}
              </label>
              <input
                type="number"
                step="any"
                min="0.01"
                required
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xl font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            {editing.type !== 'transfer' && (
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.transactions.category}
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {(editing.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES).map((cat) => {
                    const active = editCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setEditCategory(cat.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                          active
                            ? 'text-white border-transparent'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                        style={active ? { backgroundColor: cat.color } : undefined}
                      >
                        {cat[lang]}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className={`grid gap-3 ${editing.type === 'transfer' ? 'grid-cols-2' : 'grid-cols-1'}`}>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {editing.type === 'transfer' ? t.transactions.fromWallet : t.common.wallet}
                </label>
                <select
                  value={editWalletId}
                  onChange={(e) => setEditWalletId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  {data.wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
              {editing.type === 'transfer' && (
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                    {t.transactions.toWallet}
                  </label>
                  <select
                    value={editToWalletId}
                    onChange={(e) => setEditToWalletId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {data.wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.date}
              </label>
              <input
                type="date"
                value={editDate}
                onChange={(e) => setEditDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.note}
              </label>
              <textarea
                rows={2}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <ReceiptField
              existingReceiptId={editing.receiptId}
              value={editReceipt}
              onChange={setEditReceipt}
            />

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer"
              >
                {t.common.cancel}
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                {t.common.save}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ImageLightbox receiptId={lightboxId} onClose={() => setLightboxId(null)} />
    </div>
  );
};
