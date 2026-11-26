'use client';

import { useState } from 'react';
import Image from 'next/image';
import ProjectImagePlaceholder from './ProjectImagePlaceholder';

type AdaptiveScreenshotProps = {
  src: string;
  alt: string;
  title: string;
  website: string;
  imagePlaceholder?: boolean;
  className?: string;
  /** Shared gallery height so frames align like the App Store */
  height?: number;
};

const APPLE_SHADOW =
  '0 1px 2px rgba(0,0,0,0.18), 0 8px 24px rgba(0,0,0,0.32), 0 24px 48px rgba(0,0,0,0.2)';

/**
 * App Store–style screenshot frame.
 * Fixed gallery height + intrinsic aspect ratio = aligned row of frames.
 */
export default function AdaptiveScreenshot({
  src,
  alt,
  title,
  website,
  imagePlaceholder,
  className = '',
  height = 520,
}: AdaptiveScreenshotProps) {
  const [ratio, setRatio] = useState<number | null>(null);
  // Prefer landscape desktop preview until natural ratio loads (assets are mostly 4:3).
  const fallbackRatio = 4 / 3;
  const effectiveRatio = ratio ?? fallbackRatio;
  const heightCss = `min(${height}px, 68vh)`;
  const widthCss = `calc(${heightCss} * ${effectiveRatio})`;

  if (imagePlaceholder) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden rounded-[2rem] bg-[#1c1c1e] ${className}`}
        style={{
          height: heightCss,
          width: `calc(${heightCss} * ${fallbackRatio})`,
          boxShadow: APPLE_SHADOW,
        }}
      >
        <ProjectImagePlaceholder title={title} website={website} variant="phone" />
      </div>
    );
  }

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[2rem] bg-[#1c1c1e] ${className}`}
      style={{
        height: heightCss,
        width: widthCss,
        boxShadow: APPLE_SHADOW,
      }}
    >
      <Image
        src={src}
        alt={alt}
        fill
        unoptimized
        className="object-contain"
        sizes="(max-width: 768px) 55vw, 280px"
        onLoadingComplete={(img) => {
          if (img.naturalWidth > 0 && img.naturalHeight > 0) {
            setRatio(img.naturalWidth / img.naturalHeight);
          }
        }}
      />
    </div>
  );
}
