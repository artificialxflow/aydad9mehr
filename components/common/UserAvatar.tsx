'use client';

import React, { useState } from 'react';
import { DEFAULT_AVATAR_SRC, avatarInitial, resolveImageSrc } from '@/lib/media';

type UserAvatarProps = {
  name?: string | null;
  src?: string | null;
  className?: string;
  imageClassName?: string;
  fallbackClassName?: string;
};

export function UserAvatar({
  name,
  src,
  className = 'w-10 h-10 rounded-2xl',
  imageClassName = 'w-full h-full object-cover',
  fallbackClassName = 'w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-700 to-fuchsia-600 text-white font-bold',
}: UserAvatarProps) {
  const resolved = resolveImageSrc(src);
  const [failed, setFailed] = useState(false);

  const showImage = resolved && !failed;

  if (showImage) {
    return (
      <div className={`overflow-hidden flex-shrink-0 ${className}`}>
        <img
          src={resolved}
          alt={name || 'پروفایل'}
          className={imageClassName}
          onError={() => setFailed(true)}
        />
      </div>
    );
  }

  const initial = avatarInitial(name);
  const useSvg = !name?.trim();

  if (useSvg) {
    return (
      <div className={`overflow-hidden flex-shrink-0 ${className}`}>
        <img src={DEFAULT_AVATAR_SRC} alt="" className={imageClassName} aria-hidden />
      </div>
    );
  }

  return (
    <div
      className={`overflow-hidden flex-shrink-0 ${className} ${fallbackClassName} text-sm`}
      aria-label={name || 'پروفایل'}
    >
      {initial}
    </div>
  );
}
