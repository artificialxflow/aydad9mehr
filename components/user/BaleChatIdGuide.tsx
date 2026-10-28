'use client';

import React from 'react';
import {
  BALE_GUIDE_FOOTNOTE,
  BALE_GUIDE_INTRO,
  BALE_GUIDE_STEPS,
} from '@/lib/copy/baleGuide';

export function BaleChatIdGuide() {
  return (
    <div className="rounded-xl border border-sky-500/20 bg-sky-500/5 px-3 py-2.5 text-[10px] leading-relaxed text-muted-2 space-y-2">
      <p>{BALE_GUIDE_INTRO}</p>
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
