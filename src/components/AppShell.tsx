import React from 'react';
import {
  LayoutDashboard,
  HandCoins,
  ArrowLeftRight,
  Wallet as WalletIcon,
  BarChart3,
  Settings,
  Plus,
  Eye,
  EyeOff,
  Lock,
  Moon,
  Sun,
  Download,
  CloudOff,
  Languages,
} from 'lucide-react';
import { useApp } from '../store';
import type { TabId } from '../types';

interface AppShellProps {
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    t,
    lang,
    data,
    activeTab,
    setActiveTab,
    openQuickAdd,
    toggleHideBalances,
    setLanguage,
    setTheme,
    lockNow,
    canInstallPwa,
    isStandalone,
    installPwa,
  } = useApp();

  const navItems: { id: TabId; label: string; icon: React.ElementType }[] = [
    { id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard },
    { id: 'debts', label: t.nav.debts, icon: HandCoins },
    { id: 'transactions', label: t.nav.transactions, icon: ArrowLeftRight },
    { id: 'wallets', label: t.nav.wallets, icon: WalletIcon },
    { id: 'analytics', label: t.nav.analytics, icon: BarChart3 },
    { id: 'settings', label: t.nav.settings, icon: Settings },
  ];

  // Mobile bottom nav keeps top 5 + settings reachable from header or more
  const mobileNavItems: TabId[] = ['dashboard', 'debts', 'transactions', 'wallets', 'settings'];

  const isDark = data.settings.theme === 'dark';

  return (
    <div className="min-h-dvh flex flex-col lg:flex-row bg-[var(--bg-app)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-dvh bg-white dark:bg-slate-900 border-e border-slate-200/80 dark:border-slate-800 px-4 py-5">
        <div className="flex items-center gap-3 px-2 mb-7">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shadow-md shadow-emerald-600/20 shrink-0">
            <WalletIcon className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <div className="font-bold text-lg text-slate-900 dark:text-white leading-tight">
              {t.appName}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {t.common.offlineBadge}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => openQuickAdd('lent')}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 mb-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm shadow-emerald-600/25 transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.common.quickAdd}</span>
        </button>

        <nav className="flex-1 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-semibold'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="pt-4 mt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
          {canInstallPwa && !isStandalone && (
            <button
              type="button"
              onClick={() => void installPwa()}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{t.settings.installBtn}</span>
            </button>
          )}
          <div className="flex items-center justify-between gap-1">
            <button
              type="button"
              onClick={() => setLanguage(lang === 'ar' ? 'en' : 'ar')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title={t.settings.language}
            >
              <Languages className="w-3.5 h-3.5" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title={t.settings.theme}
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleHideBalances}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
              title={data.settings.hideBalances ? t.common.showBalances : t.common.hideBalances}
            >
              {data.settings.hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            {data.settings.pinEnabled && (
              <button
                type="button"
                onClick={lockNow}
                className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
                title={t.common.lockNow}
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between px-2 pt-1 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <CloudOff className="w-3 h-3 text-emerald-500" />
              {t.common.offlineBadge}
            </span>
            <button
              type="button"
              onClick={() => setActiveTab('settings')}
              className="text-amber-600 dark:text-amber-400 font-semibold hover:underline cursor-pointer"
            >
              Pro
            </button>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 safe-top bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center shrink-0">
              <WalletIcon className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="font-bold text-base text-slate-900 dark:text-white leading-none">
                {t.appName}
              </div>
              <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5 truncate">
                {t.common.offlineBadge}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1">
            {canInstallPwa && !isStandalone && (
              <button
                type="button"
                onClick={() => void installPwa()}
                className="p-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition cursor-pointer"
                title={t.settings.installBtn}
              >
                <Download className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('analytics')}
              className={`p-2 rounded-xl transition cursor-pointer ${
                activeTab === 'analytics'
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title={t.nav.analytics}
            >
              <BarChart3 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleHideBalances}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title={data.settings.hideBalances ? t.common.showBalances : t.common.hideBalances}
            >
              {data.settings.hideBalances ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => setLanguage(lang === 'ar' ? 'en' : 'ar')}
              className="px-2 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer"
            >
              {lang === 'ar' ? 'EN' : 'ع'}
            </button>
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            {data.settings.pinEnabled && (
              <button
                type="button"
                onClick={lockNow}
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                title={t.common.lockNow}
              >
                <Lock className="w-4 h-4" />
              </button>
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-40 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Floating Quick Add Button (Mobile & Tablet) */}
      <button
        type="button"
        onClick={() => openQuickAdd('lent')}
        aria-label={t.common.quickAdd}
        className="lg:hidden fixed bottom-20 end-4 z-40 w-14 h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white shadow-xl shadow-emerald-600/35 flex items-center justify-center transition cursor-pointer"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 safe-bottom bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200/80 dark:border-slate-800">
        <div className="grid grid-cols-5 h-16">
          {mobileNavItems.map((id) => {
            const item = navItems.find((n) => n.id === id)!;
            const Icon = item.icon;
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex flex-col items-center justify-center gap-1 transition cursor-pointer ${
                  active
                    ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'scale-105' : ''}`} />
                <span className="text-[10px] leading-none truncate max-w-full px-1">
                  {id === 'transactions'
                    ? lang === 'ar'
                      ? 'المصاريف'
                      : 'Cashflow'
                    : id === 'debts'
                    ? lang === 'ar'
                      ? 'الديون'
                      : 'Debts'
                    : item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
