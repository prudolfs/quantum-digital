import { ActionIcon } from '@/components/action-icon'
import {
  Component,
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { ArrowDown } from 'lucide-react'
import { ChatLink } from '@/components/chat-link'
import { HeroFallback } from '@/components/hero-fallback'
import { Button } from '@/components/ui/button'
import { positioning } from '@/content/site'

const HeroExperience = lazy(() => import('@/components/hero-experience'))
const phrase = 'Put AI to work.'

class GraphicsBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? <HeroFallback /> : this.props.children
  }
}

export function HeroEmphasis({
  text,
  reveal,
}: {
  text: string
  reveal: boolean
}) {
  return (
    <span className="hero-emphasis">
      <span aria-hidden="true" className={reveal ? 'letter-reveal' : undefined}>
        {text.split(' ').map((word, wordIndex, words) => (
          <Fragment key={`${word}-${wordIndex}`}>
            <span className="reveal-word">
              {Array.from(word).map((letter, index) => (
                <span
                  key={index}
                  style={{
                    animationDelay: `${(words.slice(0, wordIndex).join(' ').length + (wordIndex ? 1 : 0) + index) * 0.05}s`,
                  }}
                >
                  {letter}
                </span>
              ))}
            </span>
            {wordIndex < words.length - 1 ? ' ' : ''}
          </Fragment>
        ))}
      </span>
    </span>
  )
}

export function DetailHeroHeading({
  lead,
  firstLineWords,
  highlight,
}: {
  lead: string
  firstLineWords?: number
  highlight: string
}) {
  const { root, reveal } = useHeroMotion<HTMLHeadingElement>()
  const words = lead.split(' ')
  return (
    <h1 ref={root} aria-label={`${lead} ${highlight}`}>
      {firstLineWords ? (
        <>
          {words.slice(0, firstLineWords).join(' ')} <br />
          {words.slice(firstLineWords).join(' ')}
        </>
      ) : (
        lead
      )}{' '}
      <HeroEmphasis text={highlight} reveal={reveal} />
    </h1>
  )
}

export function HeroArt({
  enhance,
  indexLabel = 'Ideas → useful software',
  caption = 'Built to move things forward.',
}: {
  enhance: boolean
  indexLabel?: string
  caption?: string
}) {
  return (
    <div className="hero-art">
      <div className="hero-art__index" aria-hidden="true">
        <span>QD / 01</span>
        <span>{indexLabel}</span>
      </div>
      <HeroGraphics enhance={enhance} />
      <div className="hero-art__caption" aria-hidden="true">
        <span className="status-dot" /> {caption}
      </div>
    </div>
  )
}

function HeroGraphics({ enhance }: { enhance: boolean }) {
  return (
    <GraphicsBoundary>
      <Suspense fallback={<HeroFallback />}>
        {enhance ? <HeroExperience /> : <HeroFallback />}
      </Suspense>
    </GraphicsBoundary>
  )
}

export function useHeroMotion<T extends HTMLElement = HTMLElement>(
  letters = 0,
) {
  const root = useRef<T>(null)
  const [enhance, setEnhance] = useState(false)
  const [reveal, setReveal] = useState(false)
  const [copyReady, setCopyReady] = useState(false)

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: ReturnType<typeof setTimeout> | undefined
    const update = () => {
      setEnhance(!motion.matches)
      if (motion.matches) {
        setReveal(false)
        setCopyReady(false)
        if (timer) clearTimeout(timer)
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        update()
        if (!motion.matches) {
          setReveal(true)
          timer = setTimeout(
            () => setCopyReady(true),
            letters ? (letters - 1) * 50 + 300 : 0,
          )
        }
        observer.disconnect()
      },
      { rootMargin: '100px' },
    )
    if (root.current) observer.observe(root.current)
    motion.addEventListener('change', update)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', update)
      if (timer) clearTimeout(timer)
    }
  }, [letters])

  return { root, enhance, reveal, copyReady }
}

export function Hero({
  description = positioning.description,
}: {
  description?: string
}) {
  const { root, enhance, reveal, copyReady } = useHeroMotion(phrase.length)
  return (
    <section ref={root} className="hero-section" aria-labelledby="hero-heading">
      <div className="hero-layout">
        <div className="hero-copy" data-hero-copy-ready={copyReady}>
          <p className="eyebrow">
            <span className="status-dot" /> Product Engineering & Applied AI
          </p>
          <h1
            id="hero-heading"
            className="hero-title"
            aria-label={`Build better products. ${phrase}`}
          >
            Build better
            <br className="hero-break" /> products.{' '}
            <HeroEmphasis text={phrase} reveal={reveal} />
          </h1>
          <p className="hero-fluid-copy__description body-copy">
            {description}
          </p>
          <div className="action-row hero-actions">
            <ChatLink />
            <Button
              render={<a href="#work" />}
              nativeButton={false}
              role="link"
              size="lg"
              variant="outline"
            >
              Explore my work <ActionIcon icon={ArrowDown} />
            </Button>
          </div>
        </div>
        <HeroArt enhance={enhance} />
      </div>
      <div className="hero-footnote section-shell">
        <span>Independent practice. End-to-end ownership.</span>
        <a href="#services">
          See what we can build <ArrowDown aria-hidden="true" size={14} />
        </a>
      </div>
    </section>
  )
}
