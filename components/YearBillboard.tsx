'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

type YearBillboardProps = {
  year: string;
  caption?: string;
  children: ReactNode;
};

/**
 * Full-width year sits behind the project grid and peeks out above it.
 */
export default function YearBillboard({ year, caption, children }: YearBillboardProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const [ready, setReady] = useState(false);
  const [yearHeight, setYearHeight] = useState(160);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'center center'],
  });

  const scale = useTransform(scrollYProgress, [0, 0.4, 1], [0.88, 1, 1]);
  const opacity = useTransform(scrollYProgress, [0, 0.22, 0.55], [0.25, 0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 0.55], ['-2%', '4%']);

  useEffect(() => {
    const header = headerRef.current;
    const text = textRef.current;
    if (!header || !text) return;

    let cancelled = false;
    let frame = 0;

    const fit = () => {
      if (cancelled) return;

      const styles = getComputedStyle(header);
      const padX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const viewportW = document.documentElement.clientWidth;
      const viewportH = window.innerHeight;
      const available = Math.max(0, Math.min(header.clientWidth - padX, viewportW - 48));
      if (available <= 0) {
        frame = requestAnimationFrame(fit);
        return;
      }

      const maxWidth = available * 0.98;
      // Large desktop wordmark, still within viewport.
      const maxFont = Math.min(480, Math.round(viewportH * 0.42));
      let low = 40;
      let high = maxFont;
      let best = low;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        text.style.fontSize = `${mid}px`;
        const width = text.getBoundingClientRect().width || text.scrollWidth;
        if (width > 0 && width <= maxWidth) {
          best = mid;
          low = mid + 1;
        } else if (width <= 0) {
          break;
        } else {
          high = mid - 1;
        }
      }

      text.style.fontSize = `${best}px`;
      setYearHeight(text.getBoundingClientRect().height || best);
      setReady(true);
    };

    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    schedule();
    void document.fonts.ready.then(() => {
      if (!cancelled) schedule();
    });

    const observer = new ResizeObserver(schedule);
    observer.observe(header);
    window.addEventListener('resize', schedule);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', schedule);
    };
  }, [year]);

  // Keep most of the year visible above the cards; lower part still peeks behind.
  const peekPad = Math.max(120, Math.round(yearHeight * 0.7));

  return (
    <section ref={sectionRef} className="relative overflow-x-clip">
      <div
        ref={headerRef}
        className="pointer-events-none absolute inset-x-0 top-0 z-0 flex w-full justify-center overflow-visible px-4 md:px-6"
        aria-hidden
      >
        <motion.div
          className="flex max-w-full flex-col items-center justify-center"
          style={{
            opacity,
            scale,
            y,
            transformOrigin: 'center top',
          }}
        >
          <h2
            ref={textRef}
            className="year-wordmark max-w-full select-none text-center font-extrabold leading-none tracking-[-0.04em]"
            style={{
              opacity: ready ? 1 : 0,
              transition: 'opacity 0.25s ease',
            }}
          >
            <span className="whitespace-nowrap">{year}</span>
          </h2>
          {caption ? (
            <p className="mt-2 w-full text-center text-[11px] font-medium uppercase tracking-[0.22em] text-muted-foreground/65">
              {caption}
            </p>
          ) : null}
        </motion.div>
      </div>

      <div
        className="relative z-10 px-6 pb-16 md:px-10 md:pb-24"
        style={{ paddingTop: peekPad }}
      >
        {children}
      </div>
    </section>
  );
}
