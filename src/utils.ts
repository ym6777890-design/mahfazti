import type { DebtEntry, DebtPayment, Language, Person, PersonSummary } from './types';

export function uid(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function todayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function formatNumber(value: number, lang: Language): string {
  const locale = lang === 'ar' ? 'ar-EG' : 'en-US';
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    minimumFractionDigits: value % 1 !== 0 ? 2 : 0,
  }).format(value);
}

export function formatCurrency(value: number, lang: Language, hidden = false): string {
  if (hidden) return '•••••';
  const abs = Math.abs(value);
  const formatted = formatNumber(abs, lang);
  const sign = value < 0 ? '−' : '';
  const unit = lang === 'ar' ? 'ج.م' : 'EGP';
  return `${sign}${formatted} ${unit}`;
}

export function formatDate(isoDate: string, lang: Language): string {
  if (!isoDate) return '';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMonthLabel(ym: string, lang: Language): string {
  const [y, m] = ym.split('-');
  if (!y || !m) return ym;
  const date = new Date(Number(y), Number(m) - 1, 1);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function daysUntil(isoDate?: string): number | null {
  if (!isoDate) return null;
  const parts = isoDate.split('-');
  if (parts.length !== 3) return null;
  const target = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export type DebtStatus = 'settled' | 'overdue' | 'upcoming' | 'active';

export function getDebtStatus(debt: DebtEntry): DebtStatus {
  const remaining = Math.max(0, debt.amount - debt.paidAmount);
  if (debt.settled || remaining <= 0.009) return 'settled';
  const diff = daysUntil(debt.dueDate);
  if (diff !== null) {
    if (diff < 0) return 'overdue';
    if (diff <= 7) return 'upcoming';
  }
  return 'active';
}

export function computePersonSummaries(
  people: Person[],
  debts: DebtEntry[],
  payments: DebtPayment[]
): PersonSummary[] {
  const map = new Map<string, PersonSummary>();

  for (const person of people) {
    map.set(person.id, {
      person,
      totalLentRemaining: 0,
      totalBorrowedRemaining: 0,
      totalLentOriginal: 0,
      totalBorrowedOriginal: 0,
      netBalance: 0,
      activeCount: 0,
      overdueCount: 0,
      settledCount: 0,
      lastActivityDate: person.createdAt.slice(0, 10),
    });
  }

  for (const debt of debts) {
    const summary = map.get(debt.personId);
    if (!summary) continue;
    const remaining = Math.max(0, debt.amount - debt.paidAmount);
    const status = getDebtStatus(debt);

    if (debt.direction === 'lent') {
      summary.totalLentOriginal += debt.amount;
      summary.totalLentRemaining += remaining;
    } else {
      summary.totalBorrowedOriginal += debt.amount;
      summary.totalBorrowedRemaining += remaining;
    }

    if (status === 'settled') {
      summary.settledCount += 1;
    } else {
      summary.activeCount += 1;
      if (status === 'overdue') summary.overdueCount += 1;
    }

    if (debt.date > summary.lastActivityDate) {
      summary.lastActivityDate = debt.date;
    }
  }

  for (const payment of payments) {
    const debt = debts.find((d) => d.id === payment.debtId);
    if (!debt) continue;
    const summary = map.get(debt.personId);
    if (!summary) continue;
    if (payment.date > summary.lastActivityDate) {
      summary.lastActivityDate = payment.date;
    }
  }

  const list = Array.from(map.values()).map((s) => ({
    ...s,
    netBalance: s.totalLentRemaining - s.totalBorrowedRemaining,
  }));

  list.sort((a, b) => {
    const aHasOpen = a.activeCount > 0 ? 1 : 0;
    const bHasOpen = b.activeCount > 0 ? 1 : 0;
    if (aHasOpen !== bHasOpen) return bHasOpen - aHasOpen;
    const absDiff = Math.abs(b.netBalance) - Math.abs(a.netBalance);
    if (absDiff !== 0) return absDiff;
    return b.lastActivityDate.localeCompare(a.lastActivityDate);
  });

  return list;
}

export function sanitizePhoneForWhatsApp(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (!digits) return '';
  // Default Egyptian country code if local 01xxxxxxxxx
  if (digits.startsWith('01') && digits.length === 11) {
    return `2${digits}`;
  }
  if (digits.startsWith('00')) {
    return digits.slice(2);
  }
  return digits;
}

export function buildWhatsAppUrl(phone: string, message: string): string {
  const cleaned = sanitizePhoneForWhatsApp(phone);
  const encoded = encodeURIComponent(message);
  if (cleaned) {
    return `https://wa.me/${cleaned}?text=${encoded}`;
  }
  return `https://wa.me/?text=${encoded}`;
}

export async function hashPin(pin: string, salt?: string): Promise<{ hash: string; salt: string }> {
  const finalSalt = salt || uid('salt');
  const encoder = new TextEncoder();
  const data = encoder.encode(`${finalSalt}:${pin}:mahfazti`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    const arr = Array.from(new Uint8Array(digest));
    return {
      hash: arr.map((b) => b.toString(16).padStart(2, '0')).join(''),
      salt: finalSalt,
    };
  }
  // Simple fallback if subtle crypto unavailable
  let h = 0;
  const str = `${finalSalt}:${pin}`;
  for (let i = 0; i < str.length; i++) {
    h = (h << 5) - h + str.charCodeAt(i);
    h |= 0;
  }
  return { hash: `fb_${Math.abs(h).toString(16)}`, salt: finalSalt };
}

export async function compressImage(file: File, maxDimension = 1200, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          if (width >= height) {
            height = Math.round((height * maxDimension) / width);
            width = maxDimension;
          } else {
            width = Math.round((width * maxDimension) / height);
            height = maxDimension;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function escapeCSV(value: string | number | undefined): string {
  const str = value === undefined || value === null ? '' : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}
