import { themeScript } from '@/components/theme-toggle'
import {
  HeadContent,
  useLocation,
  Outlet,
  Scripts,
  createRootRoute,
} from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { SiteAnalytics } from '@/components/site-analytics'
import { SiteLayout } from '@/components/site-layout'
import { PageReveals } from '@/components/page-reveals'
import appCss from '@/styles.css?url'
import interFont from '@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?url'

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
      { title: 'Quantum Digital | Product Engineering & Applied AI' },
      {
        name: 'description',
        content:
          'Product engineering and applied AI for founders and product teams.',
      },
    ],
    links: [
      {
        rel: 'preload',
        href: interFont,
        as: 'font',
        type: 'font/woff2',
        crossOrigin: 'anonymous',
      },
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.ico', sizes: 'any' },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  component: () => (
    <>
      <SiteAnalytics />
      <SiteLayout>
        <Outlet />
      </SiteLayout>
      <PageReveals />
    </>
  ),
})

function RootDocument({ children }: { children: ReactNode }) {
  const lang = useLocation({
    select: ({ pathname }) => (pathname.startsWith('/lv/') ? 'lv' : 'en'),
  })
  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <HeadContent />
        <meta name="theme-color" content="#030812" suppressHydrationWarning />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  )
}
