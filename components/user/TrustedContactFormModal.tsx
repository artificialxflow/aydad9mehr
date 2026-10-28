'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import type { TrustedContact } from '@/types';
import { BaleChatIdGuide } from '@/components/user/BaleChatIdGuide';
import { AppIcon } from '@/components/ui/AppIcon';
import { BALE_BOT_WEB_URL, isValidBaleChatId } from '@/lib/constants/bale';
import { MAX_TRUSTED_CONTACTS } from '@/lib/constants/trustedContacts';
import { Bot } from 'lucide-react';

type Rel = TrustedContact['relationship'];

const REL_OPTIONS: Rel[] = ['مادر', 'پدر', 'همسر', 'خواهر', 'برادر', 'دوست', 'وکیل'];

export type TrustedContactFormModalProps = {
  open: boolean;
  mode: 'add' | 'edit';
  initial?: TrustedContact | null;
  existingCount: number;
  focusBaleField?: boolean;
  onClose: () => void;
  onSave: (contact: Omit<TrustedContact, 'id'>) => void;
  onUpdate?: (id: string, patch: Partial<Omit<TrustedContact, 'id'>>) => void;
  showToast: (msg: string, type: 'success' | 'danger' | 'info') => void;
};

export function TrustedContactFormModal({
  open,
  mode,
  initial,
  existingCount,
  focusBaleField = false,
  onClose,
  onSave,
  onUpdate,
  showToast,
}: TrustedContactFormModalProps) {
  const baleFieldId = useId();
  const baleInputRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [rel, setRel] = useState<Rel>('مادر');
  const [baleId, setBaleId] = useState('');
  const [receiveSOS, setReceiveSOS] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initial) {
      setName(initial.name);
      setPhone(initial.phone);
      setRel(initial.relationship);
      setBaleId(initial.baleChatId || '');
      setReceiveSOS(initial.receiveSOS);
    } else {
      setName('');
      setPhone('');
      setRel('مادر');
      setBaleId('');
      setReceiveSOS(true);
    }
  }, [open, mode, initial]);

  useEffect(() => {
    if (open && focusBaleField) {
      const t = window.setTimeout(() => baleInputRef.current?.focus(), 120);
      return () => window.clearTimeout(t);
    }
  }, [open, focusBaleField]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      showToast('لطفاً نام و شماره تلفن را وارد کنید', 'danger');
      return;
    }
    const baleTrim = baleId.trim();
    if (baleTrim && !isValidBaleChatId(baleTrim)) {
      showToast('شناسه بله باید فقط عدد (۵ تا ۱۵ رقم) باشد', 'danger');
      return;
    }
    if (mode === 'add' && existingCount >= MAX_TRUSTED_CONTACTS) {
      showToast(`حداکثر ${MAX_TRUSTED_CONTACTS} مخاطب امن مجاز است`, 'danger');
      return;
    }

    const payload: Omit<TrustedContact, 'id'> = {
      name: name.trim(),
      phone: phone.trim(),
      relationship: rel,
      baleChatId: baleTrim || null,
      priority: initial?.priority ?? existingCount + 1,
      receiveSOS,
    };

    if (mode === 'edit' && initial && onUpdate) {
      onUpdate(initial.id, payload);
    } else {
      onSave(payload);
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-elevated/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-surface rounded-3xl p-5 max-w-sm w-full border border-purple-500/30 text-right max-h-[90vh] overflow-y-auto">
        <h3 className="text-sm font-bold text-foreground mb-3">
          {mode === 'edit' ? 'ویرایش مخاطب اضطراری' : 'افزودن مخاطب اضطراری جدید'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs text-muted block mb-1">نام مخاطب:</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="مثال: مادر، همسر..."
              className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground"
              required
            />
          </div>

          <div>
            <label className="text-xs text-muted block mb-1">نسبت:</label>
            <select
              value={rel}
              onChange={(e) => setRel(e.target.value as Rel)}
              className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground"
            >
              {REL_OPTIONS.map((r) => (
                <option key={r} value={r}>
                  {r === 'دوست' ? 'دوست صمیمی' : r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs text-muted block mb-1">شماره موبایل:</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0912xxxxxxx"
              dir="ltr"
              className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground tabular-nums text-left"
              required
            />
          </div>

          <div>
            <label htmlFor={baleFieldId} className="text-xs text-muted block mb-1">
              شناسه چت بله (اختیاری):
            </label>
            <div className="flex gap-2 min-w-0">
              <input
                ref={baleInputRef}
                id={baleFieldId}
                type="text"
                inputMode="numeric"
                value={baleId}
                onChange={(e) => setBaleId(e.target.value)}
                placeholder="مثلاً 1914054293"
                dir="ltr"
                className="flex-1 min-w-0 bg-elevated border border-border rounded-xl px-3 py-2 text-xs text-foreground text-left tabular-nums"
              />
              <a
                href={BALE_BOT_WEB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="shrink-0 flex items-center gap-1 rounded-xl border border-sky-500/40 bg-sky-500/10 px-2.5 py-2 text-[10px] font-bold text-sky-400"
              >
                <AppIcon icon={Bot} size="xs" />
                بازو
              </a>
            </div>
            <div className="mt-2">
              <BaleChatIdGuide />
            </div>
          </div>

          {mode === 'add' && (
            <label className="flex items-center gap-2 text-[11px] text-muted-2">
              <input
                type="checkbox"
                checked={receiveSOS}
                onChange={(e) => setReceiveSOS(e.target.checked)}
                className="rounded border-border"
              />
              دریافت پیامک/SOS
            </label>
          )}

          <div className="flex items-center gap-2 pt-2">
            <button
              type="submit"
              className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-bold"
            >
              {mode === 'edit' ? 'ذخیره تغییرات' : 'ذخیره'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2.5 bg-surface-2 text-muted-2 rounded-xl text-xs"
            >
              انصراف
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
