import React, { useCallback, useEffect, useState } from 'react';
import { Lock, Delete, Wallet as WalletIcon } from 'lucide-react';
import { useApp } from '../store';

export const PinLockScreen: React.FC = () => {
  const { t, unlockWithPin } = useApp();
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const [shaking, setShaking] = useState(false);

  const submitPin = useCallback(
    async (code: string) => {
      const ok = await unlockWithPin(code);
      if (!ok) {
        setError(true);
        setShaking(true);
        setTimeout(() => {
          setShaking(false);
          setPin('');
        }, 420);
      }
    },
    [unlockWithPin]
  );

  const pressDigit = useCallback(
    (digit: string) => {
      if (pin.length >= 4) return;
      setError(false);
      const next = pin + digit;
      setPin(next);
      if (next.length === 4) {
        void submitPin(next);
      }
    },
    [pin, submitPin]
  );

  const backspace = useCallback(() => {
    setError(false);
    setPin((prev) => prev.slice(0, -1));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        pressDigit(e.key);
      } else if (e.key === 'Backspace') {
        backspace();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pressDigit, backspace]);

  const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9'];

  return (
    <div className="min-h-dvh flex items-center justify-center p-6 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white">
      <div className="w-full max-w-xs flex flex-col items-center text-center">
        <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-900/50 mb-5">
          <WalletIcon className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Lock className="w-5 h-5 text-emerald-400" />
          {t.lock.title}
        </h1>
        <p className="text-sm text-slate-400 mt-1.5">{t.lock.subtitle}</p>

        <div
          className={`flex items-center justify-center gap-4 my-8 ${shaking ? 'animate-shake' : ''}`}
          dir="ltr"
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-4 h-4 rounded-full transition-all duration-150 ${
                  error
                    ? 'bg-rose-500 scale-110'
                    : filled
                    ? 'bg-emerald-400 scale-110 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                    : 'bg-white/15 border border-white/25'
                }`}
              />
            );
          })}
        </div>

        {error ? (
          <p className="text-xs font-medium text-rose-400 -mt-4 mb-5">{t.lock.wrongPin}</p>
        ) : (
          <div className="h-4 -mt-4 mb-5" />
        )}

        <div className="grid grid-cols-3 gap-3.5 w-full" dir="ltr">
          {keys.map((digit) => (
            <button
              key={digit}
              type="button"
              onClick={() => pressDigit(digit)}
              className="h-16 rounded-2xl bg-white/8 hover:bg-white/15 active:bg-emerald-500/30 border border-white/10 text-2xl font-semibold tabular-nums transition cursor-pointer"
            >
              {digit}
            </button>
          ))}
          <div />
          <button
            type="button"
            onClick={() => pressDigit('0')}
            className="h-16 rounded-2xl bg-white/8 hover:bg-white/15 active:bg-emerald-500/30 border border-white/10 text-2xl font-semibold tabular-nums transition cursor-pointer"
          >
            0
          </button>
          <button
            type="button"
            onClick={backspace}
            className="h-16 rounded-2xl bg-white/5 hover:bg-white/12 active:bg-white/20 border border-white/10 flex items-center justify-center text-slate-300 transition cursor-pointer"
            aria-label="Backspace"
          >
            <Delete className="w-6 h-6" />
          </button>
        </div>

        <p className="text-[11px] text-slate-500 mt-8">{t.lock.forgotHint}</p>
      </div>
    </div>
  );
};
