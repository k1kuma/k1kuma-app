'use client'

import { useLocale, useTranslations } from 'next-intl'
import { useTransition } from 'react'
import { usePathname, useRouter } from '@/i18n/navigation'
import { isLocale, locales, localeNames } from '@/i18n/locales'

export default function LanguageSwitcher() {
  const locale = useLocale()
  const t = useTranslations('navigation')
  const pathname = usePathname()
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  return (
    <label className="text-xs min-w-0">
      <span className="sr-only">{t('language')}</span>
      <select
        value={locale}
        disabled={pending}
        onChange={event => {
          const nextLocale = event.target.value
          if (!isLocale(nextLocale)) return
          startTransition(() => {
            router.replace(`${pathname}${window.location.search}${window.location.hash}`, { locale: nextLocale })
          })
        }}
        className="w-full max-w-40 rounded border border-terminal-green/30 bg-terminal-bg px-2 py-2 text-terminal-text disabled:opacity-50"
      >
        {locales.map(language => (
          <option key={language} value={language} lang={language}>{localeNames[language]}</option>
        ))}
      </select>
    </label>
  )
}
