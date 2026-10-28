'use client';

import React, { useCallback } from 'react';
import { useApp } from '@/context/AppContext';
import { AppIcon } from '@/components/ui/AppIcon';
import { BALE_BOT_WEB_URL } from '@/lib/constants/bale';
import {
  BALE_GUIDE_FOOTNOTE,
  BALE_GUIDE_INTRO,
  BALE_GUIDE_LINK_HINT,
  BALE_GUIDE_SHARE_TEXT,
  BALE_GUIDE_STEPS,
} from '@/lib/copy/baleGuide';
import { Copy, Share2 } from 'lucide-react';

export function BaleChatIdGuide() {
  const { showToast } = useApp();

  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(BALE_BOT_WEB_URL);
      showToast('لینک بازو کپی شد — برای مخاطب بفرستید', 'success');
    } catch {
      showToast('کپی نشد؛ لینک را دستی انتخاب کنید', 'danger');
    }
  }, [showToast]);

  const copyShareMessage = useCallback(async () => {
    const text = `${BALE_GUIDE_SHARE_TEXT}\n${BALE_BOT_WEB_URL}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('متن آمادهٔ ارسال کپی شد', 'success');
    } catch {
      showToast('کپی نشد', 'danger');
    }
  }, [showToast]);

  const shareLink = useCallback(async () => {
    const text = `${BALE_GUIDE_SHARE_TEXT}\n${BALE_BOT_WEB_URL}`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'بازوی آیداد در بله',
          text: BALE_GUIDE_SHARE_TEXT,
          url: BALE_BOT_WEB_URL,
        });
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast('متن و لینک کپی شد — در پیام‌رسان مخاطب paste کنید', 'success');
    } catch {
      showToast('اشتراک‌گذاری در این مرورگر پشتیبانی نمی‌شود', 'info');
    }
  }, [showToast]);

  return (
    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-[10px] leading-relaxed text-muted-2 space-y-2">
      <p>{BALE_GUIDE_INTRO}</p>

      <div className="rounded-lg border border-sky-500/25 bg-surface/80 p-2.5 space-y-2">
        <p className="text-foreground/90 font-bold">{BALE_GUIDE_LINK_HINT}</p>
        <p
          className="text-[10px] text-sky-300/95 break-all tabular-nums text-left dir-ltr select-all"
          dir="ltr"
        >
          {BALE_BOT_WEB_URL}
        </p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => void copyLink()}
            className="inline-flex items-center gap-1 rounded-lg border border-sky-500/40 bg-sky-500/10 px-2.5 py-1.5 text-[10px] font-bold text-sky-400"
          >
            <AppIcon icon={Copy} size="xs" />
            کپی لینک
          </button>
          <button
            type="button"
            onClick={() => void copyShareMessage()}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-elevated px-2.5 py-1.5 text-[10px] font-bold text-foreground/90"
          >
            <AppIcon icon={Copy} size="xs" />
            کپی متن + لینک
          </button>
          <button
            type="button"
            onClick={() => void shareLink()}
            className="inline-flex items-center gap-1 rounded-lg border border-purple-500/40 bg-purple-500/10 px-2.5 py-1.5 text-[10px] font-bold text-purple-300"
          >
            <AppIcon icon={Share2} size="xs" />
            ارسال برای مخاطب
          </button>
        </div>
      </div>

      <p className="font-bold text-foreground/90">مراحل (کار مخاطب + کار شما)</p>
      <ol className="list-decimal pr-4 space-y-1">
        {BALE_GUIDE_STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className="text-muted">{BALE_GUIDE_FOOTNOTE}</p>
    </div>
  );
}
