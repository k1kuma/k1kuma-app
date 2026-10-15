import { FaGithub, FaLinkedin } from 'react-icons/fa'
import { getFormatter, getTranslations, setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/locales'
import { pageMetadata } from '@/i18n/metadata'
import profile from '@/content/profile.json'
import { ReactNode } from 'react'

export const generateMetadata = pageMetadata('/about')

const experienceDetails = [
  { id: 'trackinsight', company: 'TrackInsight', role: 'seniorFullStackRemote', tech: 'React • TypeScript • Node.JS • AWS • Terraform' },
  { id: 'definity', company: 'Definity Financial', role: 'seniorFullStack', tech: 'AngularJS • NextJS • Ruby on Rails • VWO' },
  { id: 'tripstack', company: 'TripStack', role: 'seniorBackend', tech: 'C# • JavaScript' },
  { id: 'diebold', company: 'Diebold Nixdorf', role: 'engineer', tech: 'AngularJS • Node • C++ • C#' },
  { id: 'phoenix', company: 'Phoenix Interactive', role: 'engineer', tech: 'C++ • HTML' },
] as const

export default async function About({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('about')
  const format = await getFormatter()
  const rich = {
    highlight: (chunks: ReactNode) => <span className="text-terminal-yellow">{chunks}</span>,
    accent: (chunks: ReactNode) => <span className="text-terminal-green">{chunks}</span>,
    emphasis: (chunks: ReactNode) => <span className="text-terminal-cyan">{chunks}</span>,
  }
  const skills = [
    { title: 'frontend', items: ['React / TypeScript', 'Next.js', 'AngularJS', 'SCSS / Tailwind'] },
    { title: 'backend', items: ['Node.js', 'Ruby on Rails', 'C# / C++', 'Python'] },
    { title: 'cloud', items: ['AWS (Lambda, DynamoDB)', 'Terraform / IaC', t('skillItems.ai'), t('skillItems.agile')] },
    { title: 'domains', items: [t('skillItems.fintech'), t('skillItems.banking'), t('skillItems.insurance'), t('skillItems.scraping')] },
    { title: 'leadership', items: [t('skillItems.leadership'), t('skillItems.mentoring'), t('skillItems.review'), t('skillItems.planning')] },
    { title: 'achievements', items: [t('skillItems.migration'), t('skillItems.growth'), t('skillItems.coverage'), t('skillItems.deployments')] },
  ] as const
  const date = (value: string) => format.dateTime(new Date(`${value}-01T00:00:00Z`), { month: 'short', year: 'numeric', timeZone: 'UTC' })

  return (
    <div className="max-w-4xl mx-auto px-4 py-16">
      <div className="mb-12">
        <h1 className="text-3xl md:text-4xl font-bold text-terminal-green mb-2">{t('title')}</h1>
        <div className="h-0.5 w-24 bg-terminal-green/50" />
      </div>
      <section className="mb-16 space-y-6">
        <div className="border border-terminal-green/30 rounded-lg p-6 bg-terminal-bg/50">
          <h2 className="text-terminal-cyan text-xl font-bold mb-4">// {t('journey')}</h2>
          <div className="space-y-4 text-terminal-text/90 leading-relaxed">
            {(['gaming', 'baseball', 'education', 'current'] as const).map(key => <p key={key}>{t.rich(`story.${key}`, rich)}</p>)}
          </div>
        </div>
      </section>
      <section className="mb-16">
        <h2 className="text-terminal-cyan text-xl font-bold mb-6">// {t('experience')}</h2>
        <div className="space-y-4">
          {experienceDetails.map((details, index) => {
            const experience = profile.experience.find(item => item.company === details.company)
            if (!experience) throw new Error(`Missing profile experience for ${details.company}`)
            return (
              <div key={details.id} className={`border-l-2 border-terminal-green/30 pl-6 ${index < 4 ? 'pb-8' : ''}`}>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="text-terminal-green">▸</span>
                  <h3 className="text-terminal-text font-bold">{experience.company}</h3>
                  <span className="text-terminal-text/50 text-sm">— {date(experience.start)} - {experience.end ? date(experience.end) : t('present')}</span>
                </div>
                <p className="text-terminal-text/70 text-sm mb-1">{t(`roles.${details.role}`)}</p>
                <p className="text-terminal-text/60 text-sm mb-2">{t(`highlights.${details.id}`)}</p>
                <p className="text-terminal-text/50 text-xs">{details.tech}</p>
              </div>
            )
          })}
        </div>
      </section>
      <section className="mb-16">
        <h2 className="text-terminal-cyan text-xl font-bold mb-6">// {t('skills')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {skills.map(group => (
            <div key={group.title} className="border border-terminal-green/30 rounded-lg p-4 bg-terminal-bg/30">
              <h3 className="text-terminal-green text-sm font-bold mb-3">{t(`skillGroups.${group.title}`)}</h3>
              <ul className="space-y-1 text-sm text-terminal-text/80">
                {group.items.map(item => <li key={item}>• {item}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <section className="mb-16">
        <h2 className="text-terminal-cyan text-xl font-bold mb-6">// {t('interests')}</h2>
        <div className="border border-terminal-green/30 rounded-lg p-6 bg-terminal-bg/50">
          <p className="text-terminal-text/80 text-sm leading-relaxed">{t.rich('interestsText', rich)}</p>
        </div>
      </section>
      <section className="border border-terminal-green/30 rounded-lg p-8 bg-terminal-green/5 text-center">
        <h2 className="text-terminal-green text-xl font-bold mb-4">{t('collaborate')}</h2>
        <p className="text-terminal-text/80 mb-6">{t('contactText')}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <a href={`mailto:${profile.contact.email}`} className="px-6 py-2 border border-terminal-yellow/50 text-terminal-yellow rounded hover:bg-terminal-yellow/10 transition-colors">{t('email')}</a>
          <a href={profile.contact.github} target="_blank" rel="noopener noreferrer" className="px-6 py-2 border border-terminal-green/50 text-terminal-green rounded hover:bg-terminal-green/10 transition-colors inline-flex items-center gap-2"><FaGithub className="w-4 h-4" />GitHub</a>
          <a href={profile.contact.linkedin} target="_blank" rel="noopener noreferrer" className="px-6 py-2 border border-terminal-cyan/50 text-terminal-cyan rounded hover:bg-terminal-cyan/10 transition-colors inline-flex items-center gap-2"><FaLinkedin className="w-4 h-4" />LinkedIn</a>
        </div>
      </section>
    </div>
  )
}
