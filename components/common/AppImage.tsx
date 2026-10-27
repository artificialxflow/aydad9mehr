'use client';

import React, { useState } from 'react';
import { DEFAULT_AVATAR_SRC } from '@/lib/media';

type AppImageProps = {
  src?: string | null;
  alt: string;
  className?: string;
  fallbackSrc?: string;
};

/** Generic image with local fallback when src missing or load fails */
export function AppImage({
  src,
  alt,
  className = '',
  fallbackSrc = DEFAULT_AVATAR_SRC,
}: AppImageProps) {
  const trimmed = src?.trim();
  const [failed, setFailed] = useState(false);
  const effective = !trimmed || failed ? fallbackSrc : trimmed;

  return (
    <img
      src={effective}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
