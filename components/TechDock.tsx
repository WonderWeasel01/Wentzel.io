'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { FaJava } from 'react-icons/fa';
import {
  SiFramer,
  SiNextdotjs,
  SiPostgresql,
  SiReact,
  SiRust,
  SiTailwindcss,
  SiTypescript,
} from 'react-icons/si';
import type { IconType } from 'react-icons';

type TechItem = {
  name: string;
  short: string;
  icon: IconType;
  accent: string;
  glow: string;
};

const techStack: TechItem[] = [
  { name: 'React', short: 'UI', icon: SiReact, accent: '#61DAFB', glow: 'rgba(97, 218, 251, 0.45)' },
  { name: 'Next.js', short: 'App', icon: SiNextdotjs, accent: '#F4F4F5', glow: 'rgba(255, 255, 255, 0.28)' },
  { name: 'Java', short: 'JVM', icon: FaJava, accent: '#ED8B00', glow: 'rgba(237, 139, 0, 0.4)' },
  { name: 'Rust', short: 'Sys', icon: SiRust, accent: '#DEA584', glow: 'rgba(222, 165, 132, 0.38)' },
  { name: 'TypeScript', short: 'Types', icon: SiTypescript, accent: '#3178C6', glow: 'rgba(49, 120, 198, 0.42)' },
  { name: 'Tailwind CSS', short: 'CSS', icon: SiTailwindcss, accent: '#06B6D4', glow: 'rgba(6, 182, 212, 0.4)' },
  { name: 'PostgreSQL', short: 'Data', icon: SiPostgresql, accent: '#5B9BFF', glow: 'rgba(91, 155, 255, 0.4)' },
  { name: 'Framer Motion', short: 'Motion', icon: SiFramer, accent: '#BBD9FF', glow: 'rgba(0, 85, 255, 0.35)' },
];

const ORB_OFFSETS = [-6, 10, -2, 12, -8, 6, -4, 8];

/** Scattered positions for free-floating mobile icons */
const MOBILE_LAYOUT: { top: string; left: string; size: number; drift: number }[] = [
  { top: '6%', left: '8%', size: 58, drift: 8 },
  { top: '4%', left: '58%', size: 72, drift: -10 },
  { top: '22%', left: '32%', size: 64, drift: 12 },
  { top: '28%', left: '74%', size: 54, drift: -7 },
  { top: '48%', left: '6%', size: 68, drift: 9 },
  { top: '46%', left: '48%', size: 56, drift: -11 },
  { top: '68%', left: '22%', size: 62, drift: 7 },
  { top: '66%', left: '66%', size: 70, drift: -9 },
];

function TechOrb({
  item,
  index,
  active,
  onActivate,
  reduceMotion,
}: {
  item: TechItem;
  index: number;
  active: boolean;
  onActivate: () => void;
  reduceMotion: boolean | null;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 260, damping: 20, mass: 0.3 });
  const springY = useSpring(y, { stiffness: 260, damping: 20, mass: 0.3 });
  const Icon = item.icon;
  const offsetY = ORB_OFFSETS[index % ORB_OFFSETS.length];

  const handleMove = (event: MouseEvent<HTMLButtonElement>) => {
    if (reduceMotion) return;
    const bounds = ref.current?.getBoundingClientRect();
    if (!bounds) return;
    x.set((event.clientX - bounds.left - bounds.width / 2) * 0.22);
    y.set((event.clientY - bounds.top - bounds.height / 2) * 0.22);
  };

  return (
    <motion.li
      initial={reduceMotion ? false : { opacity: 0, y: 40, scale: 0.8 }}
      whileInView={{ opacity: 1, y: offsetY, scale: 1 }}
      viewport={{ once: true, amount: 0.35 }}
      transition={{
        duration: 0.7,
        delay: index * 0.055,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="relative"
      style={{ zIndex: active ? 20 : 1 }}
    >
      <motion.button
        ref={ref}
        type="button"
        aria-label={item.name}
        aria-pressed={active}
        onMouseEnter={onActivate}
        onFocus={onActivate}
        onMouseMove={handleMove}
        onMouseLeave={() => {
          x.set(0);
          y.set(0);
        }}
        style={{ x: springX, y: springY }}
        className="group relative isolate flex size-[3.5rem] shrink-0 items-center justify-center rounded-[1.1rem] outline-none focus-visible:ring-2 focus-visible:ring-brand-blue sm:size-[4.5rem] sm:rounded-[1.25rem] md:size-[5.25rem] md:rounded-[1.5rem] lg:size-[5.85rem] lg:rounded-[1.65rem] xl:size-[6.5rem] xl:rounded-[1.85rem]"
      >
        <motion.span
          aria-hidden
          className="absolute -inset-3 rounded-[2rem] blur-2xl"
          animate={{
            opacity: active ? 0.9 : 0,
            scale: active ? 1 : 0.7,
          }}
          transition={{ type: 'spring', stiffness: 200, damping: 22 }}
          style={{ background: item.glow }}
        />

        <motion.span
          className="absolute inset-0 rounded-[inherit] border backdrop-blur-md"
          animate={{
            borderColor: active ? `${item.accent}66` : 'rgba(255,255,255,0.12)',
            backgroundColor: active ? 'rgba(255,255,255,0.08)' : 'rgba(18,16,15,0.78)',
            boxShadow: active
              ? `0 18px 50px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.18), 0 0 0 1px ${item.accent}33`
              : '0 14px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.08)',
            scale: active ? 1.08 : 1,
          }}
          transition={{ type: 'spring', stiffness: 280, damping: 22 }}
        />

        <motion.span
          className="relative z-10 flex size-[52%] items-center justify-center"
          style={{ color: item.accent }}
          animate={reduceMotion ? undefined : { scale: active ? 1.14 : 1, rotate: active ? -4 : 0 }}
          transition={{ type: 'spring', stiffness: 280, damping: 16 }}
        >
          <Icon className="size-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]" />
        </motion.span>
      </motion.button>
    </motion.li>
  );
}

function MobileFloatingIcon({
  item,
  index,
  active,
  onActivate,
  reduceMotion,
}: {
  item: TechItem;
  index: number;
  active: boolean;
  onActivate: () => void;
  reduceMotion: boolean | null;
}) {
  const layout = MOBILE_LAYOUT[index % MOBILE_LAYOUT.length];
  const Icon = item.icon;

  return (
    <motion.button
      type="button"
      aria-label={item.name}
      aria-pressed={active}
      onClick={onActivate}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.6 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="absolute outline-none"
      style={{
        top: layout.top,
        left: layout.left,
        width: layout.size,
        height: layout.size,
        zIndex: active ? 30 : 10,
      }}
    >
      <motion.span
        className="relative flex size-full items-center justify-center"
        animate={
          reduceMotion
            ? undefined
            : {
                y: [0, layout.drift, 0],
                rotate: active ? [-3, 3, -3] : [0, 0, 0],
              }
        }
        transition={
          reduceMotion
            ? undefined
            : {
                y: { duration: 3.6 + index * 0.25, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' },
              }
        }
      >
        <motion.span
          aria-hidden
          className="absolute inset-[-30%] rounded-full blur-2xl"
          animate={{ opacity: active ? 0.85 : 0.15, scale: active ? 1.1 : 0.8 }}
          style={{ background: item.glow }}
        />
        <motion.span
          className="relative flex size-full items-center justify-center rounded-[1.35rem] border backdrop-blur-md"
          animate={{
            borderColor: active ? `${item.accent}77` : 'rgba(255,255,255,0.14)',
            backgroundColor: active ? 'rgba(255,255,255,0.1)' : 'rgba(18,16,15,0.72)',
            scale: active ? 1.12 : 1,
            boxShadow: active
              ? `0 16px 40px rgba(0,0,0,0.4), 0 0 0 1px ${item.accent}40`
              : '0 12px 28px rgba(0,0,0,0.32)',
          }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <span className="flex size-[48%] items-center justify-center" style={{ color: item.accent }}>
            <Icon className="size-full drop-shadow-[0_6px_14px_rgba(0,0,0,0.4)]" />
          </span>
        </motion.span>
      </motion.span>
    </motion.button>
  );
}

function MobileTechField({
  activeName,
  setActiveName,
  reduceMotion,
}: {
  activeName: string;
  setActiveName: (name: string) => void;
  reduceMotion: boolean | null;
}) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const activeNameRef = useRef(activeName);
  activeNameRef.current = activeName;

  const { scrollYProgress } = useScroll({
    target: fieldRef,
    offset: ['start 0.75', 'end 0.35'],
  });

  const indexMotion = useTransform(scrollYProgress, [0, 1], [0, techStack.length - 0.001]);

  useMotionValueEvent(indexMotion, 'change', (value) => {
    const next = techStack[Math.min(techStack.length - 1, Math.max(0, Math.floor(value)))];
    if (next && next.name !== activeNameRef.current) {
      setActiveName(next.name);
    }
  });

  return (
    <div ref={fieldRef} className="relative mx-auto min-h-[30rem] w-full max-w-md md:hidden">
      {techStack.map((item, index) => (
        <MobileFloatingIcon
          key={item.name}
          item={item}
          index={index}
          active={activeName === item.name}
          onActivate={() => setActiveName(item.name)}
          reduceMotion={reduceMotion}
        />
      ))}
    </div>
  );
}

export default function TechDock() {
  const reduceMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);
  const [activeName, setActiveName] = useState<string>(techStack[0].name);
  const [hovered, setHovered] = useState(false);
  const mouseX = useMotionValue(50);
  const mouseY = useMotionValue(40);
  const springX = useSpring(mouseX, { stiffness: 80, damping: 20 });
  const springY = useSpring(mouseY, { stiffness: 80, damping: 20 });
  const spotlightBackground = useMotionTemplate`radial-gradient(28rem circle at ${springX}% ${springY}%, rgba(0, 163, 255, 0.2), transparent 58%)`;

  const active = techStack.find((item) => item.name === activeName) ?? techStack[0];

  useEffect(() => {
    // Desktop auto-cycle only; mobile uses scroll
    if (reduceMotion || hovered) return;
    const mq = window.matchMedia('(min-width: 768px)');
    if (!mq.matches) return;

    const id = window.setInterval(() => {
      setActiveName((current) => {
        const index = techStack.findIndex((item) => item.name === current);
        return techStack[(index + 1) % techStack.length].name;
      });
    }, 2600);
    return () => window.clearInterval(id);
  }, [hovered, reduceMotion]);

  const handleStageMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !stageRef.current) return;
    const bounds = stageRef.current.getBoundingClientRect();
    mouseX.set(((event.clientX - bounds.left) / bounds.width) * 100);
    mouseY.set(((event.clientY - bounds.top) / bounds.height) * 100);
  };

  return (
    <div className="relative w-full max-w-full overflow-x-hidden py-2 md:overflow-visible md:py-4">
      <MobileTechField
        activeName={activeName}
        setActiveName={setActiveName}
        reduceMotion={reduceMotion}
      />

      {/* Desktop: original dock */}
      <div className="relative hidden md:block">
        <motion.div
          aria-hidden
          initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="pointer-events-none absolute inset-x-[8%] top-1/2 h-64 -translate-x-1/2 rounded-full bg-brand-blue/15 blur-3xl"
        />

        <motion.div
          ref={stageRef}
          onMouseMove={handleStageMove}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          initial={reduceMotion ? false : { opacity: 0, y: 36, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-visible"
        >
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
            style={{ background: spotlightBackground }}
          />

          <div className="relative z-10 flex flex-col items-center justify-center gap-12 px-4 py-14">
            <div className="relative flex min-h-[7rem] w-full flex-col items-center justify-center">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.name}
                  initial={reduceMotion ? false : { opacity: 0, y: 22, filter: 'blur(10px)', scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)', scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -16, filter: 'blur(10px)', scale: 0.98 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="text-center"
                >
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.28em]"
                    style={{ color: `${active.accent}cc` }}
                  >
                    {active.short}
                  </p>
                  <p
                    className="mt-2 whitespace-nowrap text-[clamp(1.75rem,6vw,5.25rem)] font-extrabold leading-none tracking-[-0.05em]"
                    style={{
                      color: active.accent,
                      textShadow: `0 0 60px ${active.glow}`,
                    }}
                  >
                    {active.name}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <ul className="flex w-full max-w-6xl flex-nowrap items-end justify-center gap-x-4 overflow-visible px-1 pb-4 pt-2 lg:gap-x-5">
              {techStack.map((item, index) => (
                <TechOrb
                  key={item.name}
                  item={item}
                  index={index}
                  active={activeName === item.name}
                  onActivate={() => setActiveName(item.name)}
                  reduceMotion={reduceMotion}
                />
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
