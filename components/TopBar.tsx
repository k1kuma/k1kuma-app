'use client'

import { Link, usePathname } from '@/i18n/navigation'
import Image from 'next/image'
import { useTranslations } from 'next-intl'
import LanguageSwitcher from './LanguageSwitcher'
import { FaGithub, FaLinkedin } from 'react-icons/fa'

interface NavItem {
  name: string
  path: string
}

export default function TopBar() {
  const pathname = usePathname()
  const t = useTranslations('navigation')

  const navItems: NavItem[] = [
    { name: t('home'), path: '/' },
    { name: t('about'), path: '/about' },
    { name: t('portfolio'), path: '/portfolio' },
  ]

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-terminal-bg/90 border-b border-terminal-green/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between min-h-16 py-2 gap-2">
          {/* Logo/Name */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="relative w-8 h-8 flex-shrink-0">
              <Image 
                src="/logo.png" 
                alt={t('logo')}
                fill
                sizes="32px"
                className="object-contain mix-blend-screen"
                priority
                unoptimized
              />
            </div>
            <span className="text-terminal-text font-bold hover:text-terminal-accent transition-colors">
              k1kuma
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="order-last w-full sm:order-none sm:w-auto flex flex-wrap items-center gap-1 md:gap-2">
            {navItems.map((item) => {
              const isActive = pathname === item.path
              return (
                <Link
                  key={item.path}
                  href={item.path}
                  className={`px-3 py-2 rounded-md text-sm transition-colors ${
                    isActive
                      ? 'text-terminal-green bg-terminal-green/10'
                      : 'text-terminal-text/70 hover:text-terminal-green hover:bg-terminal-green/5'
                  }`}
                >
                  {item.name}
                </Link>
              )
            })}
          </div>
          <LanguageSwitcher />

          {/* Social Links */}
          <div className="hidden md:flex items-center space-x-4">
            <a
              href="https://github.com/k1kuma"
              target="_blank"
              rel="noopener noreferrer"
              className="text-terminal-text/70 hover:text-terminal-green hover:scale-110 transition-all duration-200"
              aria-label="GitHub"
            >
              <FaGithub className="w-6 h-6" />
            </a>
            <a
              href="https://www.linkedin.com/in/mattkikuchi/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-terminal-text/70 hover:text-terminal-cyan hover:scale-110 transition-all duration-200"
              aria-label="LinkedIn"
            >
              <FaLinkedin className="w-6 h-6" />
            </a>
          </div>
        </div>
      </div>
    </nav>
  )
}
