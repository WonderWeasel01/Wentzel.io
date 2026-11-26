'use client';

import Link from 'next/link';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import { Project } from '../data/projects';
import ProjectImage from './ProjectImage';
import PillButton from './PillButton';
import { useLanguage } from '../contexts/LanguageContext';

interface FeaturedProjectCardProps {
  project: Project;
  outdated?: boolean;
}

export default function FeaturedProjectCard({ project, outdated = false }: FeaturedProjectCardProps) {
  const { t } = useLanguage();
  const href = `/projects/${project.id}`;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-pill/85 shadow-[0_18px_50px_rgba(0,0,0,0.28)] backdrop-blur-md transition-[border-color] duration-300 hover:border-foreground/20 ${
        outdated ? 'opacity-55 grayscale' : ''
      }`}
    >
      <Link
        href={href}
        className="absolute inset-0 z-10"
        aria-label={`${t('project.read_more')}: ${project.title}`}
      />

      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0c0c0e]">
        <ProjectImage
          project={project}
          src={project.screenshot || project.image}
          alt={project.title}
          variant="card"
          imageClassName={`object-contain object-center p-2 transition-transform duration-700 md:p-3 ${
            outdated ? '' : 'group-hover:scale-[1.02]'
          }`}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

        <div className="pointer-events-none absolute left-4 top-4 z-20 flex flex-wrap gap-2 md:left-5 md:top-5">
          {outdated ? (
            <span className="rounded-full border border-white/20 bg-black/50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white/80 backdrop-blur-sm">
              {t('projects.outdated.badge')}
            </span>
          ) : (
            <>
              <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                {t(`${project.translationKey}.label`)}
              </span>
              <span className="rounded-full bg-black/35 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-sm">
                {project.type === 'client' ? t('nav.clients') : t('nav.personal')}
              </span>
              {project.status === 'wip' ? (
                <span className="rounded-full border border-brand-blue/40 bg-brand-blue/25 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  {t('projects.status.wip')}
                </span>
              ) : null}
              {project.status === 'updated-today' ? (
                <span className="rounded-full border border-emerald-400/35 bg-emerald-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  {t('projects.status.updated_today')}
                </span>
              ) : null}
            </>
          )}
        </div>

        {!outdated && project.website ? (
          <a
            href={project.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="absolute right-4 top-4 z-20 inline-flex size-10 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-sm transition hover:bg-white/20 md:right-5 md:top-5"
            aria-label={t('project.visit')}
          >
            <ExternalLink className="size-4" />
          </a>
        ) : null}
      </div>

      <div className="relative flex flex-1 flex-col gap-4 p-5 md:p-6">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {t(`${project.translationKey}.date`)}
            <span className="mx-2 text-border">·</span>
            {project.client}
          </p>
          <h3
            className={`mt-2 text-balance text-2xl font-semibold tracking-tight md:text-[1.75rem] md:leading-tight ${
              outdated ? 'text-foreground/70' : 'text-foreground'
            }`}
          >
            {project.title}
          </h3>
          <p
            className={`mt-2 line-clamp-2 text-sm leading-relaxed md:text-base ${
              outdated ? 'text-foreground/50' : 'text-foreground/70'
            }`}
          >
            {t(`${project.translationKey}.description`)}
          </p>
        </div>

        <div className="mt-auto flex flex-wrap gap-2">
          {project.technologies.slice(0, 4).map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border bg-background/50 px-3 py-1 text-xs font-medium text-foreground/75"
            >
              {tech}
            </span>
          ))}
        </div>

        <div className="relative z-20 flex flex-wrap items-center gap-4 pt-1">
          <PillButton href={href}>
            {t('project.read_more')}
            <ArrowUpRight className="size-4" />
          </PillButton>
          {!outdated && project.website ? (
            <a
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
              className="link-hover-blue inline-flex items-center gap-2 text-sm font-medium text-foreground/70"
            >
              {t('project.visit')}
              <ArrowUpRight className="size-4" />
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}
