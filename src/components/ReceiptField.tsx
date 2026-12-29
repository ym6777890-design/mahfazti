import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2, Loader2 } from 'lucide-react';
import { getReceipt } from '../db';
import { useApp } from '../store';
import { compressImage } from '../utils';

interface ReceiptFieldProps {
  existingReceiptId?: string;
  value?: string | null; // undefined = unchanged, null = removed, string = new dataUrl
  onChange: (val: string | null) => void;
}

export const ReceiptField: React.FC<ReceiptFieldProps> = ({
  existingReceiptId,
  value,
  onChange,
}) => {
  const { t, showToast } = useApp();
  const inputRef = useRef<HTMLInputElement>(null);
  const [existingUrl, setExistingUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!existingReceiptId || value !== undefined) {
      setExistingUrl(null);
      return;
    }
    let active = true;
    getReceipt(existingReceiptId).then((url) => {
      if (active) setExistingUrl(url);
    });
    return () => {
      active = false;
    };
  }, [existingReceiptId, value]);

  const previewUrl = value === null ? null : value ?? existingUrl;

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast(t.toasts.receiptTooLarge, 'error');
      return;
    }
    setBusy(true);
    try {
      const compressed = await compressImage(file);
      onChange(compressed);
    } catch {
      showToast(t.toasts.receiptTooLarge, 'error');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div>
      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
        {t.common.receipt} <span className="text-slate-400">({t.common.optional})</span>
      </label>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
      {previewUrl ? (
        <div className="relative inline-flex items-center gap-3 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
          <img
            src={previewUrl}
            alt={t.common.receipt}
            className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
          />
          <div className="flex flex-col gap-1 pe-1">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="text-xs font-medium text-emerald-600 dark:text-emerald-400 hover:underline text-start cursor-pointer"
            >
              {t.common.attachReceipt}
            </button>
            <button
              type="button"
              onClick={() => onChange(null)}
              className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t.common.removeReceipt}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-500 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50/50 dark:hover:bg-emerald-500/5 transition text-sm cursor-pointer"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImagePlus className="w-4 h-4" />}
          <span>{t.common.attachReceipt}</span>
        </button>
      )}
    </div>
  );
};
