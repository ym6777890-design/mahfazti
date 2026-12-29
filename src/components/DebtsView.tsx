import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  List,
  MessageCircle,
  Banknote,
  Edit3,
  Trash2,
  CheckCircle2,
  RotateCcw,
  Image as ImageIcon,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
  Clock,
  Phone,
  StickyNote,
} from 'lucide-react';
import { useApp } from '../store';
import type { DebtEntry, Person, PersonSummary } from '../types';
import {
  computePersonSummaries,
  daysUntil,
  formatCurrency,
  formatDate,
  getDebtStatus,
  todayISO,
} from '../utils';
import { Modal } from './Modal';
import { ReceiptField } from './ReceiptField';
import { ImageLightbox } from './ImageLightbox';
import { WhatsAppModal } from './WhatsAppModal';

type DebtFilter = 'all' | 'lent' | 'borrowed' | 'overdue' | 'upcoming' | 'settled';

export const DebtsView: React.FC = () => {
  const {
    t,
    lang,
    data,
    openQuickAdd,
    updateDebt,
    deleteDebt,
    toggleDebtSettled,
    addPayment,
    deletePayment,
    updatePerson,
    deletePerson,
    showToast,
  } = useApp();

  const hidden = data.settings.hideBalances;
  const BackIcon = lang === 'ar' ? ChevronRight : ChevronLeft;

  const [subTab, setSubTab] = useState<'entries' | 'people'>('entries');
  const [filter, setFilter] = useState<DebtFilter>('all');
  const [search, setSearch] = useState('');
  const [selectedPersonId, setSelectedPersonId] = useState<string | null>(null);

  // Payment modal state
  const [payDebt, setPayDebt] = useState<DebtEntry | null>(null);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(todayISO());
  const [payWalletId, setPayWalletId] = useState('');
  const [payNote, setPayNote] = useState('');
  const [payReceipt, setPayReceipt] = useState<string | null>(null);

  // History modal
  const [historyDebt, setHistoryDebt] = useState<DebtEntry | null>(null);

  // Edit Debt modal
  const [editingDebt, setEditingDebt] = useState<DebtEntry | null>(null);
  const [editPersonName, setEditPersonName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editDueDate, setEditDueDate] = useState('');
  const [editNote, setEditNote] = useState('');
  const [editReceipt, setEditReceipt] = useState<string | null | undefined>(undefined);

  // Edit Person modal
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [epName, setEpName] = useState('');
  const [epPhone, setEpPhone] = useState('');
  const [epNote, setEpNote] = useState('');

  // WhatsApp modal
  const [waState, setWaState] = useState<{
    open: boolean;
    personName: string;
    phone?: string;
    amount: number;
    direction: 'lent' | 'borrowed';
    dueDate?: string;
    note?: string;
  }>({
    open: false,
    personName: '',
    amount: 0,
    direction: 'lent',
  });

  // Lightbox
  const [lightboxId, setLightboxId] = useState<string | null>(null);

  const personMap = useMemo(() => new Map(data.people.map((p) => [p.id, p])), [data.people]);
  const walletMap = useMemo(() => new Map(data.wallets.map((w) => [w.id, w])), [data.wallets]);

  const summaries = useMemo(
    () => computePersonSummaries(data.people, data.debts, data.payments),
    [data.people, data.debts, data.payments]
  );

  const totals = useMemo(() => {
    let lent = 0;
    let borrowed = 0;
    for (const d of data.debts) {
      if (getDebtStatus(d) === 'settled') continue;
      const rem = Math.max(0, d.amount - d.paidAmount);
      if (d.direction === 'lent') lent += rem;
      else borrowed += rem;
    }
    return { lent, borrowed };
  }, [data.debts]);

  const filteredDebts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.debts
      .filter((d) => {
        if (selectedPersonId && d.personId !== selectedPersonId) return false;
        const status = getDebtStatus(d);
        if (filter === 'lent' && (d.direction !== 'lent' || status === 'settled')) return false;
        if (filter === 'borrowed' && (d.direction !== 'borrowed' || status === 'settled')) return false;
        if (filter === 'overdue' && status !== 'overdue') return false;
        if (filter === 'upcoming' && status !== 'upcoming') return false;
        if (filter === 'settled' && status !== 'settled') return false;
        if (q) {
          const person = personMap.get(d.personId);
          const hay = `${person?.name || ''} ${person?.phone || ''} ${d.note || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        const aSettled = getDebtStatus(a) === 'settled' ? 1 : 0;
        const bSettled = getDebtStatus(b) === 'settled' ? 1 : 0;
        if (aSettled !== bSettled) return aSettled - bSettled;
        return b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt);
      });
  }, [data.debts, filter, search, selectedPersonId, personMap]);

  const filteredPeople = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return summaries;
    return summaries.filter((s) =>
      `${s.person.name} ${s.person.phone || ''} ${s.person.note || ''}`.toLowerCase().includes(q)
    );
  }, [summaries, search]);

  const activePersonSummary: PersonSummary | null = useMemo(() => {
    if (!selectedPersonId) return null;
    return summaries.find((s) => s.person.id === selectedPersonId) || null;
  }, [selectedPersonId, summaries]);

  const openPayModal = (debt: DebtEntry) => {
    const rem = Math.max(0, debt.amount - debt.paidAmount);
    setPayDebt(debt);
    setPayAmount(String(rem));
    setPayDate(todayISO());
    setPayWalletId(debt.walletId || data.wallets[0]?.id || '');
    setPayNote('');
    setPayReceipt(null);
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payDebt) return;
    const rem = Math.max(0, payDebt.amount - payDebt.paidAmount);
    const num = Number(payAmount);
    if (!num || Number.isNaN(num) || num <= 0) {
      showToast(t.common.invalidAmount, 'error');
      return;
    }
    await addPayment({
      debtId: payDebt.id,
      amount: Math.min(num, rem + 0.001),
      date: payDate,
      walletId: payWalletId || undefined,
      note: payNote.trim() || undefined,
      receiptDataUrl: payReceipt || undefined,
    });
    setPayDebt(null);
  };

  const openEditDebt = (debt: DebtEntry) => {
    const p = personMap.get(debt.personId);
    setEditingDebt(debt);
    setEditPersonName(p?.name || '');
    setEditPhone(p?.phone || '');
    setEditAmount(String(debt.amount));
    setEditDate(debt.date);
    setEditDueDate(debt.dueDate || '');
    setEditNote(debt.note || '');
    setEditReceipt(undefined);
  };

  const handleEditDebtSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDebt) return;
    const num = Number(editAmount);
    if (!num || num <= 0 || !editPersonName.trim()) {
      showToast(t.common.invalidAmount, 'error');
      return;
    }
    await updateDebt({
      id: editingDebt.id,
      personName: editPersonName.trim(),
      phone: editPhone.trim(),
      amount: num,
      date: editDate,
      dueDate: editDueDate || undefined,
      note: editNote.trim() || undefined,
      receiptDataUrl: editReceipt,
    });
    setEditingDebt(null);
  };

  const openEditPerson = (person: Person) => {
    setEditingPerson(person);
    setEpName(person.name);
    setEpPhone(person.phone || '');
    setEpNote(person.note || '');
  };

  const handleEditPersonSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPerson || !epName.trim()) return;
    updatePerson(editingPerson.id, {
      name: epName.trim(),
      phone: epPhone.trim() || undefined,
      note: epNote.trim() || undefined,
    });
    setEditingPerson(null);
  };

  const renderStatusBadge = (debt: DebtEntry) => {
    const status = getDebtStatus(debt);
    const diff = daysUntil(debt.dueDate);
    if (status === 'settled') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
          <CheckCircle2 className="w-3 h-3 text-emerald-500" />
          {t.debts.badgeSettled}
        </span>
      );
    }
    if (status === 'overdue') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
          <AlertTriangle className="w-3 h-3" />
          {diff !== null ? t.debts.daysOverdue.replace('{n}', String(Math.abs(diff))) : t.debts.badgeOverdue}
        </span>
      );
    }
    if (status === 'upcoming') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300">
          <Clock className="w-3 h-3" />
          {diff === 0
            ? t.debts.dueToday
            : t.debts.daysLeft.replace('{n}', String(diff ?? 0))}
        </span>
      );
    }
    return null;
  };

  const renderDebtCard = (debt: DebtEntry) => {
    const person = personMap.get(debt.personId);
    const remaining = Math.max(0, debt.amount - debt.paidAmount);
    const pct = debt.amount > 0 ? Math.min(100, (debt.paidAmount / debt.amount) * 100) : 0;
    const isSettled = getDebtStatus(debt) === 'settled';
    const isLent = debt.direction === 'lent';
    const payCount = data.payments.filter((p) => p.debtId === debt.id).length;

    return (
      <div
        key={debt.id}
        className={`rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 sm:p-5 transition ${
          isSettled ? 'opacity-75' : 'hover:shadow-md'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                isLent
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400'
              }`}
            >
              {isLent ? <ArrowUpRight className="w-5 h-5" /> : <ArrowDownLeft className="w-5 h-5" />}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedPersonId(debt.personId);
                    setSubTab('entries');
                  }}
                  className="text-base font-bold text-slate-900 dark:text-white hover:text-emerald-600 dark:hover:text-emerald-400 transition truncate cursor-pointer"
                >
                  {person?.name || '—'}
                </button>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                    isLent
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300'
                  }`}
                >
                  {isLent ? t.debts.lent : t.debts.borrowed}
                </span>
                {renderStatusBadge(debt)}
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400 mt-1">
                <span>{formatDate(debt.date, lang)}</span>
                {debt.dueDate && !isSettled && (
                  <span>
                    • {t.common.dueDate}: {formatDate(debt.dueDate, lang)}
                  </span>
                )}
                {debt.walletId && walletMap.get(debt.walletId) && (
                  <span>• {walletMap.get(debt.walletId)!.name}</span>
                )}
              </div>

              {debt.note && (
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl">
                  {debt.note}
                </p>
              )}
            </div>
          </div>

          <div className="sm:text-end shrink-0">
            <div className="text-[11px] text-slate-400">
              {isSettled ? t.common.total : t.common.remaining}
            </div>
            <div
              className={`text-xl font-bold tabular-nums ${
                isSettled
                  ? 'text-slate-500 dark:text-slate-400 line-through'
                  : isLent
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {formatCurrency(isSettled ? debt.amount : remaining, lang, hidden)}
            </div>
            {debt.paidAmount > 0 && !isSettled && (
              <div className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
                {t.common.paid}: {formatCurrency(debt.paidAmount, lang, hidden)} /{' '}
                {formatCurrency(debt.amount, lang, hidden)}
              </div>
            )}
          </div>
        </div>

        {/* Partial repayment bar */}
        {debt.paidAmount > 0 && !isSettled && (
          <div className="mt-3">
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isLent ? 'bg-emerald-500' : 'bg-rose-500'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )}

        {/* Action Row */}
        <div className="flex flex-wrap items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1.5">
            {!isSettled && (
              <button
                type="button"
                onClick={() => openPayModal(debt)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
              >
                <Banknote className="w-3.5 h-3.5" />
                {t.debts.recordPayment}
              </button>
            )}
            {!isSettled && (
              <button
                type="button"
                onClick={() =>
                  setWaState({
                    open: true,
                    personName: person?.name || '',
                    phone: person?.phone,
                    amount: remaining,
                    direction: debt.direction,
                    dueDate: debt.dueDate,
                    note: debt.note,
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-500/25 text-xs font-semibold transition cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                {t.debts.whatsappReminder}
              </button>
            )}
            {payCount > 0 && (
              <button
                type="button"
                onClick={() => setHistoryDebt(debt)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-medium transition cursor-pointer"
              >
                {t.debts.paymentHistory} ({payCount})
              </button>
            )}
            {debt.receiptId && (
              <button
                type="button"
                onClick={() => setLightboxId(debt.receiptId!)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-medium hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" />
                {t.common.viewReceipt}
              </button>
            )}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => toggleDebtSettled(debt.id)}
              title={isSettled ? t.debts.reopenDebt : t.debts.markSettled}
              className="p-1.5 rounded-xl text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition cursor-pointer"
            >
              {isSettled ? <RotateCcw className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => openEditDebt(debt)}
              title={t.common.edit}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              <Edit3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.debts.deleteDebtConfirm)) deleteDebt(debt.id);
              }}
              title={t.common.delete}
              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const filterOptions: { id: DebtFilter; label: string }[] = [
    { id: 'all', label: t.debts.statusAll },
    { id: 'lent', label: t.debts.statusLent },
    { id: 'borrowed', label: t.debts.statusBorrowed },
    { id: 'overdue', label: t.debts.statusOverdue },
    { id: 'upcoming', label: t.debts.statusUpcoming },
    { id: 'settled', label: t.debts.statusSettled },
  ];

  const historyPayments = historyDebt
    ? data.payments.filter((p) => p.debtId === historyDebt.id).sort((a, b) => b.date.localeCompare(a.date))
    : [];

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.debts.title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.debts.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => openQuickAdd('lent', selectedPersonId || undefined)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold shadow-sm transition cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          {t.debts.addDebt}
        </button>
      </div>

      {/* Summary Strip */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 p-4">
          <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
            {t.debts.totalLentOpen}
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-1">
            {formatCurrency(totals.lent, lang, hidden)}
          </div>
        </div>
        <div className="rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200/70 dark:border-rose-500/20 p-4">
          <div className="text-xs font-medium text-rose-700 dark:text-rose-300">
            {t.debts.totalBorrowedOpen}
          </div>
          <div className="text-xl sm:text-2xl font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-1">
            {formatCurrency(totals.borrowed, lang, hidden)}
          </div>
        </div>
      </div>

      {/* Active Person Statement Banner */}
      {activePersonSummary && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-emerald-300/70 dark:border-emerald-500/30 p-4 sm:p-5 space-y-3 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <button
                type="button"
                onClick={() => setSelectedPersonId(null)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline mb-2 cursor-pointer"
              >
                <BackIcon className="w-3.5 h-3.5" />
                {t.common.back}
              </button>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {activePersonSummary.person.name}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">
                  ({t.debts.personStatement})
                </span>
              </h2>
              {activePersonSummary.person.phone && (
                <div className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1" dir="ltr">
                  <Phone className="w-3.5 h-3.5" />
                  {activePersonSummary.person.phone}
                </div>
              )}
              {activePersonSummary.person.note && (
                <div className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300 mt-2 bg-slate-50 dark:bg-slate-800/60 px-3 py-2 rounded-xl">
                  <StickyNote className="w-3.5 h-3.5 mt-0.5 shrink-0 text-amber-500" />
                  <span>{activePersonSummary.person.note}</span>
                </div>
              )}
            </div>

            <div className="text-start sm:text-end">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {activePersonSummary.netBalance > 0.009
                  ? t.debts.netOwesMe
                  : activePersonSummary.netBalance < -0.009
                  ? t.debts.netIOwe
                  : t.debts.netEven}
              </div>
              <div
                className={`text-2xl font-bold tabular-nums ${
                  activePersonSummary.netBalance > 0.009
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : activePersonSummary.netBalance < -0.009
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-slate-500'
                }`}
              >
                {formatCurrency(Math.abs(activePersonSummary.netBalance), lang, hidden)}
              </div>
              <div className="flex flex-wrap sm:justify-end gap-1.5 mt-2">
                {Math.abs(activePersonSummary.netBalance) > 0.009 && (
                  <button
                    type="button"
                    onClick={() =>
                      setWaState({
                        open: true,
                        personName: activePersonSummary.person.name,
                        phone: activePersonSummary.person.phone,
                        amount: Math.abs(activePersonSummary.netBalance),
                        direction: activePersonSummary.netBalance > 0 ? 'lent' : 'borrowed',
                      })
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-green-600 text-white text-xs font-semibold hover:bg-green-700 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    {t.debts.whatsappReminder}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => openEditPerson(activePersonSummary.person)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-medium hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {t.common.edit}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sub-tabs + Search */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-slate-200/70 dark:bg-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setSubTab('entries')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              subTab === 'entries'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <List className="w-4 h-4" />
            {t.debts.tabEntries}
          </button>
          <button
            type="button"
            onClick={() => {
              setSelectedPersonId(null);
              setSubTab('people');
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
              subTab === 'people'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Users className="w-4 h-4" />
            {t.debts.tabPeople} ({data.people.length})
          </button>
        </div>

        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.debts.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Entries View */}
      {subTab === 'entries' ? (
        <>
          <div className="flex flex-wrap gap-1.5">
            {filterOptions.map((opt) => {
              const active = filter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                      : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {filteredDebts.length === 0 ? (
            <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.debts.noDebts}</p>
            </div>
          ) : (
            <div className="space-y-3">{filteredDebts.map(renderDebtCard)}</div>
          )}
        </>
      ) : (
        /* People Statement Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPeople.length === 0 ? (
            <div className="md:col-span-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-10 text-center">
              <p className="text-sm text-slate-500 dark:text-slate-400">{t.debts.noPeople}</p>
            </div>
          ) : (
            filteredPeople.map((s) => {
              const netLabel =
                s.netBalance > 0.009
                  ? t.debts.netOwesMe
                  : s.netBalance < -0.009
                  ? t.debts.netIOwe
                  : t.debts.netEven;
              return (
                <div
                  key={s.person.id}
                  className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col justify-between gap-4 hover:shadow-md transition"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">
                        {s.person.name}
                      </h3>
                      {s.person.phone && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5" dir="ltr">
                          {s.person.phone}
                        </div>
                      )}
                      {s.person.note && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 line-clamp-2">
                          {s.person.note}
                        </p>
                      )}
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-[11px] text-slate-400">{netLabel}</div>
                      <div
                        className={`text-lg font-bold tabular-nums ${
                          s.netBalance > 0.009
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : s.netBalance < -0.009
                            ? 'text-rose-600 dark:text-rose-400'
                            : 'text-slate-500'
                        }`}
                      >
                        {formatCurrency(Math.abs(s.netBalance), lang, hidden)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 p-2.5">
                      <div className="text-emerald-700 dark:text-emerald-300">{t.debts.statusLent}</div>
                      <div className="font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5">
                        {formatCurrency(s.totalLentRemaining, lang, hidden)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 p-2.5">
                      <div className="text-rose-700 dark:text-rose-300">{t.debts.statusBorrowed}</div>
                      <div className="font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5">
                        {formatCurrency(s.totalBorrowedRemaining, lang, hidden)}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPersonId(s.person.id);
                          setSubTab('entries');
                          setFilter('all');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                      >
                        {t.debts.personStatement}
                      </button>
                      {Math.abs(s.netBalance) > 0.009 && (
                        <button
                          type="button"
                          onClick={() =>
                            setWaState({
                              open: true,
                              personName: s.person.name,
                              phone: s.person.phone,
                              amount: Math.abs(s.netBalance),
                              direction: s.netBalance > 0 ? 'lent' : 'borrowed',
                            })
                          }
                          className="p-1.5 rounded-xl bg-green-50 dark:bg-green-500/15 text-green-700 dark:text-green-300 hover:bg-green-100 cursor-pointer"
                          title={t.debts.whatsappReminder}
                        >
                          <MessageCircle className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditPerson(s.person)}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (window.confirm(t.debts.deletePersonConfirm)) {
                            deletePerson(s.person.id);
                          }
                        }}
                        className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Record Payment Modal */}
      <Modal
        open={Boolean(payDebt)}
        onClose={() => setPayDebt(null)}
        title={t.debts.recordPayment}
        subtitle={
          payDebt
            ? `${personMap.get(payDebt.personId)?.name || ''} • ${t.common.remaining}: ${formatCurrency(
                Math.max(0, payDebt.amount - payDebt.paidAmount),
                lang,
                false
              )}`
            : undefined
        }
      >
        {payDebt && (
          <form onSubmit={handlePaySubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  {t.debts.paymentAmount}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPayAmount(String(Math.max(0, payDebt.amount - payDebt.paidAmount)))
                  }
                  className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
                >
                  {t.debts.payFull}
                </button>
              </div>
              <input
                type="number"
                step="any"
                min="0.01"
                inputMode="decimal"
                autoFocus
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-2xl font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.common.date}
                </label>
                <input
                  type="date"
                  value={payDate}
                  onChange={(e) => setPayDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.common.wallet}
                </label>
                <select
                  value={payWalletId}
                  onChange={(e) => setPayWalletId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="">{t.common.noWallet}</option>
                  {data.wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.note} <span className="text-slate-400">({t.common.optional})</span>
              </label>
              <input
                type="text"
                value={payNote}
                onChange={(e) => setPayNote(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <ReceiptField value={payReceipt} onChange={setPayReceipt} />

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setPayDebt(null)}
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

      {/* Payment History Modal */}
      <Modal
        open={Boolean(historyDebt)}
        onClose={() => setHistoryDebt(null)}
        title={t.debts.paymentHistory}
        subtitle={historyDebt ? personMap.get(historyDebt.personId)?.name : undefined}
      >
        {historyPayments.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-6">{t.debts.noPayments}</p>
        ) : (
          <div className="space-y-2.5">
            {historyPayments.map((pay) => (
              <div
                key={pay.id}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
              >
                <div className="min-w-0">
                  <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                    {formatCurrency(pay.amount, lang, hidden)}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDate(pay.date, lang)}
                    {pay.walletId && walletMap.get(pay.walletId)
                      ? ` • ${walletMap.get(pay.walletId)!.name}`
                      : ''}
                    {pay.note ? ` • ${pay.note}` : ''}
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  {pay.receiptId && (
                    <button
                      type="button"
                      onClick={() => setLightboxId(pay.receiptId!)}
                      className="p-1.5 rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/10 cursor-pointer"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.debts.deletePaymentConfirm)) {
                        deletePayment(pay.id);
                      }
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Edit Debt Modal */}
      <Modal
        open={Boolean(editingDebt)}
        onClose={() => setEditingDebt(null)}
        title={t.debts.editDebt}
      >
        {editingDebt && (
          <form onSubmit={handleEditDebtSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.debts.personName}
                </label>
                <input
                  type="text"
                  required
                  value={editPersonName}
                  onChange={(e) => setEditPersonName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.debts.phone}
                </label>
                <input
                  type="tel"
                  dir="ltr"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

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
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-lg font-bold text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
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
                  {t.common.dueDate}
                </label>
                <input
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.common.note}
              </label>
              <textarea
                rows={3}
                value={editNote}
                onChange={(e) => setEditNote(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
              />
            </div>

            <ReceiptField
              existingReceiptId={editingDebt.receiptId}
              value={editReceipt}
              onChange={setEditReceipt}
            />

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingDebt(null)}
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

      {/* Edit Person Modal */}
      <Modal
        open={Boolean(editingPerson)}
        onClose={() => setEditingPerson(null)}
        title={t.debts.editPerson}
      >
        <form onSubmit={handleEditPersonSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.debts.personName}
            </label>
            <input
              type="text"
              required
              value={epName}
              onChange={(e) => setEpName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.debts.phone}
            </label>
            <input
              type="tel"
              dir="ltr"
              value={epPhone}
              onChange={(e) => setEpPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
              {t.debts.personNote}
            </label>
            <textarea
              rows={3}
              value={epNote}
              onChange={(e) => setEpNote(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
            />
          </div>
          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setEditingPerson(null)}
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
      </Modal>

      {/* WhatsApp Reminder Modal */}
      <WhatsAppModal
        open={waState.open}
        onClose={() => setWaState((prev) => ({ ...prev, open: false }))}
        personName={waState.personName}
        initialPhone={waState.phone}
        amount={waState.amount}
        direction={waState.direction}
        dueDate={waState.dueDate}
        note={waState.note}
      />

      {/* Image Lightbox */}
      <ImageLightbox receiptId={lightboxId} onClose={() => setLightboxId(null)} />
    </div>
  );
};
