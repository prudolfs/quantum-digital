import { ThemeToggle } from '@/components/theme-toggle'
import { MobileMenu } from '@/components/mobile-menu'
import { Link } from '@tanstack/react-router'
import { MessageSquare } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'

function NavigationLinks({ fallback = false }: { fallback?: boolean }) {
  return (
    <>
      <Link
        to="/"
        activeOptions={{ exact: true }}
        activeProps={{ 'aria-current': 'page' }}
      >
        Home
      </Link>
      <Link to="/about" activeProps={{ 'aria-current': 'page' }}>
        About
      </Link>
      <Link to="/" hash="work">
        Work
      </Link>
      <Link to="/" hash="services">
        Services
      </Link>
      {!fallback && <ThemeToggle />}
      <Link className="nav-conversation" to="/chat">
        Let’s talk <ActionIcon icon={MessageSquare} />
      </Link>
    </>
  )
}

export function HeaderNavigation() {
  return (
    <>
      <nav className="desktop-navigation" aria-label="Main navigation">
        <NavigationLinks />
      </nav>
      <MobileMenu fallback={<NavigationLinks fallback />}>
        <NavigationLinks />
      </MobileMenu>
    </>
  )
}
