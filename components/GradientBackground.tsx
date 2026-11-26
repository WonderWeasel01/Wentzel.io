'use client';

import { useEffect, useState } from 'react';
import { GrainGradient } from '@paper-design/shaders-react';

function CssGradientFallback() {
  return (
    <div
      className="absolute inset-0"
      style={{
        background:
          'radial-gradient(ellipse 120% 80% at 20% 20%, hsl(193 85% 66% / 0.9), transparent 55%), radial-gradient(ellipse 100% 70% at 80% 30%, hsl(196 100% 83% / 0.85), transparent 50%), linear-gradient(160deg, hsl(195 100% 50%), hsl(210 80% 35%))',
      }}
    />
  );
}

export function GradientBackground() {
  // GrainGradient paints canvas/WebGL attrs that differ between SSR and client.
  // Render a stable CSS fallback until after mount to avoid hydration mismatches.
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="absolute inset-0">
        <CssGradientFallback />
      </div>
    );
  }

  return (
    <div className="absolute inset-0">
      <GrainGradient
        style={{ height: '100%', width: '100%' }}
        colorBack="hsl(0, 0%, 0%)"
        softness={0.76}
        intensity={0.45}
        noise={0}
        shape="corners"
        offsetX={0}
        offsetY={0}
        scale={1}
        rotation={0}
        speed={1}
        colors={['hsl(193, 85%, 66%)', 'hsl(196, 100%, 83%)', 'hsl(195, 100%, 50%)']}
      />
    </div>
  );
}
