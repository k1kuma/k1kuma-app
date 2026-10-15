import { getRequestConfig } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { isLocale } from './locales'

const catalogs = {
  en: () => import('../messages/en.json'),
  'fr-FR': () => import('../messages/fr-FR.json'),
  'es-ES': () => import('../messages/es-ES.json'),
  'pt-BR': () => import('../messages/pt-BR.json'),
  ja: () => import('../messages/ja.json'),
  'zh-Hans': () => import('../messages/zh-Hans.json'),
  'zh-Hant': () => import('../messages/zh-Hant.json'),
}

export default getRequestConfig(async ({ requestLocale }) => {
  const locale = await requestLocale
  if (!isLocale(locale)) notFound()
  return { locale, messages: (await catalogs[locale]()).default }
})
