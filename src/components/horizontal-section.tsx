import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Button } from './ui/button'

const pinTop = 104

export function HorizontalSection({
  id,
  heading,
  className = '',
  children,
}: {
  id: string
  heading: string
  className?: string
  children: (controls: ReactNode) => ReactNode
}) {
  const runway = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLElement | null>(null)
  const [layout, setLayout] = useState({
    pinned: false,
    distance: 0,
    height: 0,
  })
  const [edges, setEdges] = useState({ start: true, end: true })
  const { scrollY } = useScroll()
  const sync = () => {
    if (!layout.pinned || !track.current || !runway.current) return
    track.current.scrollLeft = Math.max(
      0,
      Math.min(
        layout.distance,
        pinTop - runway.current.getBoundingClientRect().top,
      ),
    )
  }
  useMotionValueEvent(scrollY, 'change', sync)

  useEffect(() => {
    const element = panel.current
    const row = element?.querySelector<HTMLElement>('.horizontal-track')
    if (!element || !row) return
    track.current = row
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false
    const updateEdges = () => {
      const start = row.scrollLeft <= 1
      const end = row.scrollWidth - row.clientWidth - row.scrollLeft <= 1
      setEdges((previous) =>
        previous.start === start && previous.end === end
          ? previous
          : { start, end },
      )
    }
    const measure = () => {
      if (disposed) return
      const height = element.getBoundingClientRect().height
      const distance = Math.max(0, row.scrollWidth - row.clientWidth)
      updateEdges()
      const pinned =
        !reduced.matches && distance > 0 && height + pinTop + 24 <= innerHeight
      setLayout((previous) =>
        previous.pinned === pinned &&
        previous.distance === distance &&
        previous.height === height
          ? previous
          : { pinned, distance, height },
      )
    }
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    observer.observe(row)
    window.addEventListener('resize', measure)
    row.addEventListener('scroll', updateEdges, { passive: true })
    reduced.addEventListener('change', measure)
    document.fonts.ready.then(measure)
    measure()
    return () => {
      disposed = true
      observer.disconnect()
      window.removeEventListener('resize', measure)
      row.removeEventListener('scroll', updateEdges)
      reduced.removeEventListener('change', measure)
    }
  }, [])
  useEffect(sync, [layout])

  const move = (direction: number, byPage = false) => {
    const row = track.current
    if (!row?.firstElementChild || !runway.current) return
    const gap = parseFloat(getComputedStyle(row).columnGap)
    const stride = row.firstElementChild.getBoundingClientRect().width + gap
    const target = byPage
      ? row.scrollLeft +
        direction * Math.round(row.clientWidth / stride) * stride
      : (Math.round(row.scrollLeft / stride) + direction) * stride
    const next = Math.max(0, Math.min(layout.distance, target))
    if (layout.pinned) {
      window.scrollTo({
        top:
          runway.current.getBoundingClientRect().top +
          window.scrollY -
          pinTop +
          next,
        behavior: 'instant',
      })
    } else {
      row.scrollTo({ left: next, behavior: 'instant' })
    }
  }

  const controls = layout.distance > 0 && (
    <div className="work-controls">
      <Button
        variant="outline"
        size="icon"
        aria-label="Previous project"
        disabled={edges.start}
        onClick={() => move(-1)}
      >
        <ArrowLeft />
      </Button>
      <Button
        variant="outline"
        size="icon"
        aria-label="Next project"
        disabled={edges.end}
        onClick={() => move(1)}
      >
        <ArrowRight />
      </Button>
    </div>
  )

  return (
    <section
      id={id}
      aria-labelledby={heading}
      className={`marketing-section horizontal-section ${className}${layout.pinned ? ' horizontal-section--pinned' : ''}`}
    >
      <div
        ref={runway}
        className="horizontal-section__runway"
        style={{
          height: layout.pinned ? layout.height + layout.distance : undefined,
        }}
      >
        <div
          ref={panel}
          className="horizontal-section__panel"
          style={{ top: layout.pinned ? pinTop : undefined }}
          onKeyDown={(event) => {
            if (
              !layout.pinned ||
              event.target !== track.current ||
              !runway.current ||
              !track.current
            )
              return
            const direction =
              event.key === 'ArrowRight'
                ? 1
                : event.key === 'ArrowLeft'
                  ? -1
                  : 0
            if (!direction) return
            event.preventDefault()
            move(direction, true)
          }}
          onFocusCapture={(event) => {
            if (
              !layout.pinned ||
              !track.current?.contains(event.target) ||
              event.target === track.current ||
              !event.target.matches(':focus-visible')
            )
              return
            // Only keyboard focus should align the sticky section. A mouse
            // focus scroll can move the link before mouseup and lose its click.
            requestAnimationFrame(() => {
              if (!runway.current || !track.current) return
              window.scrollTo({
                top:
                  runway.current.getBoundingClientRect().top +
                  window.scrollY -
                  pinTop +
                  track.current.scrollLeft,
                behavior: 'instant',
              })
            })
          }}
        >
          {children(controls)}
        </div>
      </div>
    </section>
  )
}
