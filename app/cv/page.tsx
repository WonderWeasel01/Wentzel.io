'use client';

import { motion, useScroll, useTransform, AnimatePresence, type MotionValue } from 'framer-motion';
import { useState, useEffect, useLayoutEffect, useRef, Suspense, type RefObject } from 'react';
import { useSearchParams } from 'next/navigation';
import PillButton from '../../components/PillButton';
import { PageShell } from '../../components/SiteChrome';
import { 
  Briefcase, 
  GraduationCap, 
  MapPin, 
  Calendar, 
  Mail, 
  Phone, 
  Linkedin,
  Github,
  Globe,
  Code,
  Layout,
  PenTool,
  Download,
} from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '../../contexts/LanguageContext';
import Link from 'next/link';
import ShurikenIcon from '../../components/ShurikenIcon';
import { downloadStructuredCvPdf } from '../../lib/cv-pdf';

interface TimelineItem {
  id: string;
  role: string;
  company: string;
  period: string;
  location?: string;
  description: string[];
  type: 'work' | 'education';
}

function CVPageContent() {
  const { t, language } = useLanguage();
  const searchParams = useSearchParams();
  const containerRef = useRef<HTMLDivElement>(null);
  const autoDownloadRef = useRef(false);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start center', 'end center'],
  });

  const [showPreview, setShowPreview] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadRotation, setDownloadRotation] = useState(0);
  const [closeRotation, setCloseRotation] = useState(0);
  const spinDownload = () => setDownloadRotation((r) => r + 180);
  const spinClose = () => setCloseRotation((r) => r + 180);

  useEffect(() => {
    if (searchParams.get('download') === '1') {
      autoDownloadRef.current = true;
      setShowPreview(true);
    }
  }, [searchParams]);

  const handleDownloadCv = async () => {
    const element = document.getElementById('structured-cv');
    if (!element || isDownloading) return;

    setIsDownloading(true);
    try {
      await downloadStructuredCvPdf({ element, language });
    } finally {
      setIsDownloading(false);
    }
  };

  useEffect(() => {
    if (!showPreview || !autoDownloadRef.current) return;

    const timer = window.setTimeout(() => {
      autoDownloadRef.current = false;
      void handleDownloadCv();
    }, 400);

    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once when preview opens via ?download=1
  }, [showPreview]);

  const timelineData: TimelineItem[] = [
    {
      id: 'hardi',
      role: t('cv.timeline.hardi.role'),
      company: t('cv.timeline.hardi.company'),
      period: `Oct 2026 - ${t('cv.present')}`,
      description: [
        t('cv.timeline.hardi.desc1'),
        t('cv.timeline.hardi.desc2'),
      ],
      type: 'work',
    },
    {
      id: 'membar-app',
      role: t('cv.timeline.membar_app.role'),
      company: 'Membar',
      period: `2025 - ${t('cv.present')}`,
      description: [
        t('cv.timeline.membar_app.desc1'),
        t('cv.timeline.membar_app.desc3'),
      ],
      type: 'work',
    },
    {
      id: 'onezite',
      role: t('cv.timeline.onezite.role'),
      company: 'Onezite ApS',
      period: 'Apr 2025 - Jan 2026',
      location: 'Næstved',
      description: [
        t('cv.timeline.onezite.desc2'),
        t('cv.timeline.onezite.desc3'),
      ],
      type: 'work',
    },
    {
      id: 'enterprise-pos',
      role: t('cv.timeline.enterprise_pos.role'),
      company: t('cv.timeline.enterprise_pos.company'),
      period: '2025',
      description: [
        t('cv.timeline.enterprise_pos.desc2'),
        t('cv.timeline.enterprise_pos.desc3'),
      ],
      type: 'work',
    },
    {
      id: 'realtruck-dev',
      role: t('cv.timeline.realtruck_dev.role'),
      company: t('cv.timeline.realtruck_dev.company'),
      period: '2021',
      location: 'Frederikssund',
      description: [
        t('cv.timeline.realtruck_dev.desc1'),
        t('cv.timeline.realtruck_dev.desc2'),
      ],
      type: 'work',
    },
    {
      id: 'datamatiker',
      role: t('cv.timeline.datamatiker.role'),
      company: t('cv.timeline.datamatiker.company'),
      period: 'Sep 2023 - Jan 2026',
      location: 'Næstved',
      description: [
        t('cv.timeline.datamatiker.desc2'),
      ],
      type: 'education',
    },
  ];

  const skills = [
    { name: t('cv.skill.react'), icon: Code },
    { name: t('cv.skill.typescript'), icon: Code },
    { name: t('cv.skill.frontend_arch'), icon: Layout },
    { name: t('cv.skill.realtime'), icon: Globe },
    { name: t('cv.skill.api'), icon: Code },
    { name: t('cv.skill.databases'), icon: Globe },
    { name: t('cv.skill.payments'), icon: PenTool },
    { name: t('cv.skill.fullstack'), icon: Layout },
  ];

  const languages = [
    { name: t('cv.language.danish'), level: t('cv.language.level.fluent') },
    { name: t('cv.language.english'), level: t('cv.language.level.fluent') },
    { name: t('cv.language.german'), level: t('cv.language.level.basic') },
  ];

  const workTimeline = timelineData.filter((item) => item.type === 'work');
  const educationTimeline = timelineData.filter((item) => item.type === 'education');

  return (
    <>
    <PageShell className="print:hidden">
      <div className="relative z-10 w-full px-6 pb-24 pt-32 md:px-10 md:pt-40">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mb-16"
            >
              <h1 className="mb-10 text-4xl font-semibold tracking-tight md:text-6xl">
                {t('cv.title')}
              </h1>

              <SectionHeader title={t('cv.info_section.title')} />

              <div className="rounded-3xl border border-border bg-pill/60 p-8">
                <p className="mb-6 text-lg leading-relaxed text-foreground/85 md:text-xl">
                  {t('cv.bio')}
                </p>
                
                <div className="flex flex-wrap gap-4 text-foreground/70">
                  <a href="mailto:alex@wentzel.io" className="link-hover-blue flex items-center gap-2">
                    <Mail size={18} />
                    alex@wentzel.io
                  </a>
                  <a href="tel:+4552391248" className="link-hover-blue flex items-center gap-2">
                    <Phone size={18} />
                    +45 52 39 12 48
                  </a>
                  <a href="https://www.linkedin.com/in/wentzel01" target="_blank" rel="noopener noreferrer" className="link-hover-blue flex items-center gap-2">
                    <Linkedin size={18} />
                    LinkedIn
                  </a>
                  <a href="https://github.com/WonderWeasel01" target="_blank" rel="noopener noreferrer" className="link-hover-blue flex items-center gap-2">
                    <Github size={18} />
                    GitHub
                  </a>
                </div>

                <div className="relative mt-8 flex flex-col items-start border-t border-border pt-8">
                  <PillButton type="button" size="md" onClick={() => setShowPreview(true)}>
                    {t('cv.view_cv')}
                  </PillButton>
                </div>
              </div>

            </motion.div>
          </div>

        {/* Timeline Section */}
        <div className="relative w-full px-6 pb-24 md:px-10">
          <div className="relative mx-auto max-w-4xl">
            <SectionHeader title={t('cv.experience')} />

            <div className="relative" ref={containerRef}>
              <MountainPathLine progress={scrollYProgress} />

              <div className="space-y-16">
                {workTimeline.map((item, index) => (
                  <TimelineItemCard
                    key={item.id}
                    item={item}
                    index={index}
                    containerRef={containerRef}
                  />
                ))}
                {educationTimeline.map((item, index) => (
                  <TimelineItemCard
                    key={item.id}
                    item={item}
                    index={workTimeline.length + index}
                    containerRef={containerRef}
                  />
                ))}
                <div className="h-8" aria-hidden />
              </div>
            </div>

            <div className="mt-20">
              <SectionHeader title={t('cv.competencies_section.title')} />

              <div className="grid gap-6 md:grid-cols-2">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45 }}
                  className="rounded-3xl border border-border bg-pill/60 p-8"
                >
                  <h3 className="mb-6 text-xl font-semibold">{t('cv.skills')}</h3>
                  <ul className="grid gap-2">
                    {skills.map((skill, index) => (
                      <li key={index} className="flex items-center gap-3 text-sm md:text-base">
                        <div className="size-2 shrink-0 rounded-full bg-white/60" />
                        <span>{skill.name}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: 0.05 }}
                  className="rounded-3xl border border-border bg-pill/60 p-8"
                >
                  <h3 className="mb-6 flex items-center gap-2 text-xl font-semibold">
                    <Globe className="text-foreground/70" />
                    {t('cv.languages')}
                  </h3>
                  <ul className="space-y-3">
                    {languages.map((lang, index) => (
                      <li key={index} className="flex items-center justify-between">
                        <span className="font-medium">{lang.name}</span>
                        <span className="text-sm text-muted-foreground">{lang.level}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageShell>

    {/* Structured CV Modal */}
    <AnimatePresence>
    {showPreview && (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm print:static print:inset-auto print:z-[100] print:block print:bg-white print:p-0 print:backdrop-blur-none"
        onClick={() => setShowPreview(false)}
      >
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white max-h-[90vh] overflow-y-auto rounded-lg shadow-2xl max-w-[210mm] w-full print:max-h-none print:overflow-visible print:shadow-none print:rounded-none print:max-w-none print:w-full"
        >
          <StructuredCvDocument
            t={t}
            timelineData={timelineData}
            skills={skills}
            languages={languages}
          />
        </motion.div>

        {/* Floating Download Button */}
        <motion.button
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          type="button"
          disabled={isDownloading}
          onClick={(e) => {
            e.stopPropagation();
            void handleDownloadCv();
          }}
          onMouseEnter={spinDownload}
          onMouseLeave={spinDownload}
          className="group fixed bottom-6 right-6 z-[80] flex items-center gap-2 rounded-full bg-brand-blue px-5 py-3 text-sm font-medium text-white shadow-2xl ring-1 ring-white/10 transition-colors duration-300 hover:bg-brand-blue/90 disabled:cursor-wait disabled:opacity-80 print:hidden md:bottom-8 md:right-8"
        >
          <span
            className="relative inline-flex will-change-transform transition-transform duration-500 ease-in-out"
            style={{ transform: `rotate(${downloadRotation}deg)` }}
          >
            <Download size={18} />
          </span>
          <span className="relative inline-block">
            {isDownloading ? t('cv.download.loading') : t('cv.download.button')}
          </span>
        </motion.button>

        {/* Floating Close Button */}
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={(e) => {
            e.stopPropagation();
            setShowPreview(false);
          }}
          onMouseEnter={spinClose}
          onMouseLeave={spinClose}
          aria-label="Luk"
          className="group fixed right-6 top-6 z-[80] flex size-10 items-center justify-center rounded-full bg-brand-blue text-white shadow-2xl ring-1 ring-white/10 transition-colors duration-300 hover:bg-brand-blue/90 print:hidden md:right-8 md:top-8"
        >
          <span
            className="relative inline-flex will-change-transform transition-transform duration-500 ease-in-out"
            style={{ transform: `rotate(${closeRotation}deg)` }}
          >
            <ShurikenIcon className="size-4" />
          </span>
        </motion.button>
      </div>
    )}
    </AnimatePresence>
    </>
  );
}

export default function CVPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <div className="px-6 pt-32 text-muted-foreground md:px-10">Loading...</div>
        </PageShell>
      }
    >
      <CVPageContent />
    </Suspense>
  );
}

const CV_CONTACT = {
  email: 'alex@wentzel.io',
  phone: '+4552391248',
  phoneDisplay: '+45 52 39 12 48',
  linkedin: 'https://www.linkedin.com/in/wentzel01',
  linkedinLabel: 'linkedin.com/in/wentzel01',
  github: 'https://github.com/WonderWeasel01',
  githubLabel: 'github.com/WonderWeasel01',
  website: 'https://wentzel.io',
  websiteLabel: 'wentzel.io',
  maps: 'https://www.google.com/maps/search/?api=1&query=Næstved,Denmark',
};

function CvDocumentLink({
  href,
  children,
  className = '',
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={`text-[#0077a8] underline decoration-[#0077a8]/40 underline-offset-2 hover:text-brand-blue ${className}`}
    >
      {children}
    </a>
  );
}

const STRUCTURED_CV_WORK_IDS = ['hardi', 'membar-app', 'onezite', 'enterprise-pos', 'realtruck-dev'] as const;

function StructuredCvDocument({
  t,
  timelineData,
  skills,
  languages,
}: {
  t: (key: string, vars?: Record<string, string | number>) => string;
  timelineData: TimelineItem[];
  skills: { name: string; icon: typeof Code }[];
  languages: { name: string; level: string }[];
}) {
  const workItems = STRUCTURED_CV_WORK_IDS
    .map((id) => timelineData.find((item) => item.id === id))
    .filter((item): item is TimelineItem => Boolean(item));
  const educationItems = timelineData.filter((item) => item.type === 'education');

  return (
    <div
      id="structured-cv"
      className="mx-auto max-w-[210mm] bg-white p-10 font-sans text-[#111827] print:p-8"
    >
      <header className="mb-8 flex items-center gap-6 border-b-2 border-[#111827] pb-5">
        <div className="relative size-24 shrink-0 overflow-hidden rounded-full border border-[#e5e7eb]">
          <Image
            src="/images/alex.jpeg"
            alt="Alexander Wentzel"
            fill
            className="object-cover"
            priority
          />
        </div>
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight text-[#111827]">Alexander Wentzel</h1>
          <p className="mt-1 text-lg font-medium text-[#374151]">{t('cv.role.title')}</p>
          <p className="mt-3 text-sm leading-relaxed text-[#4b5563]">
            <CvDocumentLink href={`mailto:${CV_CONTACT.email}`}>{CV_CONTACT.email}</CvDocumentLink>
            {' · '}
            <CvDocumentLink href={`tel:${CV_CONTACT.phone}`}>{CV_CONTACT.phoneDisplay}</CvDocumentLink>
            {' · '}
            <CvDocumentLink href={CV_CONTACT.maps}>{t('cv.location')}</CvDocumentLink>
            {' · '}
            <CvDocumentLink href={CV_CONTACT.linkedin}>{CV_CONTACT.linkedinLabel}</CvDocumentLink>
            {' · '}
            <CvDocumentLink href={CV_CONTACT.github}>{CV_CONTACT.githubLabel}</CvDocumentLink>
            {' · '}
            <CvDocumentLink href={CV_CONTACT.website}>{CV_CONTACT.websiteLabel}</CvDocumentLink>
          </p>
        </div>
      </header>

      <div className="space-y-7 text-sm leading-relaxed text-[#1f2937]">
        <section>
          <h2 className="mb-2 border-b border-[#d1d5db] pb-1 text-base font-bold uppercase tracking-wide text-[#111827]">
            {t('cv.profile')}
          </h2>
          <p className="text-[#1f2937]">{t('cv.bio.short')}</p>
        </section>

        <section>
          <h2 className="mb-2 border-b border-[#d1d5db] pb-1 text-base font-bold uppercase tracking-wide text-[#111827]">
            {t('cv.skills')}
          </h2>
          <p className="text-[#1f2937]">{skills.map((skill) => skill.name).join(' · ')}</p>
        </section>

        <section>
          <h2 className="mb-3 border-b border-[#d1d5db] pb-1 text-base font-bold uppercase tracking-wide text-[#111827]">
            {t('cv.experience')}
          </h2>
          <div className="space-y-5">
            {workItems.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-bold text-[#111827]">{item.role}</h3>
                  <span className="text-xs font-medium text-[#6b7280]">{item.period}</span>
                </div>
                <p className="text-sm font-medium text-[#374151]">{item.company}</p>
                {item.description.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[#374151]">
                    {item.description.map((desc, i) => (
                      <li key={i}>{desc}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-3 border-b border-[#d1d5db] pb-1 text-base font-bold uppercase tracking-wide text-[#111827]">
            {t('cv.education')}
          </h2>
          <div className="space-y-4">
            {educationItems.map((item) => (
              <div key={item.id}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 className="font-bold text-[#111827]">{item.company}</h3>
                  <span className="text-xs font-medium text-[#6b7280]">{item.period}</span>
                </div>
                <p className="text-sm text-[#374151]">{item.role}</p>
                {item.description.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[#374151]">
                    {item.description.map((desc, i) => (
                      <li key={i}>{desc}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="mb-2 border-b border-[#d1d5db] pb-1 text-base font-bold uppercase tracking-wide text-[#111827]">
            {t('cv.languages')}
          </h2>
          <p className="text-[#1f2937]">
            {languages.map((lang) => `${lang.name} (${lang.level})`).join(' · ')}
          </p>
        </section>
      </div>
    </div>
  );
}

function SectionHeader({ title }: { title: string }) {
  return (
    <div className="mb-6 flex items-center gap-3">
      <div className="h-px flex-1 bg-border" />
      <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">{title}</h2>
      <div className="h-px flex-1 bg-border" />
    </div>
  );
}

const WAVE_TURNS = 2.6;
const WAVE_AMP = 16;
const PATH_VIEW_W = 64;
const PATH_VIEW_H = 1000;
const PATH_CENTER = PATH_VIEW_W / 2;

function spineOffsetX(t: number) {
  const clamped = Math.min(1, Math.max(0, t));
  return Math.sin(clamped * Math.PI * 2 * WAVE_TURNS) * WAVE_AMP;
}

function buildMountainPath() {
  const steps = 64;
  let d = '';
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = PATH_CENTER + spineOffsetX(t);
    const y = t * PATH_VIEW_H;
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return d;
}

const MOUNTAIN_PATH = buildMountainPath();
const TIMELINE_SPINE_X = 'left-[20px] md:left-1/2';

function useSpineOffset(containerRef: RefObject<HTMLDivElement | null>) {
  const pointRef = useRef<HTMLDivElement>(null);
  const [offsetX, setOffsetX] = useState(0);

  useLayoutEffect(() => {
    const update = () => {
      const container = containerRef.current;
      const el = pointRef.current;
      if (!container || !el) return;
      const cRect = container.getBoundingClientRect();
      const pRect = el.getBoundingClientRect();
      if (cRect.height <= 0) return;
      const t = (pRect.top + pRect.height / 2 - cRect.top) / cRect.height;
      setOffsetX(spineOffsetX(t));
    };

    update();
    const ro = new ResizeObserver(update);
    if (containerRef.current) ro.observe(containerRef.current);
    window.addEventListener('resize', update);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [containerRef]);

  return { pointRef, offsetX };
}

function MountainPathSvg({ stroke, className = '' }: { stroke: string; className?: string }) {
  return (
    <svg
      className={`h-full w-full ${className}`}
      viewBox={`0 0 ${PATH_VIEW_W} ${PATH_VIEW_H}`}
      preserveAspectRatio="none"
      fill="none"
      aria-hidden
    >
      <path
        d={MOUNTAIN_PATH}
        stroke={stroke}
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function MountainPathLine({ progress }: { progress: MotionValue<number> }) {
  const clipPath = useTransform(
    progress,
    [0, 1],
    ['inset(0px 0px 100% 0px)', 'inset(0px 0px 0% 0px)']
  );
  const endX = PATH_CENTER + spineOffsetX(1);
  const endLeft = `${(endX / PATH_VIEW_W) * 100}%`;

  return (
    <div
      className={`pointer-events-none absolute top-0 h-full w-16 -translate-x-1/2 ${TIMELINE_SPINE_X}`}
    >
      <MountainPathSvg stroke="#9ca3af" className="opacity-30" />
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <MountainPathSvg stroke="#ffffff" />
      </motion.div>

      {/* Anchored to the SVG path endpoint so it cannot drift off the line */}
      <motion.div
        className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
        style={{ left: endLeft, top: '100%' }}
        initial="idle"
        whileInView="hit"
        viewport={{ once: true, amount: 0, margin: '0px 0px -50% 0px' }}
      >
        <motion.span
          className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45"
          variants={{
            idle: { scale: 1, opacity: 0 },
            hit: {
              scale: [1, 5.5],
              opacity: [0.65, 0],
              transition: { duration: 1.05, ease: 'easeOut' },
            },
          }}
        />
        <motion.span
          className="absolute left-1/2 top-1/2 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30"
          variants={{
            idle: { scale: 1, opacity: 0 },
            hit: {
              scale: [1, 3.8],
              opacity: [0.5, 0],
              transition: { duration: 0.85, ease: 'easeOut', delay: 0.08 },
            },
          }}
        />
        <motion.div
          className="relative size-5 rounded-full border-4 border-background bg-white"
          variants={{
            idle: { scale: 0.7, opacity: 0.4, boxShadow: '0 0 0 0 rgba(255,255,255,0)' },
            hit: {
              scale: [0.7, 1.9, 1.2],
              opacity: 1,
              boxShadow: [
                '0 0 0 0 rgba(255,255,255,0)',
                '0 0 32px 12px rgba(255,255,255,0.55)',
                '0 0 18px 6px rgba(255,255,255,0.3)',
              ],
              transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
            },
          }}
        />
      </motion.div>
    </div>
  );
}

function TimelinePoint({
  containerRef,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const { pointRef, offsetX } = useSpineOffset(containerRef);

  return (
    <div
      ref={pointRef}
      className={`absolute top-6 z-10 -translate-x-1/2 ${TIMELINE_SPINE_X}`}
      style={{ marginLeft: offsetX }}
    >
      <motion.div
        initial="idle"
        whileInView="hit"
        viewport={{ once: true, amount: 0, margin: '0px 0px -50% 0px' }}
      >
        <motion.span
          className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/45"
          variants={{
            idle: { scale: 1, opacity: 0 },
            hit: {
              scale: [1, 5.5],
              opacity: [0.65, 0],
              transition: { duration: 1, ease: 'easeOut' },
            },
          }}
        />
        <motion.span
          className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/35"
          variants={{
            idle: { scale: 1, opacity: 0 },
            hit: {
              scale: [1, 4],
              opacity: [0.55, 0],
              transition: { duration: 0.85, ease: 'easeOut', delay: 0.06 },
            },
          }}
        />
        <motion.span
          className="absolute left-1/2 top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/25"
          variants={{
            idle: { scale: 1, opacity: 0 },
            hit: {
              scale: [1, 2.8],
              opacity: [0.45, 0],
              transition: { duration: 0.65, ease: 'easeOut', delay: 0.12 },
            },
          }}
        />
        <motion.div
          className="relative size-4 rounded-full border-4 border-background bg-white shadow-[0_0_0_0_rgba(255,255,255,0.45)]"
          variants={{
            idle: { scale: 0.7, opacity: 0.4, boxShadow: '0 0 0 0 rgba(255,255,255,0)' },
            hit: {
              scale: [0.7, 1.85, 1.15],
              opacity: 1,
              boxShadow: [
                '0 0 0 0 rgba(255,255,255,0)',
                '0 0 28px 10px rgba(255,255,255,0.55)',
                '0 0 14px 4px rgba(255,255,255,0.25)',
              ],
              transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] },
            },
          }}
        />
      </motion.div>
    </div>
  );
}

function TimelineItemCard({
  item,
  index,
  containerRef,
}: {
  item: TimelineItem;
  index: number;
  containerRef: RefObject<HTMLDivElement | null>;
}) {
  const isEven = index % 2 === 0;
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.5, delay: index * 0.1 }}
      className={`relative flex flex-col md:flex-row gap-6 md:gap-24 ${
        isEven ? 'md:flex-row-reverse' : ''
      }`}
    >
      <TimelinePoint containerRef={containerRef} />

      {/* Content Side */}
      <div className={`flex-1 pl-12 md:pl-0 ${isEven ? 'md:pr-12 md:text-right' : 'md:pl-12'}`}>
        <div className={`relative rounded-3xl border border-border bg-pill/60 p-6 transition hover:border-foreground/20
          ${isEven ? 'md:mr-auto' : 'md:ml-auto'}
        `}>
          <div className={`hidden md:block absolute top-6 size-4 rotate-45 border-border bg-pill
            ${isEven 
              ? '-left-2.5 border-l border-b'
              : '-right-2.5 border-t border-r'
            }
          `} />

          <div className={`mb-2 flex items-center gap-2 text-sm font-medium text-foreground/70
            ${isEven ? 'md:flex-row-reverse' : ''}
          `}>
            <Calendar size={14} />
            {item.period}
          </div>

          <h3 className="mb-1 text-xl font-semibold">{item.role}</h3>
          
          <div className={`mb-4 flex items-center gap-2 text-foreground/70
            ${isEven ? 'md:flex-row-reverse' : ''}
          `}>
            {item.type === 'work' ? <Briefcase size={16} /> : <GraduationCap size={16} />}
            <span className="font-medium">{item.company}</span>
          </div>

          {item.location && (
            <div className={`mb-4 flex items-center gap-2 text-xs text-muted-foreground
              ${isEven ? 'md:flex-row-reverse' : ''}
            `}>
              <MapPin size={12} />
              {item.location}
            </div>
          )}

          {item.description.length > 0 && (
            <ul className={`space-y-2 text-sm text-foreground/75
              ${isEven ? 'text-right' : 'text-left'}
            `}>
              {item.description.map((desc, i) => (
                <li key={i}>{desc}</li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Empty Side for Desktop Balance */}
      <div className="hidden md:block flex-1" />
    </motion.div>
  );
}

