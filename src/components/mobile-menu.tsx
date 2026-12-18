import {
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/brand-link'

const subscribe = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false

export function MobileMenu({
  children,
  fallback,
  label = 'Main navigation',
  locale = 'en',
}: {
  children: ReactNode
  fallback?: ReactNode
  label?: string
  locale?: 'en' | 'lv'
}) {
  const enhanced = useSyncExternalStore(
    subscribe,
    clientSnapshot,
    serverSnapshot,
  )
  const [open, setOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    if (!open) return
    dialog.current?.showModal()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    const desktop = matchMedia('(min-width: 851px)')
    const resize = () => {
      if (desktop.matches) setOpen(false)
    }
    desktop.addEventListener('change', resize)
    return () => desktop.removeEventListener('change', resize)
  }, [])

  if (!enhanced)
    return fallback ? (
      <details className="mobile-navigation-fallback">
        <summary>{locale === 'lv' ? 'Izvēlne' : 'Menu'}</summary>
        <nav aria-label={label}>{fallback}</nav>
      </details>
    ) : null
  return (
    <>
      <button
        ref={toggle}
        type="button"
        className="mobile-menu-toggle"
        aria-label={locale === 'lv' ? 'Atvērt izvēlni' : 'Open menu'}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        onClick={() => setOpen(true)}
      >
        <Menu aria-hidden="true" size={26} />
      </button>
      {createPortal(
        <dialog
          ref={dialog}
          id="mobile-navigation"
          className="mobile-menu-dialog"
          aria-label={locale === 'lv' ? 'Mobilā izvēlne' : 'Mobile navigation'}
          onKeyDown={(event) => {
            if (event.key !== 'Tab') return
            const controls = event.currentTarget.querySelectorAll<HTMLElement>(
              'a[href], button:not([disabled])',
            )
            const first = controls[0]
            const last = controls[controls.length - 1]
            if (event.shiftKey && document.activeElement === first) {
              event.preventDefault()
              last?.focus()
            } else if (!event.shiftKey && document.activeElement === last) {
              event.preventDefault()
              first?.focus()
            }
          }}
          onCancel={(event) => {
            event.preventDefault()
            setOpen(false)
          }}
          onClick={(event) => {
            if (
              event.target instanceof Element &&
              !event.target.closest('.mobile-menu-panel')
            )
              setOpen(false)
          }}
        >
          <AnimatePresence
            onExitComplete={() => {
              dialog.current?.close()
              toggle.current?.focus({ preventScroll: true })
            }}
          >
            {open && (
              <motion.div
                key="menu"
                className="mobile-menu-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reducedMotion ? 0 : 0.2 }}
              >
                <motion.div
                  className="mobile-menu-panel"
                  initial={{ y: reducedMotion ? 0 : -24 }}
                  animate={{ y: 0 }}
                  exit={{ y: reducedMotion ? 0 : -24 }}
                  transition={{
                    duration: reducedMotion ? 0 : 0.2,
                    ease: 'easeOut',
                  }}
                >
                  <div className="mobile-menu-heading">
                    <BrandLogo />
                    <button
                      type="button"
                      className="mobile-menu-close"
                      aria-label={
                        locale === 'lv' ? 'Aizvērt izvēlni' : 'Close menu'
                      }
                      onClick={() => setOpen(false)}
                    >
                      <X aria-hidden="true" size={26} />
                    </button>
                  </div>
                  <nav
                    aria-label={label}
                    onClick={(event) => {
                      if (
                        event.target instanceof Element &&
                        event.target.closest(
                          'a, button:not(:disabled, [type="submit"])',
                        )
                      )
                        setOpen(false)
                    }}
                  >
                    {children}
                  </nav>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </dialog>,
        document.body,
      )}
    </>
  )
}
