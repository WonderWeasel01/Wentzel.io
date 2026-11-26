'use client';

import { motion } from 'framer-motion';
import {
  ExternalLink,
  Globe,
  Calendar,
  User,
  Code,
  CheckCircle,
  ArrowLeft,
  Layers,
  Package,
} from 'lucide-react';
import { projects } from '../../../data/projects';
import { useParams } from 'next/navigation';
import ProjectImage from '../../../components/ProjectImage';
import AdaptiveScreenshot from '../../../components/AdaptiveScreenshot';
import Link from 'next/link';
import { useLanguage } from '../../../contexts/LanguageContext';
import { PageShell } from '../../../components/SiteChrome';
import FeaturedProjectCard from '../../../components/FeaturedProjectCard';
import PillButton from '../../../components/PillButton';

export default function ProjectDetailPage() {
  const { t } = useLanguage();
  const params = useParams();
  const projectId = params?.id as string;
  const project = projects.find((p) => p.id === projectId);

  if (!project) {
    return (
      <PageShell>
        <div className="relative z-10 px-6 pb-24 pt-32 md:px-10 md:pt-40">
          <h1 className="text-4xl font-semibold tracking-tight">Projekt ikke fundet / Project not found</h1>
          <Link href="/projects" className="link-hover-blue mt-6 inline-flex items-center gap-2 text-foreground/80">
            <ArrowLeft className="size-4" />
            {t('project.back')}
          </Link>
        </div>
      </PageShell>
    );
  }

  const fullDescription = Array.from({ length: project.fullDescriptionCount }).map((_, i) =>
    t(`${project.translationKey}.fullDescription.${i}`)
  );

  const features = Array.from({ length: project.featuresCount }).map((_, i) =>
    t(`${project.translationKey}.features.${i}`)
  );

  const gallery = [project.screenshot, project.phoneMockup, project.phoneMockup2].filter(
    (src): src is string => Boolean(src)
  );

  // Deterministic "related" picks — Math.random() breaks hydration.
  const relatedProjects = projects.filter((p) => p.id !== project.id).slice(0, 2);

  return (
    <PageShell>
      <div className="relative z-10">
        {/* Hero */}
        <div className="relative h-[42vh] min-h-[280px] w-full overflow-hidden md:h-[48vh]">
          <div className="absolute inset-0">
            {project.image ? (
              <ProjectImage
                project={project}
                src={project.image}
                alt={project.title}
                variant="hero"
                imageClassName="object-cover object-center"
              />
            ) : null}
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
        </div>

        <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
          {/* App Store–style title strip */}
          <motion.header
            className="relative z-10 -mt-16 flex flex-col gap-6 pb-10 md:-mt-20 md:flex-row md:items-end md:justify-between md:pb-12"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="min-w-0">
              <Link
                href="/projects"
                className="link-hover-blue mb-5 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground"
              >
                <ArrowLeft className="size-4" />
                {t('project.back')}
              </Link>
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-sm">
                  {t(`${project.translationKey}.label`)}
                </span>
                <span className="rounded-full border border-white/10 bg-black/30 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-sm">
                  {project.type === 'client' ? t('nav.clients') : t('nav.personal')}
                </span>
              </div>
              <h1 className="text-balance text-4xl font-semibold tracking-tight text-white md:text-6xl">
                {project.title}
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-white/75 md:text-lg">
                {t(`${project.translationKey}.description`)}
              </p>
            </div>

            {project.website ? (
              <div className="shrink-0">
                <PillButton href={project.website}>
                  {t('project.visit')}
                  <ExternalLink className="size-4" />
                </PillButton>
              </div>
            ) : null}
          </motion.header>

          {/* Screenshot gallery — all frames in one App Store row */}
          {gallery.length > 0 ? (
            <motion.section
              className="pb-14 md:pb-20"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
            >
              <h2 className="mb-6 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                {t('project.screenshots')}
              </h2>
              <div className="-mx-6 overflow-x-auto px-6 pb-4 [scrollbar-width:thin] md:-mx-10 md:px-10">
                <div className="flex w-max items-end gap-5 md:gap-6">
                  {gallery.map((src, index) => (
                    <AdaptiveScreenshot
                      key={`${src}-${index}`}
                      src={src}
                      alt={`${project.title} screenshot ${index + 1}`}
                      title={project.title}
                      website={project.website}
                      imagePlaceholder={project.imagePlaceholder}
                      height={520}
                    />
                  ))}
                </div>
              </div>
            </motion.section>
          ) : null}

          {/* About + details */}
          <div className="grid grid-cols-1 gap-10 border-t border-border pt-12 lg:grid-cols-12 lg:gap-14 lg:pt-16">
            <motion.div
              className="lg:col-span-7"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
            >
              <h2 className="mb-5 text-2xl font-semibold tracking-tight md:text-3xl">{t('project.about')}</h2>
              <div className="space-y-4">
                {fullDescription.map((paragraph, index) => (
                  <p key={index} className="text-base leading-relaxed text-foreground/80 md:text-lg">
                    {paragraph}
                  </p>
                ))}
              </div>
            </motion.div>

            <motion.aside
              className="lg:col-span-5"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.05 }}
            >
              <div className="rounded-[1.75rem] border border-border bg-pill/50 p-6 md:p-7">
                <h3 className="mb-5 text-lg font-semibold tracking-tight">{t('project.details')}</h3>
                <div className="space-y-5">
                  <DetailRow icon={Calendar} label={t('project.date')} value={t(`${project.translationKey}.date`)} />
                  <DetailRow icon={User} label={t('project.client')} value={project.client} />
                  <DetailRow icon={Layers} label={t('project.platform')} value={project.platform} />
                  <DetailRow icon={Package} label={t('project.package')} value={project.package} />
                </div>

                <div className="mt-6 border-t border-border pt-5">
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    <Globe className="size-3.5" />
                    {t('project.links')}
                  </p>
                  <div className="flex flex-col gap-2">
                    {project.website ? (
                      <a
                        href={project.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-hover-blue inline-flex items-center gap-2 font-medium"
                      >
                        {t('project.visit')}
                        <ExternalLink className="size-3.5" />
                      </a>
                    ) : null}
                    {project.github ? (
                      <a
                        href={project.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="link-hover-blue inline-flex items-center gap-2 font-medium"
                      >
                        GitHub Repo
                        <Code className="size-3.5" />
                      </a>
                    ) : null}
                    {!project.website && !project.github ? (
                      <span className="italic text-muted-foreground">{t('project.coming_soon')}</span>
                    ) : null}
                  </div>
                </div>
              </div>
            </motion.aside>
          </div>

          {/* Features */}
          <motion.section
            className="mt-14 border-t border-border pt-12 md:mt-16 md:pt-16"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
          >
            <h2 className="mb-6 text-2xl font-semibold tracking-tight md:text-3xl">{t('project.features')}</h2>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 rounded-2xl border border-border/80 bg-pill/40 px-4 py-3.5"
                >
                  <CheckCircle className="mt-0.5 size-4 shrink-0 text-foreground/70" />
                  <span className="font-medium text-foreground/85">{feature}</span>
                </li>
              ))}
            </ul>
          </motion.section>

          {/* Tech */}
          <motion.section
            className="mt-14 border-t border-border pt-12 md:mt-16 md:pt-16"
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45 }}
          >
            <h2 className="mb-6 text-2xl font-semibold tracking-tight md:text-3xl">{t('project.technologies')}</h2>
            <div className="flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-border bg-pill/40 px-4 py-2 text-sm font-medium"
                >
                  {tech}
                </span>
              ))}
            </div>
          </motion.section>

          {relatedProjects.length > 0 ? (
            <section className="mt-20 border-t border-border pb-24 pt-14 md:mt-24 md:pb-32 md:pt-16">
              <h2 className="mb-8 text-3xl font-semibold tracking-tight md:mb-10 md:text-4xl">
                {t('project.other_projects')}
              </h2>
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                {relatedProjects.map((relatedProject) => (
                  <FeaturedProjectCard key={relatedProject.id} project={relatedProject} />
                ))}
              </div>
            </section>
          ) : (
            <div className="pb-24 md:pb-32" />
          )}
        </div>
      </div>
    </PageShell>
  );
}

function DetailRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Calendar;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3.5">
      <Icon className="mt-0.5 size-4 shrink-0 text-foreground/55" />
      <div>
        <p className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="font-medium leading-snug">{value}</p>
      </div>
    </div>
  );
}
