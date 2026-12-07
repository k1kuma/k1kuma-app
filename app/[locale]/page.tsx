import ChatInterface from '@/components/ChatInterface'
import { pageMetadata } from '@/i18n/metadata'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/locales'
import { notFound } from 'next/navigation'
import { Link } from '@/i18n/navigation'
import { getTranslations } from 'next-intl/server'

export const generateMetadata = pageMetadata('/')

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const t = await getTranslations('home')
  const stats = ['experience', 'growth', 'migration', 'testing'] as const
  const strengths = ['product', 'systems', 'leadership'] as const

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:py-20">
      <section className="grid items-center gap-12 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="mb-5 inline-flex rounded-full border border-terminal-cyan/30 bg-terminal-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-terminal-cyan">
            {t('eyebrow')}
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-tight text-terminal-green sm:text-5xl lg:text-6xl">
            {t('title')}
          </h1>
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

      <section className="mt-20">
        <div className="mb-7 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-terminal-cyan">// {t('chat.kicker')}</p>
          <h2 className="mt-2 text-2xl font-bold text-terminal-text sm:text-3xl">{t('chat.title')}</h2>
          <p className="mt-3 text-sm leading-relaxed text-terminal-text/70">{t('chat.description')}</p>
        </div>
        <div className="w-full">
        <ChatInterface />
        </div>
      </section>
    </div>
  )
}
