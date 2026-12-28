import { useEffect, useRef, useState, type Touch, type TouchEvent } from 'react'
import { Link, useHydrated } from '@tanstack/react-router'
import { ArrowRight, Pause, Play } from 'lucide-react'
import { ActionIcon } from '@/components/action-icon'
import { Button } from '@/components/ui/button'
import type { loadLearnLibrary } from './catalog'
import { SubjectScene } from './subject-scene'

type Library = Awaited<ReturnType<typeof loadLearnLibrary>>

export function SubjectCarousel({ subjects }: Library) {
  const hydrated = useHydrated()
  const [index, setIndex] = useState(0)
  const [stopped, setStopped] = useState(false)
  const [touching, setTouching] = useState(false)
  const [hover, setHover] = useState(false)
  const [focused, setFocused] = useState(false)
  const [visible, setVisible] = useState(false)
  const [reduced, setReduced] = useState(true)
  const root = useRef<HTMLElement>(null)
  const touch = useRef<Touch | null>(null)
  const count = subjects.length
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const preference = () => setReduced(media.matches)
    preference()
    media.addEventListener('change', preference)
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    if (root.current) observer.observe(root.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      observer.disconnect()
      media.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  const rotating =
    visible &&
    !touching &&
    !reduced &&
    !hover &&
    !focused &&
    !stopped &&
    count > 1
  useEffect(() => {
    if (!rotating) return
    const timer = window.setTimeout(() => setIndex((index + 1) % count), 8000)
    return () => window.clearTimeout(timer)
  }, [rotating, index, count])
  function select(next: number) {
    setStopped(true)
    setIndex((next + count) % count)
  }
  function swipe(event: TouchEvent) {
    setTouching(false)
    const start = touch.current
    touch.current = null
    if (!start) return
    const end = event.changedTouches[0]
    if (!end || end.identifier !== start.identifier) return
    const dx = end.clientX - start.clientX
    const dy = end.clientY - start.clientY
    if (Math.abs(dx) >= 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
      select(index + (dx < 0 ? 1 : -1))
  }
  if (!count) return null
  return (
    <section
      ref={root}
      className="learn-carousel"
      data-visible={visible}
      aria-label="Explore Learn subjects"
      aria-roledescription="carousel"
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') setHover(true)
      }}
      onPointerLeave={() => setHover(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setFocused(false)
      }}
      onTouchStart={(event) => {
        setTouching(true)
        touch.current =
          event.touches.length === 1 &&
          !(event.target as Element).closest('.learn-scene,button,a')
            ? event.touches[0]
            : null
      }}
      onTouchCancel={() => {
        setTouching(false)
        touch.current = null
      }}
      onTouchEnd={swipe}
    >
      <div className="learn-carousel-frame">
        {subjects.map((entry, i) => (
          <div
            key={entry.slug}
            className="learn-carousel-slide"
            data-active={index === i}
            inert={index !== i}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${count}`}
          >
            <div className="learn-carousel-copy">
              <h2>{entry.title}</h2>
              <p>{entry.summary}</p>
              <Link
                className="learn-explore"
                to="/learn/$subject"
                params={{ subject: entry.slug }}
              >
                Explore {entry.title} <ActionIcon icon={ArrowRight} />
              </Link>
            </div>
            <SubjectScene
              subject={entry.slug}
              onInteract={() => setStopped(true)}
            />
          </div>
        ))}
      </div>
      {count > 1 && (
        <div className="learn-carousel-controls">
          <Button
            className="learn-rotation"
            variant="text"
            size="icon"
            disabled={!hydrated}
            aria-label={stopped ? 'Resume rotation' : 'Pause rotation'}
            onClick={() => {
              if (stopped) setFocused(false)
              setStopped(!stopped)
            }}
          >
            {stopped ? (
              <Play aria-hidden="true" />
            ) : (
              <Pause aria-hidden="true" />
            )}
          </Button>
          {subjects.map((entry, i) => (
            <Button
              key={entry.slug}
              className="learn-dot"
              variant="text"
              size="icon"
              disabled={!hydrated}
              aria-current={index === i ? 'true' : undefined}
              aria-label={`Show ${entry.title}`}
              onClick={() => select(i)}
              onKeyDown={(event) => {
                if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
                  return
                event.preventDefault()
                const next =
                  (i + (event.key === 'ArrowRight' ? 1 : -1) + count) % count
                select(next)
                const dots =
                  event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>(
                    '.learn-dot',
                  )
                dots?.item(next).focus({ preventScroll: true })
              }}
            >
              <span aria-hidden="true" />
            </Button>
          ))}
          <span className="sr-only" aria-live={rotating ? 'off' : 'polite'}>
            {subjects[index].title}, subject {index + 1} of {count}
          </span>
        </div>
      )}
    </section>
  )
}
