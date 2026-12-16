import React, { useState } from 'react';
import {
  Anchor,
  Building2,
  Compass,
  Grid3x3,
  Layers,
  RefreshCw,
  SearchCheck,
} from 'lucide-react';
import type { ServiceIconKey } from '../types';

export function ServiceIcon({
  iconKey,
  className = 'w-6 h-6',
}: {
  iconKey: ServiceIconKey;
  className?: string;
}) {
  switch (iconKey) {
    case 'compass':
      return <Compass className={className} strokeWidth={1.6} />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.6} />;
    case 'grid':
      return <Grid3x3 className={className} strokeWidth={1.6} />;
    case 'anchor':
      return <Anchor className={className} strokeWidth={1.6} />;
    case 'search':
      return <SearchCheck className={className} strokeWidth={1.6} />;
    case 'refresh':
      return <RefreshCw className={className} strokeWidth={1.6} />;
    case 'building':
    default:
      return <Building2 className={className} strokeWidth={1.6} />;
  }
}

export function ArchitecturalImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B172E] via-[#122240] to-[#1B2D4F] text-white/80 p-6 text-center ${className}`}
      >
        <svg
          viewBox="0 0 120 80"
          className="w-20 h-14 mb-3 text-[#FF5A1F]/80"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M12 68H108M24 68V22L60 12L96 22V68M42 68V28M60 68V12M78 68V28" />
          <path d="M24 38H96M24 52H96" strokeDasharray="3 3" opacity="0.6" />
        </svg>
        <span className="font-display text-sm font-medium tracking-wide text-white/90">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
