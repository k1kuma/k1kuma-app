import { getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/locales'
import { Link } from '@/i18n/navigation'
import { pageMetadata } from '@/i18n/metadata'
import { projects } from '@/content/projects'

export const generateMetadata = pageMetadata('/portfolio')

const statusClasses = {
  live: 'bg-terminal-green/20 text-terminal-green',
  inProgress: 'bg-terminal-yellow/20 text-terminal-yellow',
  completed: 'bg-terminal-cyan/20 text-terminal-cyan',
}

export default async function Portfolio({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('portfolio')
  return (
    <div className="max-w-6xl mx-auto px-4 py-16">
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-terminal-green mb-2">{t('title')}</h1>
        <p className="text-terminal-text/60 mt-4">{t('intro')}</p>
        <div className="h-0.5 w-24 bg-terminal-green/50 mt-4" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
        {projects.map(project => (
          <div key={project.id} className="border border-terminal-green/30 rounded-lg p-6 bg-terminal-bg/50 hover:bg-terminal-bg/70 transition-all hover:border-terminal-green/50 group">
            <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
              <h3 className="text-terminal-green text-lg font-bold group-hover:text-terminal-cyan transition-colors">{t(`projects.${project.id}.title`)}</h3>
              <span className={`text-xs px-2 py-1 rounded whitespace-nowrap ${statusClasses[project.status]}`}>{t(`status.${project.status}`)}</span>
            </div>
            <p className="text-terminal-text/80 text-sm mb-4 leading-relaxed">{t(`projects.${project.id}.description`)}</p>
            {project.hasImpact && <div className="mb-4 text-xs text-terminal-yellow"><span className="font-bold">{t('impact')}</span> {t(`projects.${project.id}.impact`)}</div>}
            <div className="flex flex-wrap gap-2 mb-4">
              {project.tech.map(tech => <span key={tech} className="text-xs px-2 py-1 bg-terminal-cyan/10 text-terminal-cyan border border-terminal-cyan/30 rounded">{tech}</span>)}
            </div>
            {'link' in project && <a href={project.link} target="_blank" rel="noopener noreferrer" className="text-terminal-green text-sm hover:text-terminal-cyan transition-colors inline-flex items-center gap-1"><span>{t('viewLive')}</span><span>→</span></a>}
          </div>
        ))}
      </div>
      <div className="border border-terminal-green/30 rounded-lg p-8 bg-terminal-bg/30 text-center">
        <div className="text-terminal-cyan text-4xl mb-4">💬</div>
        <h2 className="text-terminal-cyan text-xl font-bold mb-2">{t('more')}</h2>
        <p className="text-terminal-text/60 text-sm mb-4">{t('moreText')}</p>
        <Link href="/" className="inline-block px-6 py-2 border border-terminal-green/50 text-terminal-green rounded hover:bg-terminal-green/10 transition-colors">{t('chat')}</Link>
      </div>
    </div>
  )
}
