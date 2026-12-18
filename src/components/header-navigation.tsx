import { ThemeToggle } from '@/components/theme-toggle'
import { MobileMenu } from '@/components/mobile-menu'
import { WorkshopChatLink } from '@/components/workshop-page'
import { workshopLocale, workshopPaths } from '../../shared/workshop'
import { Link, useLocation } from '@tanstack/react-router'
import { MessageSquare } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'

function NavigationLinks({ fallback = false }: { fallback?: boolean }) {
  const path = useLocation({ select: ({ pathname }) => pathname })
  const locale = workshopLocale(path)
  const lv = locale === 'lv'
  if ((Object.values(workshopPaths) as string[]).includes(path)) {
    return (
      <>
        <div
          className="workshop-languages"
          aria-label={locale === 'lv' ? 'Valoda' : 'Language'}
        >
          <Link
            to={workshopPaths.en}
            lang="en"
            aria-current={locale === 'en' ? 'page' : undefined}
          >
            EN
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={workshopPaths.lv}
            lang="lv"
            aria-current={locale === 'lv' ? 'page' : undefined}
          >
            LV
          </Link>
        </div>
        {!fallback && <ThemeToggle />}
        <WorkshopChatLink className="nav-conversation" locale={locale} />
      </>
    )
  }
  return (
    <>
      <Link
        to="/"
        activeOptions={{ exact: true }}
        activeProps={{ 'aria-current': 'page' }}
      >
        {lv ? 'Sākums' : 'Home'}
      </Link>
      <Link to="/about" activeProps={{ 'aria-current': 'page' }}>
        {lv ? 'Par mani' : 'About'}
      </Link>
      <Link to="/" hash="work">
        {lv ? 'Darbi' : 'Work'}
      </Link>
      <Link to="/" hash="services">
        {lv ? 'Pakalpojumi' : 'Services'}
      </Link>
      {!fallback && <ThemeToggle />}
      {lv ? (
        <WorkshopChatLink className="nav-conversation" locale={locale} />
      ) : (
        <Link className="nav-conversation" to="/chat">
          Let’s talk <ActionIcon icon={MessageSquare} />
        </Link>
      )}
    </>
  )
}

export function HeaderNavigation() {
  const locale = useLocation({
    select: ({ pathname }) => workshopLocale(pathname),
  })
  const label = locale === 'lv' ? 'Galvenā izvēlne' : 'Main navigation'
  return (
    <>
      <nav className="desktop-navigation" aria-label={label}>
        <NavigationLinks />
      </nav>
      <MobileMenu
        label={label}
        locale={locale}
        fallback={<NavigationLinks fallback />}
      >
        <NavigationLinks />
      </MobileMenu>
    </>
  )
}
