import {
  Component,
  Fragment,
  lazy,
  Suspense,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import { animate } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { ChatLink } from '@/components/chat-link'
import { Button } from '@/components/ui/button'
import { profileLinks } from '@/content/site'

const Experience = lazy(() => import('@/components/conversation-experience'))

class EffectsBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function ConversationSection({
  id = 'conversation',
  eyebrow = 'A good place to start',
  heading = 'What are you',
  highlight = 'working towards?',
  description = 'Bring the idea, the workflow, or the problem you’re trying to solve. Let’s talk about what building it could look like.',
  children,
}: {
  id?: string
  eyebrow?: string
  heading?: string
  highlight?: string
  description?: string
  children?: ReactNode
} = {}) {
  const [host, setHost] = useState<HTMLElement | null>(null)
  const [enhance, setEnhance] = useState(false)
  const [typed, setTyped] = useState(highlight.length)
  const [copyReady, setCopyReady] = useState(false)
  const headingId = `${id}-heading`
  const words = [...highlight.matchAll(/\S+/g)]
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let started = false
    let control: ReturnType<typeof animate> | undefined
    const update = () => {
      if (preference.matches) {
        control?.stop()
        setEnhance(false)
        setTyped(highlight.length)
        setCopyReady(false)
      } else if (started) {
        setEnhance(true)
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || started) return
        started = true
        observer.disconnect()
        if (preference.matches) return
        setEnhance(true)
        setTyped(0)
        control = animate(0, highlight.length, {
          duration: highlight.length * 0.065,
          ease: 'linear',
          onUpdate: (value) => setTyped(Math.floor(value)),
          onComplete: () => {
            setTyped(highlight.length)
            setCopyReady(true)
          },
        })
      },
      { threshold: 0.25 },
    )
    if (host) observer.observe(host)
    preference.addEventListener('change', update)
    return () => {
      observer.disconnect()
      control?.stop()
      preference.removeEventListener('change', update)
    }
  }, [host, highlight])

  return (
    <section
      ref={setHost}
      id={id}
      className="conversation-section section-pattern section-pattern--hexagons"
      aria-labelledby={headingId}
    >
      <div
        className="section-shell conversation-copy"
        data-hero-copy-ready={copyReady}
        data-typing-complete={typed === highlight.length}
      >
        <p className="eyebrow">{eyebrow}</p>
        <h2
          id={headingId}
          className="marketing-title"
          data-conversation-heading
        >
          {heading}
          <br />
          <span>
            <span className="sr-only">{highlight}</span>
            <span aria-hidden="true">
              {words.map(({ 0: word, index: offset }, wordIndex) => (
                <Fragment key={offset}>
                  <span className="reveal-word">
                    {Array.from(word).map((letter, index) => (
                      <span
                        key={index}
                        style={{
                          opacity: index + offset < typed ? 1 : 0,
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
        </h2>
        <p className="body-copy">{description}</p>
        <div className="action-row">
          {children ?? (
            <>
              <ChatLink />
              {profileLinks.map(({ label, url }) => (
                <Button
                  key={url}
                  render={<a href={url} />}
                  nativeButton={false}
                  role="link"
                  variant="outline"
                  size="lg"
                >
                  {label}{' '}
                  <ArrowUpRight aria-hidden="true" data-icon="inline-end" />
                </Button>
              ))}
            </>
          )}
        </div>
      </div>
      {enhance && host ? (
        <EffectsBoundary>
          <Suspense fallback={null}>
            <Experience host={host} />
          </Suspense>
        </EffectsBoundary>
      ) : null}
    </section>
  )
}
