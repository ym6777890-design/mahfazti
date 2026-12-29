import React from 'react';
import { Loader2 } from 'lucide-react';
import { AppProvider, useApp } from './store';
import { AppShell } from './components/AppShell';
import { DashboardView } from './components/DashboardView';
import { DebtsView } from './components/DebtsView';
import { TransactionsView } from './components/TransactionsView';
import { WalletsView } from './components/WalletsView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { QuickAddModal } from './components/QuickAddModal';
import { PinLockScreen } from './components/PinLockScreen';
import { ToastHost } from './components/ToastHost';

const AppContent: React.FC = () => {
  const { loaded, isLocked, activeTab } = useApp();

  if (!loaded) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-[var(--bg-app)]">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    );
  }

  if (isLocked) {
    return (
      <>
        <PinLockScreen />
        <ToastHost />
      </>
    );
  }

  return (
    <>
      <AppShell>
        {activeTab === 'dashboard' && <DashboardView />}
        {activeTab === 'debts' && <DebtsView />}
        {activeTab === 'transactions' && <TransactionsView />}
        {activeTab === 'wallets' && <WalletsView />}
        {activeTab === 'analytics' && <AnalyticsView />}
        {activeTab === 'settings' && <SettingsView />}
      </AppShell>
      <QuickAddModal />
      <ToastHost />
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
