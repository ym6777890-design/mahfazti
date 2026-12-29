import React, { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  ArrowDownLeft,
  TrendingDown,
  TrendingUp,
  ArrowLeftRight,
} from 'lucide-react';
import { useApp } from '../store';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../i18n';
import type { CategoryId } from '../types';
import { todayISO } from '../utils';
import { Modal } from './Modal';
import { ReceiptField } from './ReceiptField';

export const QuickAddModal: React.FC = () => {
  const {
    t,
    lang,
    data,
    quickAdd,
    closeQuickAdd,
    addDebt,
    addTransaction,
    showToast,
  } = useApp();

  const [mode, setMode] = useState(quickAdd.mode);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(todayISO());
  const [dueDate, setDueDate] = useState('');
  const [note, setNote] = useState('');
  const [walletId, setWalletId] = useState('');
  const [toWalletId, setToWalletId] = useState('');
  const [affectWallet, setAffectWallet] = useState(true);
  const [personName, setPersonName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState<CategoryId>('food');
  const [receipt, setReceipt] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!quickAdd.open) return;
    setMode(quickAdd.mode);
    setAmount('');
    setDate(todayISO());
    setDueDate('');
    setNote('');
    setReceipt(null);
    setAffectWallet(true);
    const defaultW = data.wallets[0]?.id || '';
    const secondW = data.wallets[1]?.id || defaultW;
    setWalletId(defaultW);
    setToWalletId(secondW);
    setCategory(quickAdd.mode === 'income' ? 'salary' : 'food');

    if (quickAdd.preselectedPersonId) {
      const p = data.people.find((item) => item.id === quickAdd.preselectedPersonId);
      setPersonName(p?.name || '');
      setPhone(p?.phone || '');
    } else {
      setPersonName('');
      setPhone('');
    }
  }, [quickAdd, data.wallets, data.people]);

  const switchMode = (nextMode: typeof mode) => {
    setMode(nextMode);
    if (nextMode === 'income') setCategory('salary');
    if (nextMode === 'expense') setCategory('food');
  };

  const handlePersonInput = (val: string) => {
    setPersonName(val);
    const matched = data.people.find((p) => p.name.trim().toLowerCase() === val.trim().toLowerCase());
    if (matched?.phone && !phone) setPhone(matched.phone);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || Number.isNaN(num) || num <= 0) {
      showToast(t.common.invalidAmount, 'error');
      return;
    }

    setSubmitting(true);
    try {
      if (mode === 'lent' || mode === 'borrowed') {
        if (!personName.trim()) {
          showToast(t.common.requiredField, 'error');
          setSubmitting(false);
          return;
        }
        await addDebt({
          personName: personName.trim(),
          phone: phone.trim() || undefined,
          direction: mode,
          amount: num,
          walletId: walletId || undefined,
          affectWallet: affectWallet && Boolean(walletId),
          date,
          dueDate: dueDate || undefined,
          note: note.trim() || undefined,
          receiptDataUrl: receipt || undefined,
        });
      } else {
        if (!walletId) {
          showToast(t.common.requiredField, 'error');
          setSubmitting(false);
          return;
        }
        if (mode === 'transfer' && (!toWalletId || toWalletId === walletId)) {
          showToast(t.transactions.sameWalletError, 'error');
          setSubmitting(false);
          return;
        }
        await addTransaction({
          type: mode,
          amount: num,
          category: mode === 'transfer' ? 'transfer' : category,
          walletId,
          toWalletId: mode === 'transfer' ? toWalletId : undefined,
          date,
          note: note.trim() || undefined,
          receiptDataUrl: receipt || undefined,
        });
      }
      closeQuickAdd();
    } finally {
      setSubmitting(false);
    }
  };

  const tabs: { id: typeof mode; label: string; icon: React.ElementType; activeCls: string }[] = [
    {
      id: 'lent',
      label: t.dashboard.quickLent,
      icon: ArrowUpRight,
      activeCls: 'bg-emerald-600 text-white shadow-sm',
    },
    {
      id: 'borrowed',
      label: t.dashboard.quickBorrowed,
      icon: ArrowDownLeft,
      activeCls: 'bg-rose-600 text-white shadow-sm',
    },
    {
      id: 'expense',
      label: t.dashboard.quickExpense,
      icon: TrendingDown,
      activeCls: 'bg-orange-600 text-white shadow-sm',
    },
    {
      id: 'income',
      label: t.dashboard.quickIncome,
      icon: TrendingUp,
      activeCls: 'bg-teal-600 text-white shadow-sm',
    },
    {
      id: 'transfer',
      label: t.transactions.transfer,
      icon: ArrowLeftRight,
      activeCls: 'bg-indigo-600 text-white shadow-sm',
    },
  ];

  const categories = mode === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  return (
    <Modal open={quickAdd.open} onClose={closeQuickAdd} title={t.common.quickAdd} maxWidth="max-w-lg">
      <div className="grid grid-cols-5 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800 mb-5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => switchMode(tab.id)}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1 py-2 px-1 rounded-xl text-[11px] font-semibold transition cursor-pointer ${
                active ? tab.activeCls : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-slate-700/60'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Amount */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {t.common.amount}
          </label>
          <input
            type="number"
            step="any"
            min="0.01"
            inputMode="decimal"
            autoFocus
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            required
            className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-2xl font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Debt-specific fields */}
        {(mode === 'lent' || mode === 'borrowed') && (
          <>
            <p className="text-xs text-slate-500 dark:text-slate-400 -mt-2">
              {mode === 'lent' ? t.debts.lentDesc : t.debts.borrowedDesc}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.debts.personName}
                </label>
                <input
                  type="text"
                  list="mahfazti-people-list"
                  value={personName}
                  onChange={(e) => handlePersonInput(e.target.value)}
                  placeholder={t.debts.personNamePlaceholder}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
                <datalist id="mahfazti-people-list">
                  {data.people.map((p) => (
                    <option key={p.id} value={p.name} />
                  ))}
                </datalist>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.debts.phone} <span className="text-slate-400">({t.common.optional})</span>
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t.debts.phonePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>
          </>
        )}

        {/* Income/Expense category */}
        {(mode === 'income' || mode === 'expense') && (
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.transactions.category}
            </label>
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                      active
                        ? 'text-white border-transparent shadow-sm'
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

        {/* Wallet selection */}
        {mode === 'transfer' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.transactions.fromWallet}
              </label>
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {data.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.transactions.toWallet}
              </label>
              <select
                value={toWalletId}
                onChange={(e) => setToWalletId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {data.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : mode === 'lent' || mode === 'borrowed' ? (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-3 space-y-2.5">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={affectWallet}
                onChange={(e) => setAffectWallet(e.target.checked)}
                className="w-4 h-4 accent-emerald-600 rounded"
              />
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                {t.debts.affectWallet}
              </span>
            </label>
            {affectWallet && (
              <select
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {data.wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.common.wallet}
            </label>
            <select
              value={walletId}
              onChange={(e) => setWalletId(e.target.value)}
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

        {/* Dates */}
        <div className={`grid gap-3 ${mode === 'lent' || mode === 'borrowed' ? 'grid-cols-2' : 'grid-cols-1'}`}>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.common.date}
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          {(mode === 'lent' || mode === 'borrowed') && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.dueDate} <span className="text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>

        {/* Notes */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {t.common.note} <span className="text-slate-400">({t.common.optional})</span>
          </label>
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={lang === 'ar' ? 'اكتب السبب أو أي تفاصيل تفيدك...' : 'Reason or helpful details...'}
            className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>

        {/* Receipt Attachment */}
        <ReceiptField value={receipt} onChange={setReceipt} />

        <div className="flex gap-2.5 pt-2">
          <button
            type="button"
            onClick={closeQuickAdd}
            className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            {t.common.cancel}
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            {t.common.save}
          </button>
        </div>
      </form>
    </Modal>
  );
};
