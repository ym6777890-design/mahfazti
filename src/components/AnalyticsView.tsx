import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { TrendingUp, PieChart as PieIcon, Award, Wallet } from 'lucide-react';
import { useApp } from '../store';
import { getCategoryMeta } from '../i18n';
import { currentMonthISO, formatCurrency, formatMonthLabel } from '../utils';

export const AnalyticsView: React.FC = () => {
  const { t, lang, data, totalOwedToMe, totalIOwe } = useApp();
  const hidden = data.settings.hideBalances;
  const thisMonth = currentMonthISO();

  const last6Months = useMemo(() => {
    const now = new Date();
    const list: { key: string; label: string; income: number; expense: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      list.push({
        key,
        label: formatMonthLabel(key, lang),
        income: 0,
        expense: 0,
      });
    }
    const map = new Map(list.map((m) => [m.key, m]));
    for (const tx of data.transactions) {
      const bucket = map.get(tx.date.slice(0, 7));
      if (!bucket) continue;
      if (tx.type === 'income') bucket.income += tx.amount;
      else if (tx.type === 'expense') bucket.expense += tx.amount;
    }
    return list;
  }, [data.transactions, lang]);

  const expenseBreakdown = useMemo(() => {
    const totals = new Map<string, number>();
    for (const tx of data.transactions) {
      if (tx.type !== 'expense') continue;
      totals.set(tx.category, (totals.get(tx.category) || 0) + tx.amount);
    }
    return Array.from(totals.entries())
      .map(([cat, value]) => {
        const meta = getCategoryMeta(cat as never);
        return { name: meta[lang], value, color: meta.color };
      })
      .sort((a, b) => b.value - a.value);
  }, [data.transactions, lang]);

  const insights = useMemo(() => {
    const monthIncome = data.transactions
      .filter((tx) => tx.type === 'income' && tx.date.startsWith(thisMonth))
      .reduce((s, tx) => s + tx.amount, 0);
    const monthExpense = data.transactions
      .filter((tx) => tx.type === 'expense' && tx.date.startsWith(thisMonth))
      .reduce((s, tx) => s + tx.amount, 0);
    const savingRate =
      monthIncome > 0 ? Math.round(((monthIncome - monthExpense) / monthIncome) * 100) : null;
    const activeMonths = last6Months.filter((m) => m.expense > 0).length;
    const totalExp6 = last6Months.reduce((s, m) => s + m.expense, 0);
    const avgMonthlyExpense = activeMonths > 0 ? totalExp6 / activeMonths : 0;
    const topCategory = expenseBreakdown[0] || null;
    return { monthIncome, monthExpense, savingRate, avgMonthlyExpense, topCategory };
  }, [data.transactions, thisMonth, last6Months, expenseBreakdown]);

  const debtChartData = [
    { name: t.analytics.lentOpen, value: totalOwedToMe, color: '#10b981' },
    { name: t.analytics.borrowedOpen, value: totalIOwe, color: '#f43f5e' },
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.analytics.title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.analytics.subtitle}</p>
      </div>

      {/* Insight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <Award className="w-4 h-4 text-amber-500" />
            {t.analytics.topCategory}
          </div>
          <div className="text-lg font-bold text-slate-900 dark:text-white truncate">
            {insights.topCategory ? insights.topCategory.name : '—'}
          </div>
          {insights.topCategory && (
            <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-0.5">
              {formatCurrency(insights.topCategory.value, lang, hidden)}
            </div>
          )}
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            {t.analytics.savingRate}
          </div>
          <div
            className={`text-2xl font-bold tabular-nums ${
              insights.savingRate === null
                ? 'text-slate-400'
                : insights.savingRate >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {insights.savingRate === null ? '—' : hidden ? '••%' : `${insights.savingRate}%`}
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
            <Wallet className="w-4 h-4 text-blue-500" />
            {t.analytics.avgMonthlyExpense}
          </div>
          <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(insights.avgMonthlyExpense, lang, hidden)}
          </div>
        </div>
      </div>

      {/* 6-Month Bar Chart */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
        <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
          {t.analytics.monthlyComparison}
        </h2>
        <div className="h-72 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={last6Months} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#94a3b8', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                width={52}
                tickFormatter={(v: number) => (hidden ? '••' : String(v))}
              />
              <Tooltip
                cursor={{ fill: 'rgba(148,163,184,0.08)' }}
                contentStyle={{
                  borderRadius: 12,
                  border: 'none',
                  backgroundColor: '#0f172a',
                  color: '#fff',
                  fontSize: 12,
                }}
                formatter={(value: number) => formatCurrency(value, lang, hidden)}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar
                dataKey="income"
                name={t.analytics.incomeTotal}
                fill="#10b981"
                radius={[8, 8, 2, 2]}
              />
              <Bar
                dataKey="expense"
                name={t.analytics.expenseTotal}
                fill="#f43f5e"
                radius={[8, 8, 2, 2]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Breakdown Pies */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <div className="flex items-center gap-2 mb-4">
            <PieIcon className="w-4 h-4 text-orange-500" />
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              {t.analytics.expenseBreakdown}
            </h2>
          </div>

          {expenseBreakdown.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">{t.analytics.noExpenseData}</p>
          ) : (
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="h-56 w-full sm:w-56 shrink-0" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={expenseBreakdown}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={52}
                      outerRadius={82}
                      paddingAngle={3}
                    >
                      {expenseBreakdown.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: 'none',
                        backgroundColor: '#0f172a',
                        color: '#fff',
                        fontSize: 12,
                      }}
                      formatter={(v: number) => formatCurrency(v, lang, hidden)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 w-full space-y-2">
                {expenseBreakdown.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs gap-2">
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-slate-700 dark:text-slate-200 truncate">{item.name}</span>
                    </span>
                    <span className="font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                      {formatCurrency(item.value, lang, hidden)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5">
          <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">
            {t.analytics.debtBreakdown}
          </h2>
          {debtChartData.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-12">{t.analytics.noDebtData}</p>
          ) : (
            <div className="flex flex-col items-center">
              <div className="h-56 w-full max-w-xs" dir="ltr">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={debtChartData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={56}
                      outerRadius={86}
                      paddingAngle={4}
                    >
                      {debtChartData.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 12,
                        border: 'none',
                        backgroundColor: '#0f172a',
                        color: '#fff',
                        fontSize: 12,
                      }}
                      formatter={(v: number) => formatCurrency(v, lang, hidden)}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs">
                {debtChartData.map((item) => (
                  <div key={item.name} className="inline-flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-slate-600 dark:text-slate-300">{item.name}:</span>
                    <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                      {formatCurrency(item.value, lang, hidden)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
