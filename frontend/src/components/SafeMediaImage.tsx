'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { sanitizeSafeUrl } from '@/lib/cmsStore';

function SafeMediaInner({
  src,
  alt,
  width,
  height,
  className,
  fallback
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <>{fallback ?? null}</>;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

/**
 * Safely renders CMS-managed HTTPS or local images with fallback on missing/broken/unsafe URLs.
 */
export function SafeMediaImage({
  src,
  alt,
  width = 800,
  height = 450,
  className = '',
  fallback
}: {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  fallback?: React.ReactNode;
}) {
  const safeSrc = sanitizeSafeUrl(src || '');
  if (!safeSrc) {
    return <>{fallback ?? null}</>;
  }

  return (
    <SafeMediaInner
      key={safeSrc}
      src={safeSrc}
      alt={alt}
      width={width}
      height={height}
      className={className}
      fallback={fallback}
    />
  );
}
