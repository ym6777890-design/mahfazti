import React, { useEffect, useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { getReceipt } from '../db';
import { useApp } from '../store';

interface ImageLightboxProps {
  receiptId: string | null;
  onClose: () => void;
}

export const ImageLightbox: React.FC<ImageLightboxProps> = ({ receiptId, onClose }) => {
  const { t } = useApp();
  const [src, setSrc] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!receiptId) {
      setSrc(null);
      return;
    }
    let active = true;
    setLoading(true);
    getReceipt(receiptId).then((url) => {
      if (!active) return;
      setSrc(url);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [receiptId]);

  useEffect(() => {
    if (!receiptId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [receiptId, onClose]);

  if (!receiptId) return null;

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 end-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
        aria-label={t.common.close}
      >
        <X className="w-5 h-5" />
      </button>
      <div
        className="max-w-3xl max-h-[85dvh] rounded-2xl overflow-hidden bg-slate-900 border border-white/10 shadow-2xl flex items-center justify-center min-w-[200px] min-h-[160px]"
        onClick={(e) => e.stopPropagation()}
      >
        {loading ? (
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        ) : src ? (
          <img src={src} alt={t.common.receipt} className="max-w-full max-h-[85dvh] object-contain" />
        ) : (
          <p className="text-slate-300 text-sm p-6">{t.common.noData}</p>
        )}
      </div>
    </div>
  );
};
