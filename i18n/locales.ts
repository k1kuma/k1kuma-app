export const locales = ['en', 'fr-FR', 'es-ES', 'pt-BR', 'ja', 'zh-Hans', 'zh-Hant'] as const
export type Locale = (typeof locales)[number]

export const localeNames: Record<Locale, string> = {
  en: 'English',
  'fr-FR': 'Français',
  'es-ES': 'Español',
  'pt-BR': 'Português (Brasil)',
  ja: '日本語',
  'zh-Hans': '简体中文',
  'zh-Hant': '繁體中文',
}

export const responseLanguages: Record<Locale, string> = {
  en: 'English',
  'fr-FR': 'European French (France)',
  'es-ES': 'European Spanish (Spain)',
  'pt-BR': 'Brazilian Portuguese',
  ja: 'Japanese',
  'zh-Hans': 'Chinese in Simplified characters',
  'zh-Hant': 'Chinese in Traditional characters using Hong Kong vocabulary and conventions',
}

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && locales.some(locale => locale === value)
}

export function normalizeBrowserLanguages(header: string): string {
  return header.split(',').map(entry => {
    const [tag, ...parameters] = entry.trim().split(';')
    const parts = tag.toLowerCase().split('-')
    if (parts[0] !== 'zh') return entry
    // Regional Chinese preferences need an explicit script before locale matching.
    const script = parts.includes('hans') ? 'zh-Hans'
      : parts.includes('hant') || parts.some(part => ['hk', 'tw', 'mo'].includes(part)) ? 'zh-Hant' : 'zh-Hans'
    return [script, ...parameters].join(';')
  }).join(',')
}
