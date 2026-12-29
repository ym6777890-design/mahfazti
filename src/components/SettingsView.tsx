import React, { useRef, useState } from 'react';
import {
  Languages,
  Sun,
  Moon,
  Download,
  Upload,
  Lock,
  ShieldCheck,
  Cloud,
  Crown,
  Check,
  FileSpreadsheet,
  Trash2,
  Smartphone,
  HardDrive,
  AlertTriangle,
} from 'lucide-react';
import { useApp } from '../store';
import { formatDate } from '../utils';
import { Modal } from './Modal';

export const SettingsView: React.FC = () => {
  const {
    t,
    lang,
    data,
    setLanguage,
    setTheme,
    canInstallPwa,
    isStandalone,
    installPwa,
    enablePin,
    verifyPin,
    disablePin,
    lockNow,
    exportJsonBackup,
    importJsonBackup,
    exportDebtsCsv,
    exportTransactionsCsv,
    resetAllData,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cloudModalOpen, setCloudModalOpen] = useState(false);

  // PIN modal states
  const [pinModal, setPinModal] = useState<'enable' | 'change' | 'disable' | null>(null);
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinError, setPinError] = useState('');

  const openPinModal = (mode: 'enable' | 'change' | 'disable') => {
    setPinModal(mode);
    setCurrentPin('');
    setNewPin('');
    setConfirmPin('');
    setPinError('');
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');

    if (pinModal === 'disable') {
      const ok = await disablePin(currentPin);
      if (!ok) {
        setPinError(t.settings.pinWrong);
        return;
      }
      setPinModal(null);
      return;
    }

    if (pinModal === 'change') {
      const ok = await verifyPin(currentPin);
      if (!ok) {
        setPinError(t.settings.pinWrong);
        return;
      }
    }

    if (!/^\d{4}$/.test(newPin)) {
      setPinError(t.settings.enterNewPin);
      return;
    }
    if (newPin !== confirmPin) {
      setPinError(t.settings.pinMismatch);
      return;
    }
    await enablePin(newPin);
    setPinModal(null);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (window.confirm(t.settings.restoreConfirm)) {
      await importJsonBackup(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleResetAll = async () => {
    if (window.confirm(t.settings.resetConfirm)) {
      await resetAllData();
    }
  };

  return (
    <div className="space-y-6 max-w-3xl animate-fade-up">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.settings.title}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{t.settings.subtitle}</p>
      </div>

      {/* Appearance & Language */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-5">
        <h2 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wide opacity-80">
          {t.settings.appearanceSection}
        </h2>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Languages className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.language}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.languageDesc}
              </div>
            </div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setLanguage('ar')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                lang === 'ar'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                lang === 'en'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              English
            </button>
          </div>
        </div>

        <div className="h-px bg-slate-100 dark:bg-slate-800" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              {data.settings.theme === 'dark' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-900 dark:text-white">
                {t.settings.theme}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                {t.settings.themeDesc}
              </div>
            </div>
          </div>
          <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                data.settings.theme === 'light'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Sun className="w-3.5 h-3.5" />
              {t.settings.light}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                data.settings.theme === 'dark'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Moon className="w-3.5 h-3.5" />
              {t.settings.dark}
            </button>
          </div>
        </div>
      </section>

      {/* PWA Install Section */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white">
                {t.settings.pwaTitle}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                {t.settings.pwaDesc}
              </div>
            </div>
          </div>

          {isStandalone ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-semibold shrink-0 self-start sm:self-auto">
              <Check className="w-3.5 h-3.5" />
              {t.settings.installedBadge}
            </span>
          ) : canInstallPwa ? (
            <button
              type="button"
              onClick={() => void installPwa()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition shrink-0 self-start sm:self-auto cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {t.settings.installBtn}
            </button>
          ) : null}
        </div>

        {!isStandalone && (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            <strong className="block text-slate-800 dark:text-slate-100 mb-1">
              {t.settings.iosHintTitle}
            </strong>
            {t.settings.iosHintSteps}
          </div>
        )}
      </section>

      {/* PIN Lock Section */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                {t.settings.pinTitle}
                {data.settings.pinEnabled && (
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                    ON
                  </span>
                )}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.settings.pinDesc}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            {data.settings.pinEnabled ? (
              <>
                <button
                  type="button"
                  onClick={lockNow}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
                >
                  <Lock className="w-3.5 h-3.5" />
                  {t.common.lockNow}
                </button>
                <button
                  type="button"
                  onClick={() => openPinModal('change')}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {t.settings.changePin}
                </button>
                <button
                  type="button"
                  onClick={() => openPinModal('disable')}
                  className="px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                >
                  {t.settings.disablePin}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => openPinModal('enable')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-semibold cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                {t.settings.enablePin}
              </button>
            )}
          </div>
        </div>
        <p className="text-[11px] text-slate-400">{t.settings.pinNote}</p>
      </section>

      {/* Local Backup & Exports */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 dark:bg-teal-500/15 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-slate-900 dark:text-white">
              {t.settings.localStorageTitle}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {t.settings.localStorageDesc}
            </div>
            <div className="text-xs text-slate-400 mt-1.5">
              {t.settings.lastBackup}{' '}
              <span className="font-medium text-slate-600 dark:text-slate-300">
                {data.settings.lastBackupAt
                  ? formatDate(data.settings.lastBackupAt.slice(0, 10), lang)
                  : t.settings.neverBackedUp}
              </span>
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImportFile}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => void exportJsonBackup()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            {t.settings.exportJson}
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold transition cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {t.settings.importJson}
          </button>
          <button
            type="button"
            onClick={exportDebtsCsv}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            {t.settings.exportDebtsCsv}
          </button>
          <button
            type="button"
            onClick={exportTransactionsCsv}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-semibold transition cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            {t.settings.exportTxCsv}
          </button>
        </div>
      </section>

      {/* Locked Premium Cloud Save Feature */}
      <section className="relative overflow-hidden rounded-2xl border border-amber-300/70 dark:border-amber-500/30 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 dark:from-slate-900 dark:via-slate-900 dark:to-amber-950/30 p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  {t.settings.cloudTitle}
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px] font-bold">
                  <Crown className="w-3 h-3" />
                  {t.settings.cloudBadge}
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-semibold">
                  <Lock className="w-3 h-3" />
                  {t.settings.cloudLockedBadge}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                {t.settings.cloudDesc}
              </p>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 dark:text-slate-300">
          {[
            t.settings.cloudFeature1,
            t.settings.cloudFeature2,
            t.settings.cloudFeature3,
            t.settings.cloudFeature4,
          ].map((feat) => (
            <li key={feat} className="flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => setCloudModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900/90 dark:bg-amber-500/20 dark:text-amber-200 text-white border border-transparent dark:border-amber-500/30 text-xs font-semibold hover:opacity-90 transition cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            {t.settings.cloudBtn}
          </button>
        </div>
      </section>

      {/* Danger Zone */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-rose-200/70 dark:border-rose-500/25 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm font-bold text-rose-700 dark:text-rose-400">
                {t.settings.resetAll}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {t.settings.resetAllDesc}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => void handleResetAll()}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold shrink-0 self-start sm:self-auto cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            {t.settings.resetAll}
          </button>
        </div>
      </section>

      {/* PIN Setup Modal */}
      <Modal
        open={Boolean(pinModal)}
        onClose={() => setPinModal(null)}
        title={
          pinModal === 'disable'
            ? t.settings.disablePin
            : pinModal === 'change'
            ? t.settings.changePin
            : t.settings.enablePin
        }
        maxWidth="max-w-sm"
      >
        <form onSubmit={handlePinSubmit} className="space-y-4">
          {(pinModal === 'change' || pinModal === 'disable') && (
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                {t.settings.enterCurrentPin}
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={4}
                pattern="\d{4}"
                dir="ltr"
                required
                value={currentPin}
                onChange={(e) => setCurrentPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="w-full text-center tracking-[0.5em] px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

          {pinModal !== 'disable' && (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.settings.enterNewPin}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  dir="ltr"
                  required
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full text-center tracking-[0.5em] px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
                  {t.settings.confirmNewPin}
                </label>
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  pattern="\d{4}"
                  dir="ltr"
                  required
                  value={confirmPin}
                  onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  className="w-full text-center tracking-[0.5em] px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xl font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </>
          )}

          {pinError && (
            <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{pinError}</p>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setPinModal(null)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-sm font-medium cursor-pointer"
            >
              {t.common.cancel}
            </button>
            <button
              type="submit"
              className={`flex-1 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer ${
                pinModal === 'disable'
                  ? 'bg-rose-600 hover:bg-rose-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {t.common.confirm}
            </button>
          </div>
        </form>
      </Modal>

      {/* Locked Cloud Save Info Modal */}
      <Modal
        open={cloudModalOpen}
        onClose={() => setCloudModalOpen(false)}
        title={t.settings.cloudModalTitle}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-center py-3">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Crown className="w-8 h-8" />
            </div>
          </div>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed text-center">
            {t.settings.cloudModalBody}
          </p>
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 p-3.5 text-xs text-emerald-800 dark:text-emerald-200 leading-relaxed">
            {t.settings.cloudModalNote}
          </div>
          <button
            type="button"
            onClick={() => {
              setCloudModalOpen(false);
              showToast(t.settings.cloudLockedBadge, 'info');
            }}
            className="w-full py-2.5 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold cursor-pointer"
          >
            {t.common.close}
          </button>
        </div>
      </Modal>
    </div>
  );
};
