import ChatInterface from '@/components/ChatInterface'
import { pageMetadata } from '@/i18n/metadata'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/locales'
import { notFound } from 'next/navigation'

export const generateMetadata = pageMetadata('/')

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  return (
    <div className="flex flex-col items-center justify-center px-4 py-8 pb-16">
      <div className="w-full max-w-4xl">
        <ChatInterface />
      </div>
    </div>
  )
}
