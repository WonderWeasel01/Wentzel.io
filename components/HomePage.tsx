'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowUpRight, Sun, Moon, Github, Linkedin, Mail, ExternalLink, Download, GitCommitHorizontal, FileCode2, Timer, Sparkles, Twitter } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { projects as allProjects, type Project } from '../data/projects';
import {
  FEATURED_PROJECT_IDS,
  featuredFunStats,
  formatCompactNumber,
  type FeaturedFunStat,
} from '../data/featuredFun';
import CompanyCarousel from './Testimonials';
import { SiteTopBar } from './SiteChrome';
import ProjectImage from './ProjectImage';
import LanguageModal from './LanguageModal';
import ContactCtaButton from './ContactCtaButton';
import PillButton from './PillButton';
import TechDock from './TechDock';
import { SafeGradientBackground } from './SafeGradientBackground';

function useLocalTime(tz = 'Europe/Copenhagen', locale = 'da-DK') {
  const [time, setTime] = useState('');
  const [isNight, setIsNight] = useState(false);

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const hour = Number(
        new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: tz }).format(now)
      );
      setIsNight(hour < 6 || hour >= 20);
      setTime(
        new Intl.DateTimeFormat(locale, {
          hour: '2-digit',
          minute: '2-digit',
          hour12: locale !== 'da-DK',
          timeZone: tz,
        })
          .format(now)
          .toUpperCase()
      );
    };

    update();
    const id = setInterval(update, 30_000);
    return () => clearInterval(id);
  }, [tz, locale]);

  return { time, isNight };
}

function TimeIcon({ isNight }: { isNight: boolean }) {
  const Icon = isNight ? Moon : Sun;
  return <Icon className="size-4 animate-spin-slow opacity-70" />;
}

function FullWidthWordmark({
  children,
  className,
  mobileVh = 0.3,
  mobileLines,
  variant = 'hero',
}: {
  children: string;
  className?: string;
  mobileVh?: number;
  mobileLines?: [string, string];
  /** `footer` fills width in a fixed-height tray; `hero` keeps original top wordmark behavior. */
  variant?: 'hero' | 'footer';
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const stackedRef = useRef<HTMLSpanElement>(null);
  const singleRef = useRef<HTMLSpanElement>(null);
  const [ready, setReady] = useState(false);
  const isFooter = variant === 'footer';

  useEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const mobileQuery = window.matchMedia('(max-width: 767px)');
    let cancelled = false;
    let frame = 0;
    let retry = 0;

    const measureWidth = (isMobile: boolean) => {
      if (isMobile && mobileLines && stackedRef.current) {
        const lines = stackedRef.current.querySelectorAll<HTMLElement>('[data-wordmark-line]');
        return Math.max(1, ...Array.from(lines, (line) => line.scrollWidth));
      }
      return singleRef.current?.scrollWidth ?? text.scrollWidth;
    };

    const measureHeight = (isMobile: boolean) => {
      const el = isMobile && mobileLines ? stackedRef.current : singleRef.current;
      return el?.getBoundingClientRect().height ?? text.getBoundingClientRect().height;
    };

    const fit = () => {
      if (cancelled) return;

      const isMobile = mobileQuery.matches;
      const styles = getComputedStyle(container);
      const padX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
      const padY = parseFloat(styles.paddingTop) + parseFloat(styles.paddingBottom);
      const availableWidth = Math.max(0, container.clientWidth - padX);
      const availableHeight =
        container.clientHeight > 16
          ? container.clientHeight - padY
          : Math.round(window.innerHeight * mobileVh);

      // Layout not ready yet — retry briefly instead of locking opacity at 0.
      if (availableWidth <= 0) {
        if (retry < 20) {
          retry += 1;
          frame = requestAnimationFrame(fit);
        }
        return;
      }
      retry = 0;

      // Hero: fill tray width (small inset so bold glyph ink is not clipped).
      // Footer: stay inside the padded box (may crop mildly).
      const maxWidth = availableWidth * (isFooter ? 0.995 : 0.98);
      const constrainHeight = isFooter;
      const maxHeight = availableHeight * 1.35;

      let low = 8;
      let high = isFooter ? 1200 : Math.max(420, Math.round(availableWidth * 1.2));
      let best = low;

      while (low <= high) {
        const mid = Math.floor((low + high) / 2);
        text.style.fontSize = `${mid}px`;
        const width = measureWidth(isMobile);
        const fitsWidth = width > 0 && width <= maxWidth;
        const height = measureHeight(isMobile);
        const fitsHeight = !constrainHeight || (height > 0 && height <= maxHeight);
        if (fitsWidth && fitsHeight) {
          best = mid;
          low = mid + 1;
        } else if (width <= 0) {
          break;
        } else {
          high = mid - 1;
        }
      }

      text.style.fontSize = `${best}px`;
      setReady(true);
    };

    const scheduleFit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    };

    scheduleFit();
    void document.fonts.ready.then(() => {
      if (!cancelled) scheduleFit();
    });

    const observer = new ResizeObserver(scheduleFit);
    observer.observe(container);
    mobileQuery.addEventListener('change', scheduleFit);
    window.addEventListener('resize', scheduleFit);
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      mobileQuery.removeEventListener('change', scheduleFit);
      window.removeEventListener('resize', scheduleFit);
    };
  }, [children, mobileVh, mobileLines, isFooter]);

  return (
    <div
      ref={containerRef}
      className="flex h-full w-full items-end justify-start overflow-hidden px-6 md:justify-center md:overflow-visible md:px-1"
    >
      <h2
        ref={textRef}
        className={className}
        style={{
          // fontSize is set imperatively by the fit() loop — keep it out of React style
          // so re-renders do not reset the measured size back to a placeholder.
          opacity: ready ? 1 : 0,
          transition: 'opacity 0.25s ease',
        }}
      >
        {mobileLines ? (
          <span ref={stackedRef} className="block md:hidden">
            <span data-wordmark-line className="block whitespace-nowrap">
              {mobileLines[0]}
            </span>
            <span data-wordmark-line className="block whitespace-nowrap">
              {mobileLines[1]}
            </span>
          </span>
        ) : null}
        <span
          ref={singleRef}
          className={`whitespace-nowrap ${mobileLines ? 'hidden md:inline-block' : 'inline-block'}`}
        >
          {children}
        </span>
      </h2>
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="relative bg-background text-foreground">
      <SiteTopBar />
      <div className="relative">
        <Hero />
        <About />
      </div>
      <Highlights />
      <Skills />
      <CompanyCarousel />
      <Footer />
    </main>
  );
}

function Hero() {
  const { t, language, setLanguage } = useLanguage();
  const router = useRouter();
  const [cvLanguageModalOpen, setCvLanguageModalOpen] = useState(false);
  const locale = language === 'da' ? 'da-DK' : 'en-GB';
  const { time, isNight } = useLocalTime('Europe/Copenhagen', locale);
  const location = language === 'da' ? 'Næstved, Danmark' : 'Næstved, Denmark';

  const handleCvLanguageSelect = (lang: 'da' | 'en') => {
    setLanguage(lang);
    setCvLanguageModalOpen(false);
    router.push('/cv?download=1');
  };

  return (
    <section className="sticky top-0 z-0 h-screen min-h-screen overflow-hidden">
      <motion.div
        className="absolute inset-0 z-0"
        initial={{ opacity: 0, scale: 1.08, filter: 'blur(28px)' }}
        animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <SafeGradientBackground />
        <motion.div
          className="absolute inset-0 bg-black/25"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2, ease: 'easeOut' }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
      </motion.div>

      <motion.div
        className="relative z-10 px-6 pt-40 md:px-10 md:pt-48"
        initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="ml-auto max-w-md text-right md:max-w-lg">
          <p className="text-balance text-base font-medium leading-relaxed tracking-tight text-white md:text-lg">
            {t('home.hero.intro')}
          </p>

          <div className="mt-8 flex flex-wrap justify-end gap-3">
            <PillButton href="/projects">
              {t('home.hero.projects_cta')}
              <ArrowUpRight className="size-4" />
            </PillButton>
            <PillButton type="button" variant="outline" onClick={() => setCvLanguageModalOpen(true)}>
              <Download className="size-4" />
              {t('home.hero.cv_cta')}
            </PillButton>
          </div>
        </div>
      </motion.div>

      <LanguageModal
        open={cvLanguageModalOpen}
        onClose={() => setCvLanguageModalOpen(false)}
        onSelect={handleCvLanguageSelect}
      />

      <motion.div
        className="absolute inset-x-0 bottom-[38vh] z-10 flex items-center justify-between px-6 text-sm text-white/70 md:bottom-[36vh] md:px-10"
        initial={{ opacity: 0, filter: 'blur(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, delay: 0.9, ease: 'easeOut' }}
      >
        <span className="group relative cursor-help">
          {t('home.hero.tagline')}
          <span className="pointer-events-none absolute bottom-[calc(100%+0.5rem)] left-0 z-20 w-max max-w-[16rem] translate-y-1 rounded-lg bg-background/95 px-3 py-1.5 text-xs font-medium text-foreground opacity-0 shadow-lg ring-1 ring-white/10 backdrop-blur-sm transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
            {t('home.hero.tagline_tooltip')}
          </span>
        </span>
        <span className="hidden items-center gap-2 md:inline-flex">
          <TimeIcon isNight={isNight} />
          {time} <span className="opacity-60">{location}</span>
        </span>
        <span className="inline-flex items-center gap-2">
          {t('home.hero.scroll')} <span className="opacity-70">{t('home.hero.scrollHint')}</span>
          <ArrowDown className="size-4" />
        </span>
      </motion.div>

      <motion.div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[8] h-[36vh] w-full overflow-hidden md:h-auto md:overflow-visible"
        initial={{ opacity: 0, y: 40, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 1.1, delay: 1.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <FullWidthWordmark
          mobileVh={0.36}
          mobileLines={['ALEX', 'WENTZEL']}
          className="select-none text-left text-white font-extrabold leading-[0.88] tracking-[-0.04em] md:text-center md:leading-none"
        >
          WENTZEL
        </FullWidthWordmark>
      </motion.div>
    </section>
  );
}

function About() {
  const { t } = useLanguage();

  return (
    <section className="relative z-10 overflow-hidden rounded-t-3xl bg-background px-6 py-16 shadow-[0_-24px_80px_rgba(0,0,0,0.45)] md:px-10 md:py-48">
      <div className="relative mx-auto max-w-6xl">
        <div className="pointer-events-none absolute -right-4 top-0 z-20 md:-right-8 md:top-4 lg:right-0">
          <div className="relative size-36 rotate-3 overflow-hidden rounded-3xl border border-border bg-pill shadow-[0_20px_60px_rgba(0,0,0,0.45)] md:size-52 md:rotate-2 lg:size-64">
            <Image
              src="/images/alex.jpeg"
              alt="Alexander Wentzel"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 144px, (max-width: 1024px) 208px, 256px"
              priority
            />
          </div>
        </div>

        <h2 className="relative z-10 max-w-3xl pr-36 text-balance text-3xl font-semibold leading-[1.1] tracking-tight md:pr-56 md:text-[56px] lg:max-w-4xl lg:pr-72">
          {t('home.about.headline')}
        </h2>

        <div className="relative z-10 mt-20 grid gap-12 md:grid-cols-12 md:gap-16">
          <p className="text-sm uppercase tracking-widest text-muted-foreground md:col-span-3">{t('home.about.title')}</p>
          <div className="space-y-6 text-lg leading-relaxed text-foreground/90 md:col-span-9 md:text-xl">
            <p>{t('home.about.text')}</p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <a
                href="mailto:alex@wentzel.io"
                className="link-hover-blue inline-flex items-center gap-2 text-base font-medium text-foreground"
              >
                <Mail className="size-4" />
                alex@wentzel.io
              </a>
              <a
                href="https://github.com/WonderWeasel01"
                target="_blank"
                rel="noopener noreferrer"
                className="link-hover-blue inline-flex items-center gap-2 text-base font-medium text-foreground"
              >
                <Github className="size-4" />
                GitHub
              </a>
              <a
                href="https://www.linkedin.com/in/wentzel01"
                target="_blank"
                rel="noopener noreferrer"
                className="link-hover-blue inline-flex items-center gap-2 text-base font-medium text-foreground"
              >
                <Linkedin className="size-4" />
                LinkedIn
              </a>
              <a
                href="https://x.com/WonderWeasel01"
                target="_blank"
                rel="noopener noreferrer"
                className="link-hover-blue inline-flex items-center gap-2 text-base font-medium text-foreground"
              >
                <Twitter className="size-4" />
                X / Twitter
              </a>
            </div>
            <Link href="/projects" className="link-hover-blue inline-flex items-center gap-2 pt-4 text-base font-medium text-foreground">
              <ArrowUpRight className="size-4" />
              {t('home.about.cta')}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

function Highlights() {
  const { t, language } = useLanguage();
  const locale = language === 'da' ? 'da-DK' : 'en-US';

  const featured = FEATURED_PROJECT_IDS.map((id) => {
    const project = allProjects.find((p) => p.id === id);
    const fun = featuredFunStats.find((s) => s.projectId === id);
    if (!project || !fun) return null;
    return { project, fun };
  }).filter((row): row is { project: Project; fun: FeaturedFunStat } => Boolean(row));

  return (
    <section className="w-full pt-10 pb-10 md:pt-48 md:pb-14">
      <div className="px-6 md:px-10">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-balance text-3xl font-semibold leading-[1.1] tracking-tight md:text-[56px]">
            {t('home.highlights.title')}
          </h2>

          <div className="mt-12 grid gap-12 md:grid-cols-12">
            <p className="text-sm uppercase tracking-widest text-muted-foreground md:col-span-3">
              {t('home.highlights.label')}
            </p>
            <div className="space-y-4 text-base leading-relaxed text-foreground/80 md:col-span-9">
              <p>{t('home.highlights.desc')}</p>
              <p className="text-sm text-foreground/50">{t('home.highlights.disclaimer')}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-16 grid w-full grid-cols-1 gap-4 px-4 sm:grid-cols-2 md:gap-5 md:px-6 xl:grid-cols-3">
        {featured.map(({ project, fun }, index) => (
          <FeaturedProjectCard
            key={project.id}
            project={project}
            fun={fun}
            locale={locale}
            index={index}
          />
        ))}
      </div>

      <div className="mt-10 flex justify-center px-6">
        <PillButton href="/projects">
          {t('home.about.cta')}
          <ArrowUpRight className="size-4" />
        </PillButton>
      </div>
    </section>
  );
}

function FeaturedProjectCard({
  project,
  fun,
  locale,
  index,
}: {
  project: Project;
  fun: FeaturedFunStat;
  locale: string;
  index: number;
}) {
  const { t } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Mobile / touch: flip when the card sits in the middle of the viewport
  useEffect(() => {
    if (canHover) return;
    const node = cardRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setFlipped(entry.isIntersecting && entry.intersectionRatio >= 0.55);
      },
      {
        threshold: [0.35, 0.55, 0.7],
        rootMargin: '-18% 0px -18% 0px',
      }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [canHover]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ duration: 0.55, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="flip-scene h-[420px] w-full sm:h-[440px]"
      onMouseEnter={() => {
        if (canHover) setFlipped(true);
      }}
      onMouseLeave={() => {
        if (canHover) setFlipped(false);
      }}
    >
      <div className={`flip-card${flipped ? ' is-flipped' : ''}`}>
        {/* Front: focused project card */}
        <article className="flip-face flip-face-front absolute inset-0 overflow-hidden rounded-3xl border border-border bg-pill/40">
          <div className="absolute inset-0">
            <ProjectImage
              project={project}
              src={project.screenshot || project.image}
              alt={project.title}
              variant="card"
              imageClassName={`object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.05,0.85,0.05,1)]${flipped ? ' scale-[1.05]' : ''}`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between p-5 md:p-6">
            <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
              {t(`${project.translationKey}.label`)}
            </span>

            <div>
              <h3 className="text-balance text-2xl font-semibold tracking-tight text-white md:text-3xl md:leading-tight">
                {project.title}
              </h3>
              <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/75 line-clamp-2">
                {t(`home.fun.${fun.funKey}.blurb`)}
              </p>
            </div>
          </div>
        </article>

        {/* Back: fun fact + effort stats */}
        <article className="flip-face flip-face-back absolute inset-0 overflow-hidden rounded-3xl border border-border bg-[oklch(0.11_0.02_40)]">
          <div
            aria-hidden
            className={`pointer-events-none absolute -right-16 top-0 h-56 w-56 rounded-full bg-amber-400/15 blur-3xl transition-opacity duration-700${flipped ? ' opacity-100' : ' opacity-70'}`}
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -left-10 bottom-0 h-48 w-48 rounded-full bg-brand-blue/20 blur-3xl"
          />

          <div className="relative z-10 flex h-full flex-col justify-between p-6 md:p-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                {project.title}
              </p>
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-amber-200/90">
                <Sparkles className="size-4" />
                {t('home.highlights.instead')}
              </p>
            </div>

            <p className="text-balance text-2xl font-semibold leading-snug tracking-tight text-white md:text-[1.85rem] md:leading-[1.15]">
              {t(`home.fun.${fun.funKey}.fact`)}
            </p>

            <div>
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/50">
                    <GitCommitHorizontal className="size-3.5" />
                    {t('home.highlights.stats.commits')}
                  </div>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-white">
                    {formatCompactNumber(fun.commits, locale)}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/50">
                    <FileCode2 className="size-3.5" />
                    {t('home.highlights.stats.lines')}
                  </div>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-white">
                    {formatCompactNumber(fun.lines, locale)}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3">
                  <div className="flex items-center gap-1 text-[10px] uppercase tracking-wider text-white/50">
                    <Timer className="size-3.5" />
                    {t('home.highlights.stats.hours')}
                  </div>
                  <p className="mt-1 text-xl font-semibold tabular-nums text-white">
                    {formatCompactNumber(fun.hours, locale)}
                  </p>
                </div>
              </div>
              {fun.note ? (
                <p className="mt-3 text-xs text-white/40">{t(`home.highlights.note.${fun.note}`)}</p>
              ) : null}

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <PillButton href={`/projects/${project.id}`}>
                  {t('project.read_more')}
                  <ArrowUpRight className="size-4" />
                </PillButton>
                {project.website ? (
                  <a
                    href={project.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-hover-blue inline-flex items-center gap-2 text-sm font-medium text-white/80"
                  >
                    {t('project.visit')}
                    <ExternalLink className="size-3.5" />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </article>
      </div>
    </motion.div>
  );
}

function Skills() {
  const { t } = useLanguage();

  return (
    <section id="skills" className="relative w-full max-w-full scroll-mt-28 overflow-x-hidden pt-16 pb-24 md:scroll-mt-32 md:overflow-visible md:pt-24 md:pb-32 lg:pb-40">
      <h2 className="sr-only">{t('home.skills.title')}</h2>

      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-[22%] h-[28rem] w-[min(90vw,48rem)] -translate-x-1/2 rounded-full bg-brand-blue/10 blur-[100px]"
      />

      <div className="relative grid w-full min-w-0 grid-rows-[auto] gap-y-5 px-4 md:grid-rows-[auto_auto_auto] md:gap-y-8 md:px-6 lg:px-8">
        <motion.p
          initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="skills-lead hidden min-w-0 text-balance text-left text-4xl font-extrabold leading-[0.92] tracking-[-0.045em] md:block md:text-7xl lg:text-8xl xl:text-[7.5rem]"
        >
          {t('home.skills.title_lead')}
        </motion.p>

        <div className="min-w-0 w-full max-w-full overflow-x-hidden">
          <TechDock />
        </div>

        <motion.p
          initial={{ opacity: 0, y: 28, filter: 'blur(10px)' }}
          whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="hidden min-w-0 text-balance text-right text-3xl font-extrabold leading-[0.95] tracking-[-0.03em] text-foreground/55 md:block md:text-6xl lg:text-7xl xl:text-8xl"
        >
          {t('home.skills.title_trail')}
        </motion.p>
      </div>
    </section>
  );
}

function Footer() {
  const { t, language } = useLanguage();
  const locale = language === 'da' ? 'da-DK' : 'en-GB';
  const { time, isNight } = useLocalTime('Europe/Copenhagen', locale);
  const location = language === 'da' ? 'Næstved, Danmark' : 'Næstved, Denmark';
  const currentYear = new Date().getFullYear();

  return (
    <footer id="contact" className="relative w-full overflow-hidden bg-background pb-0 pt-12 text-white md:pt-28">
      <div className="relative z-20 w-full px-4 md:px-5">
        <div className="text-sm text-white/80">
          <span className="inline-flex items-center gap-2">
            <TimeIcon isNight={isNight} />
            {time} <span className="text-white/55">{location}</span>
          </span>
        </div>

        <div className="mt-8 flex flex-col gap-10 md:mt-20 md:flex-row md:items-start md:justify-between md:gap-8">
          <div className="flex max-w-xl flex-col">
            <h2 className="text-balance text-3xl font-semibold leading-[1.1] tracking-tight text-white md:text-[48px] lg:text-[56px]">
              {t('home.cta.title')}
            </h2>
            <ContactCtaButton href="mailto:alex@wentzel.io" className="mt-5 w-fit md:mt-8" />
          </div>

          <div className="grid grid-cols-2 gap-8 md:gap-20 md:pr-1">
            <div className="md:text-right">
              <p className="mb-4 text-sm text-white/60">{language === 'da' ? 'Udforsk' : 'Explore'}</p>
              <ul className="space-y-2 text-sm text-white">
                <li>
                  <Link href="/" className="link-hover-blue text-white">
                    Home
                  </Link>
                </li>
                <li>
                  <Link href="/projects" className="link-hover-blue text-white">
                    {t('nav.projects')}
                  </Link>
                </li>
                <li>
                  <Link href="/cv" className="link-hover-blue text-white">
                    {t('nav.cv')}
                  </Link>
                </li>
              </ul>
            </div>
            <div className="md:text-right">
              <p className="mb-4 text-sm text-white/60">{t('footer.socials')}</p>
              <ul className="space-y-2 text-sm text-white">
                <li>
                  <a href="mailto:alex@wentzel.io" className="link-hover-blue text-white">
                    alex@wentzel.io
                  </a>
                </li>
                <li>
                  <a
                    href="https://github.com/WonderWeasel01"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-hover-blue text-white"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    href="https://www.linkedin.com/in/wentzel01"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-hover-blue text-white"
                  >
                    LinkedIn
                  </a>
                </li>
                <li>
                  <a
                    href="https://x.com/WonderWeasel01"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-hover-blue text-white"
                  >
                    X / Twitter
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 md:mt-24">
          <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-white/70">
            © {currentYear} Alexander Wentzel. {t('footer.rights')}
          </p>
        </div>
      </div>

      <div className="relative mt-4 h-[clamp(7.5rem,18vh,12rem)] w-full overflow-hidden bg-background md:mt-8 md:h-[clamp(12rem,22vw,20rem)]">
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[40%] bg-gradient-to-b from-background from-0% via-background/80 via-45% to-transparent to-100%"
          aria-hidden
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-full w-full">
          <div
            className="absolute inset-x-0 bottom-0 h-full translate-y-[18%] md:translate-y-[4%]"
            style={{
              WebkitMaskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, black 26%, black 100%)',
              maskImage:
                'linear-gradient(to bottom, transparent 0%, rgba(0,0,0,0.4) 10%, black 26%, black 100%)',
            }}
          >
            <FullWidthWordmark
              variant="footer"
              mobileVh={0.2}
              mobileLines={['ALEX', 'WENTZEL']}
              className="footer-wordmark select-none text-left font-extrabold leading-[0.82] tracking-[-0.05em] md:text-center md:leading-none"
            >
              WENTZEL
            </FullWidthWordmark>
          </div>
        </div>
      </div>
    </footer>
  );
}
