import React, { useState } from 'react';
import {
  Plus,
  ArrowLeftRight,
  Wallet as WalletIcon,
  Landmark,
  Smartphone,
  CreditCard,
  PiggyBank,
  CircleDollarSign,
  Edit3,
  Trash2,
} from 'lucide-react';
import { useApp } from '../store';
import { WALLET_TYPE_LABELS } from '../i18n';
import type { Wallet, WalletType } from '../types';
import { formatCurrency } from '../utils';
import { Modal } from './Modal';

const WALLET_COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f97316', '#ec4899', '#06b6d4', '#eab308', '#64748b'];

function getWalletIcon(type: WalletType) {
  switch (type) {
    case 'bank':
      return Landmark;
    case 'mobile_wallet':
      return Smartphone;
    case 'card':
      return CreditCard;
    case 'savings':
      return PiggyBank;
    case 'cash':
      return WalletIcon;
    default:
      return CircleDollarSign;
  }
}

export const WalletsView: React.FC = () => {
  const {
    t,
    lang,
    data,
    totalCash,
    addWallet,
    updateWallet,
    deleteWallet,
    openQuickAdd,
    showToast,
  } = useApp();

  const hidden = data.settings.hideBalances;
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Wallet | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<WalletType>('cash');
  const [balance, setBalance] = useState('');
  const [color, setColor] = useState(WALLET_COLORS[0]);
  const [note, setNote] = useState('');

  const openAdd = () => {
    setEditing(null);
    setName('');
    setType('cash');
    setBalance('0');
    setColor(WALLET_COLORS[data.wallets.length % WALLET_COLORS.length]);
    setNote('');
    setModalOpen(true);
  };

  const openEdit = (w: Wallet) => {
    setEditing(w);
    setName(w.name);
    setType(w.type);
    setBalance(String(w.balance));
    setColor(w.color);
    setNote(w.note || '');
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast(t.common.requiredField, 'error');
      return;
    }
    const num = Number(balance || 0);
    if (Number.isNaN(num)) {
      showToast(t.common.invalidAmount, 'error');
      return;
    }
    if (editing) {
      updateWallet(editing.id, {
        name: name.trim(),
        type,
        balance: num,
        color,
        note: note.trim() || undefined,
      });
    } else {
      addWallet({
        name: name.trim(),
        type,
        balance: num,
        color,
        note: note.trim() || undefined,
      });
    }
    setModalOpen(false);
  };

  const handleDelete = (w: Wallet) => {
    if (data.wallets.length <= 1) {
      showToast(t.wallets.cannotDeleteLast, 'error');
      return;
    }
    if (window.confirm(t.wallets.deleteWalletConfirm)) {
      deleteWallet(w.id);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.wallets.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.wallets.subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => openQuickAdd('transfer')}
            disabled={data.wallets.length < 2}
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-3.5 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4 text-indigo-500 shrink-0" />
            {t.wallets.transferBtn}
          </button>
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 whitespace-nowrap px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" />
            {t.wallets.addWallet}
          </button>
        </div>
      </div>

      {/* Total Card */}
      <div className="rounded-3xl bg-gradient-to-br from-slate-900 to-blue-950 text-white p-6 shadow-lg">
        <div className="text-xs font-medium text-blue-200/90">{t.wallets.totalBalance}</div>
        <div className="text-3xl sm:text-4xl font-bold tabular-nums mt-1.5">
          {formatCurrency(totalCash, lang, hidden)}
        </div>
      </div>

      {/* Grid of Wallets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {data.wallets.map((w) => {
          const Icon = getWalletIcon(w.type);
          const pct = totalCash > 0 ? Math.max(0, Math.min(100, (w.balance / totalCash) * 100)) : 0;
          return (
            <div
              key={w.id}
              className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm"
                      style={{ backgroundColor: w.color }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {w.name}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {WALLET_TYPE_LABELS[w.type][lang]}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(w)}
                      className="p-2 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                      aria-label={t.common.edit}
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(w)}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer"
                      aria-label={t.common.delete}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-5">
                  <div
                    className={`text-2xl font-bold tabular-nums ${
                      w.balance < 0
                        ? 'text-rose-600 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {formatCurrency(w.balance, lang, hidden)}
                  </div>
                  {w.note && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                      {w.note}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${hidden ? 0 : pct}%`, backgroundColor: w.color }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t.wallets.editWallet : t.wallets.addWallet}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.wallets.walletName}
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t.wallets.walletNamePlaceholder}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.wallets.walletType}
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as WalletType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {(Object.keys(WALLET_TYPE_LABELS) as WalletType[]).map((key) => (
                  <option key={key} value={key}>
                    {WALLET_TYPE_LABELS[key][lang]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.wallets.balance}
              </label>
              <input
                type="number"
                step="any"
                inputMode="decimal"
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">
              {t.wallets.color}
            </label>
            <div className="flex flex-wrap gap-2">
              {WALLET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition cursor-pointer ${
                    color === c ? 'ring-2 ring-offset-2 ring-slate-900 dark:ring-white dark:ring-offset-slate-900 scale-110' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.common.note} <span className="text-slate-400">({t.common.optional})</span>
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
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
      </Modal>
    </div>
  );
};
