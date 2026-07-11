"use client"

import { useLocale } from 'next-intl'
import { usePathname, useRouter } from '@/i18n/navigation'
import { routing } from '@/i18n/routing'
import { Globe } from 'lucide-react'

const labels: Record<string, string> = {
  'zh-CN': '中文',
  'en': 'English',
}

export function LocaleSwitcher() {
  const locale = useLocale()
  const pathname = usePathname()
  const router = useRouter()

  const switchLocale = (nextLocale: string) => {
    router.replace(pathname, { locale: nextLocale })
  }

  return (
    <div className="flex items-center gap-1">
      <Globe className="w-4 h-4 text-gray-400" />
      {routing.locales.map((loc) => (
        <button
          key={loc}
          onClick={() => switchLocale(loc)}
          className={`text-sm px-2 py-0.5 rounded transition-colors ${
            locale === loc
              ? 'bg-blue-100 text-blue-700 font-medium'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          {labels[loc]}
        </button>
      ))}
    </div>
  )
}
