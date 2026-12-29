import React, { useMemo } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Wallet as WalletIcon,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Clock,
  ChevronRight,
  ChevronLeft,
  Eye,
  EyeOff,
  Plus,
  Sparkles,
  CheckCircle2,
  ArrowLeftRight,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts';
import { useApp } from '../store';
import { getCategoryLabel } from '../i18n';
import { currentMonthISO, formatCurrency, formatDate, getDebtStatus } from '../utils';

export const DashboardView: React.FC = () => {
  const {
    t,
    lang,
    data,
    totalCash,
    totalOwedToMe,
    totalIOwe,
    netWorth,
    toggleHideBalances,
    setActiveTab,
    openQuickAdd,
  } = useApp();

  const hidden = data.settings.hideBalances;
  const Chevron = lang === 'ar' ? ChevronLeft : ChevronRight;
  const monthKey = currentMonthISO();

  const alerts = useMemo(() => {
    let overdue = 0;
    let upcoming = 0;
    const dueList = data.debts
      .filter((d) => {
        const s = getDebtStatus(d);
        if (s === 'overdue') {
          overdue += 1;
          return true;
        }
        if (s === 'upcoming') {
          upcoming += 1;
          return true;
        }
        return false;
      })
      .sort((a, b) => (a.dueDate || '').localeCompare(b.dueDate || ''))
      .slice(0, 4);
    return { overdue, upcoming, dueList };
  }, [data.debts]);

  const monthStats = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of data.transactions) {
      if (!tx.date.startsWith(monthKey)) continue;
      if (tx.type === 'income') income += tx.amount;
      else if (tx.type === 'expense') expense += tx.amount;
    }
    return { income, expense, net: income - expense };
  }, [data.transactions, monthKey]);

  const personMap = useMemo(() => new Map(data.people.map((p) => [p.id, p])), [data.people]);

  const recentActivity = useMemo(() => {
    type Item = {
      id: string;
      date: string;
      createdAt: string;
      kind: 'lent' | 'borrowed' | 'income' | 'expense' | 'transfer';
      title: string;
      subtitle?: string;
      amount: number;
    };
    const items: Item[] = [];
    for (const d of data.debts) {
      const p = personMap.get(d.personId);
      items.push({
        id: d.id,
        date: d.date,
        createdAt: d.createdAt,
        kind: d.direction,
        title: p?.name || '—',
        subtitle: d.note || (d.direction === 'lent' ? t.debts.lent : t.debts.borrowed),
        amount: d.amount,
      });
    }
    for (const tx of data.transactions) {
      items.push({
        id: tx.id,
        date: tx.date,
        createdAt: tx.createdAt,
        kind: tx.type,
        title: getCategoryLabel(tx.category, lang),
        subtitle: tx.note,
        amount: tx.amount,
      });
    }
    return items
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
      .slice(0, 6);
  }, [data.debts, data.transactions, personMap, lang, t.debts.lent, t.debts.borrowed]);

  const chartData = [
    { name: t.dashboard.incomeLabel, value: monthStats.income, color: '#10b981' },
    { name: t.dashboard.expenseLabel, value: monthStats.expense, color: '#f43f5e' },
  ];

  const isBrandNew =
    data.debts.length === 0 &&
    data.transactions.length === 0 &&
    data.wallets.every((w) => w.balance === 0);

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {t.dashboard.greeting}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            {t.appTagline}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleHideBalances}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            {hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{hidden ? t.common.showBalances : t.common.hideBalances}</span>
          </button>
        </div>
      </div>

      {/* Hero Net Worth Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 text-white p-6 sm:p-7 shadow-xl">
        <div className="absolute -top-20 -end-20 w-64 h-64 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-400/20 mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              {t.dashboard.netWorth}
            </div>
            <div className="text-3xl sm:text-5xl font-bold tabular-nums tracking-tight">
              {formatCurrency(netWorth, lang, hidden)}
            </div>
            <p className="text-xs sm:text-sm text-slate-300/80 mt-2">
              {t.dashboard.netWorthHint}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2">
            <button
              type="button"
              onClick={() => openQuickAdd('lent')}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-xs transition cursor-pointer"
            >
              <ArrowUpRight className="w-4 h-4" />
              {t.dashboard.quickLent}
            </button>
            <button
              type="button"
              onClick={() => openQuickAdd('borrowed')}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/15 transition cursor-pointer"
            >
              <ArrowDownLeft className="w-4 h-4" />
              {t.dashboard.quickBorrowed}
            </button>
            <button
              type="button"
              onClick={() => openQuickAdd('expense')}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/35 text-rose-100 font-semibold text-xs border border-rose-400/25 transition cursor-pointer"
            >
              <TrendingDown className="w-4 h-4" />
              {t.dashboard.quickExpense}
            </button>
            <button
              type="button"
              onClick={() => openQuickAdd('income')}
              className="flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-teal-500/25 hover:bg-teal-500/35 text-teal-100 font-semibold text-xs border border-teal-400/25 transition cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              {t.dashboard.quickIncome}
            </button>
          </div>
        </div>
      </div>

      {/* Welcome Callout for empty state */}
      {isBrandNew && (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              {t.dashboard.emptyWelcomeTitle}
            </h3>
            <p className="text-xs text-emerald-800/80 dark:text-emerald-300/80 mt-1 leading-relaxed">
              {t.dashboard.emptyWelcomeBody}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('wallets')}
            className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            {t.dashboard.manageWallets}
          </button>
        </div>
      )}

      {/* 3 Primary Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('wallets')}
          className="text-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-blue-400/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <WalletIcon className="w-5 h-5" />
            </div>
            <Chevron className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition" />
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.availableCash}
          </div>
          <div className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tabular-nums mt-1">
            {formatCurrency(totalCash, lang, hidden)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('debts')}
          className="text-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-emerald-400/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <ArrowUpRight className="w-5 h-5" />
            </div>
            <Chevron className="w-4 h-4 text-slate-300 group-hover:text-emerald-500 transition" />
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.owedToMe}
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums mt-1">
            {formatCurrency(totalOwedToMe, lang, hidden)}
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('debts')}
          className="text-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 hover:border-rose-400/60 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
            <Chevron className="w-4 h-4 text-slate-300 group-hover:text-rose-500 transition" />
          </div>
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t.dashboard.iOwe}
          </div>
          <div className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400 tabular-nums mt-1">
            {formatCurrency(totalIOwe, lang, hidden)}
          </div>
        </button>
      </div>

      {/* Wallets Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.dashboard.walletsTitle}
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab('wallets')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
          >
            {t.dashboard.manageWallets}
            <Chevron className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {data.wallets.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => setActiveTab('wallets')}
              className="text-start rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-4 hover:shadow-md transition cursor-pointer"
            >
              <div className="flex items-center gap-2 mb-2.5">
                <span
                  className="w-3 h-3 rounded-full shrink-0"
                  style={{ backgroundColor: w.color }}
                />
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                  {w.name}
                </span>
              </div>
              <div className="text-base sm:text-lg font-bold text-slate-900 dark:text-white tabular-nums">
                {formatCurrency(w.balance, lang, hidden)}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Alerts + Monthly Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Alerts */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.dashboard.alertsTitle}
            </h2>
            <div className="flex items-center gap-1.5">
              {alerts.overdue > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="w-3 h-3" />
                  {alerts.overdue} {t.dashboard.overdueCount}
                </span>
              )}
              {alerts.upcoming > 0 && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  <Clock className="w-3 h-3" />
                  {alerts.upcoming} {t.dashboard.upcomingCount}
                </span>
              )}
            </div>
          </div>

          {alerts.dueList.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center text-slate-400">
              <CheckCircle2 className="w-9 h-9 text-emerald-500/70 mb-2" />
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                {t.dashboard.noAlerts}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {alerts.dueList.map((d) => {
                const person = personMap.get(d.personId);
                const status = getDebtStatus(d);
                const remaining = Math.max(0, d.amount - d.paidAmount);
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveTab('debts')}
                    className="w-full flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 transition text-start cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {person?.name || '—'}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        <span
                          className={
                            status === 'overdue'
                              ? 'text-rose-600 dark:text-rose-400 font-semibold'
                              : 'text-amber-600 dark:text-amber-400 font-semibold'
                          }
                        >
                          {status === 'overdue' ? t.debts.badgeOverdue : t.debts.badgeUpcoming}
                        </span>
                        {d.dueDate && <span>• {formatDate(d.dueDate, lang)}</span>}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-bold tabular-nums shrink-0 ${
                        d.direction === 'lent'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {formatCurrency(remaining, lang, hidden)}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Monthly Cashflow Mini Chart */}
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.dashboard.monthlyOverview}
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
            >
              {t.nav.analytics}
              <Chevron className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 p-2.5">
              <div className="text-[11px] text-emerald-700 dark:text-emerald-300">
                {t.dashboard.incomeLabel}
              </div>
              <div className="text-sm font-bold text-emerald-700 dark:text-emerald-300 tabular-nums mt-0.5 truncate">
                {formatCurrency(monthStats.income, lang, hidden)}
              </div>
            </div>
            <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 p-2.5">
              <div className="text-[11px] text-rose-700 dark:text-rose-300">
                {t.dashboard.expenseLabel}
              </div>
              <div className="text-sm font-bold text-rose-700 dark:text-rose-300 tabular-nums mt-0.5 truncate">
                {formatCurrency(monthStats.expense, lang, hidden)}
              </div>
            </div>
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-2.5">
              <div className="text-[11px] text-slate-600 dark:text-slate-300">
                {t.dashboard.monthlyNet}
              </div>
              <div className="text-sm font-bold text-slate-900 dark:text-white tabular-nums mt-0.5 truncate">
                {formatCurrency(monthStats.net, lang, hidden)}
              </div>
            </div>
          </div>

          <div className="h-36 w-full" dir="ltr">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 4, right: 8, left: 8, bottom: 0 }}>
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(148, 163, 184, 0.12)' }}
                  contentStyle={{
                    borderRadius: 12,
                    border: 'none',
                    backgroundColor: '#0f172a',
                    color: '#fff',
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [formatCurrency(v, lang, hidden), '']}
                />
                <Bar dataKey="value" radius={[10, 10, 4, 4]} barSize={56}>
                  {chartData.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recent Activity */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {t.dashboard.recentActivity}
          </h2>
          <button
            type="button"
            onClick={() => setActiveTab('transactions')}
            className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:underline inline-flex items-center gap-0.5 cursor-pointer"
          >
            {t.dashboard.viewAll}
            <Chevron className="w-3.5 h-3.5" />
          </button>
        </div>

        {recentActivity.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">{t.common.noData}</p>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {recentActivity.map((item) => {
              const isPositive = item.kind === 'income' || item.kind === 'borrowed';
              const badgeColor =
                item.kind === 'lent'
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : item.kind === 'borrowed'
                  ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400'
                  : item.kind === 'income'
                  ? 'bg-teal-50 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400'
                  : item.kind === 'transfer'
                  ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400'
                  : 'bg-orange-50 dark:bg-orange-500/15 text-orange-600 dark:text-orange-400';

              const Icon =
                item.kind === 'lent'
                  ? ArrowUpRight
                  : item.kind === 'borrowed'
                  ? ArrowDownLeft
                  : item.kind === 'income'
                  ? TrendingUp
                  : item.kind === 'transfer'
                  ? ArrowLeftRight
                  : TrendingDown;

              return (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${badgeColor}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {formatDate(item.date, lang)}
                        {item.subtitle ? ` • ${item.subtitle}` : ''}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`text-sm font-bold tabular-nums shrink-0 ${
                      item.kind === 'transfer'
                        ? 'text-indigo-600 dark:text-indigo-400'
                        : item.kind === 'lent'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : isPositive
                        ? 'text-teal-600 dark:text-teal-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {item.kind === 'transfer' ? '' : item.kind === 'expense' ? '−' : '+'}
                    {formatCurrency(item.amount, lang, hidden)}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
