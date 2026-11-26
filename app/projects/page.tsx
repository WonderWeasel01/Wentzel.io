'use client';

import { Suspense, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { projects } from '../../data/projects';
import { useLanguage } from '../../contexts/LanguageContext';
import { PageShell } from '../../components/SiteChrome';
import FeaturedProjectCard from '../../components/FeaturedProjectCard';
import YearBillboard from '../../components/YearBillboard';

const OUTDATED_PROJECT_IDS = new Set([
  'sydfund',
  'madhatter',
  'app-krudtraeven',
  'maden.dk',
  'wentzel-storage', // Pack Pal
  'brandsalg',
  'juvelen',
  'retsag',
]);

const RECENT_PROJECT_ORDER: Record<string, number> = {
  'wentzel-io': 20,
  'boardgame-stats': 19,
  'smash-data-sheet': 16,
  'vks-system-hardi': 15,
  'compassroom-hardi': 14,
  'gadefesten-app': 13,
  livsro: 12,
  'ecommerce-tennent': 11,
  discgolf: 10,
  'sonar-app': 9,
  nightlife: 8,
  cykelvaerket: 7,
  'beauty-by-wentzel': 5,
  'ab-fyrreparken': 4,
  onezite: 3,
  membar: 2,
  'membar-app': 1,
};

function parseDate(dateStr: string): number {
  if (dateStr === 'Beta udgivet') return 0;
  if (/opdateret i dag|updated today/i.test(dateStr)) {
    const now = new Date();
    return now.getFullYear() * 100 + (now.getMonth() + 1);
  }

  const months: Record<string, number> = {
    Januar: 1,
    Februar: 2,
    Marts: 3,
    April: 4,
    Maj: 5,
    Juni: 6,
    Juli: 7,
    August: 8,
    September: 9,
    Oktober: 10,
    November: 11,
    December: 12,
    January: 1,
    February: 2,
    March: 3,
    May: 5,
    June: 6,
    July: 7,
    October: 10,
    Jan: 1,
    Feb: 2,
    Mar: 3,
    Apr: 4,
    Jun: 6,
    Jul: 7,
    Aug: 8,
    Sep: 9,
    Oct: 10,
    Okt: 10,
    Nov: 11,
    Dec: 12,
  };

  const parts = dateStr.trim().split(' ');
  if (parts.length >= 2) {
    const monthKey = Object.keys(months).find((m) => m.toLowerCase() === parts[0].toLowerCase());
    const month = monthKey ? months[monthKey] : 0;
    const year = parseInt(parts[1]);
    if (month > 0 && !isNaN(year)) return year * 100 + month;
  }
  return 0;
}

function extractYear(dateValue: number): number {
  return dateValue > 0 ? Math.floor(dateValue / 100) : 0;
}

function ProjectsContent() {
  const { t } = useLanguage();
  const searchParams = useSearchParams();
  const category = searchParams.get('category');

  const byCategory = (project: (typeof projects)[number]) => {
    if (category === 'client') return project.type === 'client';
    if (category === 'personal') return project.type === 'personal';
    return true;
  };

  const projectDateValue = (project: (typeof projects)[number]) => {
    if (category === 'personal') return parseDate(project.year);
    return parseDate(t(`${project.translationKey}.date`));
  };

  const sortProjects = (a: (typeof projects)[number], b: (typeof projects)[number]) => {
    const dateCompare =
      category === 'personal'
        ? parseDate(b.year) - parseDate(a.year)
        : projectDateValue(b) - projectDateValue(a);
    if (dateCompare !== 0) return dateCompare;

    const orderA = RECENT_PROJECT_ORDER[a.id] ?? 0;
    const orderB = RECENT_PROJECT_ORDER[b.id] ?? 0;
    if (orderA !== orderB) return orderB - orderA;

    return 0;
  };

  const activeProjects = (projects || [])
    .filter(byCategory)
    .filter((project) => !OUTDATED_PROJECT_IDS.has(project.id))
    .sort(sortProjects);

  const outdatedProjects = (projects || [])
    .filter(byCategory)
    .filter((project) => OUTDATED_PROJECT_IDS.has(project.id))
    .sort((a, b) => a.title.localeCompare(b.title));

  const projectsByYear = useMemo(() => {
    const groups = new Map<number, typeof activeProjects>();

    for (const project of activeProjects) {
      const year = extractYear(projectDateValue(project));
      const key = year > 0 ? year : 0;
      const list = groups.get(key) ?? [];
      list.push(project);
      groups.set(key, list);
    }

    return [...groups.entries()].sort((a, b) => b[0] - a[0]);
  }, [activeProjects, category, t]);

  const getTitle = () => {
    if (category === 'client') return t('nav.clients');
    if (category === 'personal') return t('nav.personal');
    return t('projects.title');
  };

  const getSubtitle = () => {
    if (category === 'client') return t('projects.subtitle.clients');
    if (category === 'personal') return t('projects.subtitle.personal');
    return t('projects.subtitle');
  };

  return (
    <PageShell>
      <div className="relative z-10 pt-32 md:pt-40">
        <div className="mx-auto max-w-6xl px-6 md:px-10">
          <h1 className="text-balance text-4xl font-semibold leading-[1.1] tracking-tight md:text-[56px]">
            {getTitle()}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foreground/70">{getSubtitle()}</p>
        </div>

        <div className="mt-10 md:mt-14">
          {projectsByYear.map(([year, yearProjects]) => {
            const label = year > 0 ? String(year) : t('projects.year.unknown');
            const caption = `${yearProjects.length} ${
              yearProjects.length === 1 ? t('projects.year.count_one') : t('projects.year.count_many')
            }`;

            return (
              <YearBillboard key={year || 'unknown'} year={label} caption={caption}>
                <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
                  {yearProjects.map((project, index) => (
                    <motion.div
                      key={project.id}
                      initial={{ opacity: 0, y: 28 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-8% 0px' }}
                      transition={{
                        duration: 0.5,
                        ease: [0.22, 1, 0.36, 1],
                        delay: Math.min(index * 0.06, 0.28),
                      }}
                    >
                      <FeaturedProjectCard project={project} />
                    </motion.div>
                  ))}
                </div>
              </YearBillboard>
            );
          })}
        </div>

        {outdatedProjects.length > 0 ? (
          <section className="mx-auto w-full max-w-[1800px] px-6 pb-24 md:px-10 md:pb-28">
            <div className="mb-8 max-w-6xl md:mb-10">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t('projects.outdated.badge')}
              </p>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight text-foreground/70 md:text-3xl">
                {t('projects.outdated.title')}
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground md:text-base">
                {t('projects.outdated.subtitle')}
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-4 md:gap-5 lg:grid-cols-2">
              {outdatedProjects.map((project) => (
                <FeaturedProjectCard key={project.id} project={project} outdated />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

export default function ProjectsPage() {
  return (
    <Suspense
      fallback={
        <PageShell>
          <div className="px-6 pt-32 text-muted-foreground md:px-10">Loading...</div>
        </PageShell>
      }
    >
      <ProjectsContent />
    </Suspense>
  );
}
