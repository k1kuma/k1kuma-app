import ChatInterface from '@/components/ChatInterface'
import { pageMetadata } from '@/i18n/metadata'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/locales'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'
import { FaGithub } from 'react-icons/fa'
import { isWrappedFeatureActive, restrictedContributions, wrappedStats, wrappedTechnologies } from '@/content/featured'

export const generateMetadata = pageMetadata('/')
export const revalidate = 3600

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const stats = ['experience', 'growth', 'migration', 'testing'] as const
  const strengths = ['product', 'systems', 'leadership'] as const
  const showWrapped = isWrappedFeatureActive()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:py-16">
      <section className="mx-auto max-w-4xl pb-20">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="mb-4 text-sm font-medium text-terminal-cyan">✳ &nbsp; k1kuma</p>
          <h1 className="text-3xl font-semibold tracking-tight text-terminal-text sm:text-5xl">{t('chat.title')}</h1>
          <p className="mt-4 text-base leading-relaxed text-terminal-text/65">{t('chat.description')}</p>
        </div>
        <ChatInterface />
      </section>
      <section className="grid items-center gap-12 border-t border-terminal-green/15 pt-20 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-terminal-cyan/30 bg-terminal-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-terminal-cyan">
            {t('eyebrow')}
          </p>
          <h2 className="max-w-3xl text-4xl font-bold leading-tight text-terminal-green sm:text-5xl lg:text-6xl">
            {t('title')}
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-terminal-text/80 sm:text-lg">
            {t('intro')}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/portfolio"
              className="rounded border border-terminal-green/60 bg-terminal-green/10 px-5 py-3 text-sm font-semibold text-terminal-green transition-colors hover:bg-terminal-green/20"
            >
              {t('primaryCta')} <span aria-hidden="true">→</span>
            </Link>
            <Link
              href="/about"
              className="rounded border border-terminal-text/30 px-5 py-3 text-sm font-semibold text-terminal-text transition-colors hover:border-terminal-cyan/60 hover:text-terminal-cyan"
            >
              {t('secondaryCta')}
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map(stat => (
            <div key={stat} className="rounded-lg border border-terminal-green/30 bg-terminal-bg/50 p-5">
              <p className="text-2xl font-bold text-terminal-yellow sm:text-3xl">{t(`stats.${stat}.value`)}</p>
              <p className="mt-2 text-sm leading-relaxed text-terminal-text/65">{t(`stats.${stat}.label`)}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20">
        <div className="mb-7">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-terminal-cyan">// {t('strengths.kicker')}</p>
          <h2 className="mt-2 text-2xl font-bold text-terminal-text sm:text-3xl">{t('strengths.title')}</h2>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {strengths.map(strength => (
            <article key={strength} className="rounded-lg border border-terminal-green/25 bg-terminal-bg/40 p-6">
              <h3 className="text-lg font-bold text-terminal-green">{t(`strengths.${strength}.title`)}</h3>
              <p className="mt-3 text-sm leading-relaxed text-terminal-text/75">{t(`strengths.${strength}.description`)}</p>
            </article>
          ))}
        </div>
      </section>

      {showWrapped ? (
        <section className="mt-20 overflow-hidden rounded-xl border border-terminal-cyan/35 bg-gradient-to-br from-terminal-cyan/10 via-terminal-bg/70 to-terminal-green/10 p-6 sm:p-9">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-terminal-cyan">// {t('featured.wrapped.kicker')}</p>
              <h2 className="mt-2 text-3xl font-bold text-terminal-green sm:text-4xl">{t('featured.wrapped.title')}</h2>
              <p className="mt-4 leading-relaxed text-terminal-text/80">{t('featured.wrapped.description')}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {wrappedTechnologies.map(technology => (
                  <span key={technology} className="rounded-full border border-terminal-cyan/30 bg-terminal-bg/40 px-3 py-1 text-xs text-terminal-cyan">{technology}</span>
                ))}
              </div>
              <a
                href="https://github.com/k1kuma"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-terminal-green transition-colors hover:text-terminal-cyan"
              >
                <FaGithub className="h-4 w-4" /> {t('featured.wrapped.cta')} <span aria-hidden="true">→</span>
              </a>
            </div>
            <div className="grid w-full grid-cols-3 gap-3 lg:max-w-md">
              {wrappedStats.map(stat => (
                <div key={stat.id} className="rounded-lg border border-terminal-green/25 bg-terminal-bg/70 p-4 text-center">
                  <p className="text-2xl font-bold text-terminal-yellow sm:text-3xl">{stat.value}</p>
                  <p className="mt-2 text-xs leading-relaxed text-terminal-text/65">{t(`featured.wrapped.stats.${stat.id}`)}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-6 rounded-lg border border-terminal-cyan/25 bg-terminal-bg/60 px-5 py-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-terminal-cyan">{t('featured.wrapped.privateLabel')}</p>
            <p className="mt-2 text-2xl font-bold text-terminal-yellow">{restrictedContributions} <span className="text-sm font-normal text-terminal-text/75">{t('featured.wrapped.privateContributions')}</span></p>
          </div>
          <p className="mt-7 text-xs text-terminal-text/45">{t('featured.wrapped.note')}</p>
        </section>
      ) : (
        <section className="mt-20 rounded-xl border border-terminal-green/30 bg-terminal-bg/50 p-7 sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-terminal-cyan">// {t('featured.work.kicker')}</p>
          <h2 className="mt-2 text-3xl font-bold text-terminal-green">{t('featured.work.title')}</h2>
          <p className="mt-4 max-w-2xl leading-relaxed text-terminal-text/75">{t('featured.work.description')}</p>
          <Link href="/portfolio" className="mt-6 inline-flex rounded border border-terminal-green/60 bg-terminal-green/10 px-5 py-3 text-sm font-semibold text-terminal-green transition-colors hover:bg-terminal-green/20">
            {t('featured.work.cta')} <span aria-hidden="true">→</span>
          </Link>
        </section>
      )}

    </div>
  )
}
