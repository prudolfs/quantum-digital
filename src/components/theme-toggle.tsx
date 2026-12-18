import { useLatvian } from '@/lib/use-latvian'
import { Moon, Sun } from 'lucide-react'
import { useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/button'

const storageKey = 'qd-theme'

// Run before the body is painted, even when hydration is delayed.
export const themeScript = `try {
  if (localStorage.getItem('${storageKey}') === 'light') {
    document.documentElement.dataset.theme = 'light'
    document.querySelector('meta[name="theme-color"]').content = '#ffffff'
  }
} catch {}`

function subscribe(update: () => void) {
  const observer = new MutationObserver(update)
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme'],
  })
  return () => observer.disconnect()
}

export function useLightTheme() {
  return useSyncExternalStore(
    subscribe,
    () => document.documentElement.dataset.theme === 'light',
    () => false,
  )
}

export function ThemeToggle() {
  const lv = useLatvian()
  const light = useLightTheme()
  const next = light ? 'dark' : 'light'
  const Icon = light ? Moon : Sun
  const label = lv
    ? light
      ? 'Ieslēgt tumšo režīmu'
      : 'Ieslēgt gaišo režīmu'
    : `Switch to ${next} mode`

  function toggle() {
    document.documentElement.dataset.theme = next
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', light ? '#030812' : '#ffffff')
    try {
      localStorage.setItem(storageKey, next)
    } catch {
      // The current page still works when browser storage is disabled.
    }
  }

  return (
    <Button
      type="button"
      className="theme-toggle"
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={toggle}
    >
      <span>
        {lv
          ? light
            ? 'Tumšais režīms'
            : 'Gaišais režīms'
          : light
            ? 'Dark mode'
            : 'Light mode'}
      </span>
      <Icon aria-hidden="true" />
    </Button>
  )
}
