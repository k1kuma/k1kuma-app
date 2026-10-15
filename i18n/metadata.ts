import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getTranslations } from 'next-intl/server'
import { isLocale, locales } from './locales'

export function pageMetadata(path: '/' | '/about' | '/portfolio') {
  return async ({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> => {
    const { locale } = await params
    if (!isLocale(locale)) notFound()
    const t = await getTranslations({ locale })
    const suffix = path === '/' ? '' : path
    return {
      title: path === '/' ? t('metadata.title') : `${t(path === '/about' ? 'about.title' : 'portfolio.title')} | Matt Kikuchi`,
      description: t('metadata.description'),
      alternates: {
        canonical: `/${locale}${suffix}`,
        languages: Object.fromEntries([
          ...locales.map(language => [language, `/${language}${suffix}`]),
          ['x-default', `/en${suffix}`],
        ]),
      },
    }
  }
}
