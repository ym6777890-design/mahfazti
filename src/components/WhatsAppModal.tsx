import React, { useEffect, useState } from 'react';
import { Copy, Check, MessageCircle, ExternalLink } from 'lucide-react';
import { useApp } from '../store';
import { buildWhatsAppUrl, formatCurrency, formatDate } from '../utils';
import { Modal } from './Modal';

interface WhatsAppModalProps {
  open: boolean;
  onClose: () => void;
  personName: string;
  initialPhone?: string;
  amount: number;
  direction: 'lent' | 'borrowed';
  dueDate?: string;
  note?: string;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  open,
  onClose,
  personName,
  initialPhone = '',
  amount,
  direction,
  dueDate,
  note,
}) => {
  const { t, lang, showToast } = useApp();
  const [phone, setPhone] = useState(initialPhone);
  const [message, setMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    setPhone(initialPhone);
    setCopied(false);
    const amountText = formatCurrency(amount, lang, false);
    if (lang === 'ar') {
      if (direction === 'lent') {
        const duePart = dueDate ? ` (ميعاد السداد المتفق عليه: ${formatDate(dueDate, 'ar')})` : '';
        const notePart = note ? `\nالسبب/الملاحظة: ${note}` : '';
        setMessage(
          `أهلاً يا ${personName}، أتمنى تكون بخير 😊\nحبيت أفكّرك بكل ود بمبلغ ${amountText} المتبقي${duePart}.${notePart}\nوقت ما يكون مناسب معاك ابعتلي. شكراً ليك!`
        );
      } else {
        const notePart = note ? `\nالسبب/الملاحظة: ${note}` : '';
        setMessage(
          `أهلاً يا ${personName}، أتمنى تكون بخير 😊\nحبيت أأكد معاك إن ليك عندي مبلغ ${amountText}.${notePart}\nهنسّق معاك لرده في أقرب وقت إن شاء الله.`
        );
      }
    } else {
      if (direction === 'lent') {
        const duePart = dueDate ? ` (due ${formatDate(dueDate, 'en')})` : '';
        const notePart = note ? `\nNote: ${note}` : '';
        setMessage(
          `Hi ${personName}, hope you're doing well!\nJust a friendly reminder about the remaining balance of ${amountText}${duePart}.${notePart}\nWhenever it's convenient for you. Thanks!`
        );
      } else {
        const notePart = note ? `\nNote: ${note}` : '';
        setMessage(
          `Hi ${personName}, hope you're doing well!\nJust confirming that I owe you ${amountText}.${notePart}\nI'll arrange to settle it soon.`
        );
      }
    }
  }, [open, personName, initialPhone, amount, direction, dueDate, note, lang]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      showToast(t.common.copied);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast(t.common.copied, 'info');
    }
  };

  const handleOpenWhatsApp = () => {
    const url = buildWhatsAppUrl(phone, message);
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={t.debts.whatsappTitle}
      subtitle={t.debts.whatsappSubtitle}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {t.debts.phone} <span className="text-slate-400">({t.common.optional})</span>
          </label>
          <input
            type="tel"
            dir="ltr"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t.debts.phonePlaceholder}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5">
            {t.common.note}
          </label>
          <textarea
            rows={5}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 font-medium text-sm transition cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
            {copied ? t.common.copied : t.debts.copyMessage}
          </button>
          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-sm transition cursor-pointer shadow-sm"
          >
            <MessageCircle className="w-4 h-4" />
            {t.debts.openWhatsApp}
            <ExternalLink className="w-3.5 h-3.5 opacity-80" />
          </button>
        </div>
      </div>
    </Modal>
  );
};
