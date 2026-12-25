import { useLatvian } from '@/lib/use-latvian'
import { workshopBookingPaths, workshopPaths } from '../../shared/workshop'
import { BrandLink } from '@/components/brand-link'
import { AnalyticsPreferencesButton } from '@/components/site-analytics'
import { HeaderNavigation } from '@/components/header-navigation'
import { Link, useLocation } from '@tanstack/react-router'
import { syncBrowserTheme } from '@/components/theme-toggle'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from 'motion/react'
import { profileLinks } from '@/content/site'

export function SiteLayout({ children }: { children: ReactNode }) {
  const lv = useLatvian()
  const [copyrightYear] = useState(() => new Date().getFullYear())
  const isAdmin = useLocation({
    select: (location) =>
      location.pathname === '/admin' ||
      location.pathname === '/chat' ||
      location.pathname === '/lv/chat',
  })
  const isHome = useLocation({
    select: (location) => location.pathname === '/',
  })
  const isWork = useLocation({
    select: (location) =>
      location.pathname.startsWith('/work/') ||
      location.pathname.startsWith('/services/') ||
      location.pathname === '/about' ||
      location.pathname === workshopPaths.lv ||
      location.pathname === workshopBookingPaths.lv,
  })
  const footer = useRef<HTMLElement>(null)
  useEffect(() => {
    // Changing the server-rendered meta tag before hydration makes React insert a duplicate.
    syncBrowserTheme()
    if (isAdmin || !footer.current) return
    const update = (visible: boolean) => {
      document.documentElement.toggleAttribute('data-footer-visible', visible)
      syncBrowserTheme()
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry) update(entry.isIntersecting)
    })
    observer.observe(footer.current)
    return () => {
      observer.disconnect()
      update(false)
    }
  }, [isAdmin])
  if (isAdmin) return children
  return (
    <div className={`site-frame${isHome ? ' site-frame--home' : ''}`}>
      <a className="skip-link" href="#main-content">
        {lv ? 'Pāriet uz saturu' : 'Skip to content'}
      </a>
      <SiteHeader />
      <main
        id="main-content"
        tabIndex={-1}
        className={
          isHome
            ? 'page-content page-content--home'
            : isWork
              ? 'page-content page-content--work'
              : 'section-shell page-content'
        }
      >
        {children}
      </main>
      <footer ref={footer} className="site-footer">
        <div className="footer-content section-shell">
          <p>© {copyrightYear} Quantum Digital.</p>
          <p className="footer-description">
            {lv
              ? 'Produktu izstrāde un MI lietojums'
              : 'Product Engineering & Applied AI'}
          </p>
          <div className="footer-links">
            <div className="footer-profiles">
              {profileLinks.map(({ label, url }) => (
                <a key={url} href={url}>
                  <span
                    aria-hidden="true"
                    style={{ maskImage: `url(/${label.toLowerCase()}.svg)` }}
                  />
                  {label}
                </a>
              ))}
            </div>
            <div className="footer-policies">
              <Link to="/privacy">
                {lv ? 'Privātums (angliski)' : 'Privacy'}
              </Link>
              <AnalyticsPreferencesButton />
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

function SiteHeader() {
  const { scrollY } = useScroll()
  const reducedMotion = useReducedMotion()
  const [scrolled, setScrolled] = useState(false)
  const [hovered, setHovered] = useState(false)
  useMotionValueEvent(scrollY, 'change', (position) =>
    setScrolled(position > 0),
  )
  useEffect(() => {
    const frame = requestAnimationFrame(() => setScrolled(window.scrollY > 0))
    return () => cancelAnimationFrame(frame)
  }, [])
  const showHeaderBackground = scrolled || hovered
  return (
    <header className="site-header section-shell">
      <motion.div
        className="navigation-surface"
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
      >
        <motion.div
          className="navigation-background"
          aria-hidden="true"
          initial={false}
          animate={{ opacity: showHeaderBackground ? 1 : 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.25, ease: 'easeOut' }}
        />
        <BrandLink />
        <HeaderNavigation />
      </motion.div>
    </header>
  )
}
