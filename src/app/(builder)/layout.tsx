import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import type { ReactNode } from 'react'

import { ToastProvider } from '@/components/ui/toast'
import { siteConfig } from '@/config/site'

// Same tokens as the public site, so the canvas renders sections exactly as visitors see them.
import '../(frontend)/globals.css'

const inter = Inter({ subsets: ['latin'], display: 'swap', variable: '--font-inter' })

export const metadata: Metadata = {
  title: { default: 'Page builder', template: `%s · Page builder · ${siteConfig.name}` },
  robots: { index: false, follow: false },
}

/** Full-screen visual editor. Always light, independent of the OS colour scheme. */
export default function BuilderLayout({ children }: { children: ReactNode }) {
  return (
    <html lang={siteConfig.locale} className={inter.variable} data-theme="light" style={{ colorScheme: 'light' }}>
      <body className="overflow-hidden">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  )
}
