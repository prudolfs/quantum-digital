import { useEffect, useRef } from 'react'
import { motionScale, type MotionFrame } from './motion-model'

export function MotionPixi({
  sample,
  onReady,
}: {
  sample: MotionFrame
  onReady: (ready: boolean) => void
}) {
  const host = useRef<HTMLDivElement>(null)
  const frame = useRef(sample)
  const draw = useRef<(() => void) | null>(null)

  useEffect(() => {
    frame.current = sample
    draw.current?.()
  }, [sample])

  useEffect(() => {
    const mount = host.current
    if (!mount) return
    let disposed = false
    let cleanup: (() => void) | undefined

    async function initialize(element: HTMLDivElement) {
      const { Application, Graphics } = await import('pixi.js')
      // Pixi's CSP compatibility module replaces generated functions with ordinary code.
      await import('pixi.js/unsafe-eval')
      if (disposed) return

      const app = new Application()
      await app.init({
        preference: 'canvas',
        autoStart: false,
        sharedTicker: false,
        backgroundAlpha: 0,
        autoDensity: true,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        width: Math.max(1, element.clientWidth),
        height: Math.max(1, element.clientHeight),
      })

      if (disposed) {
        app.destroy({ removeView: true }, { children: true })
        return
      }

      const trails = new Graphics()
      trails.alpha = 0.55
      const discs = new Graphics()
      app.stage.addChild(trails, discs)
      element.appendChild(app.canvas)

      let frameColor = ''
      let timeColor = ''
      let inset = 12

      const render = () => {
        const { width, height } = app.screen
        const current = frame.current
        trails.clear()
        discs.clear()
        const points = [
          { state: current.frameBased, color: frameColor, y: height / 4 },
          { state: current.elapsedTime, color: timeColor, y: (height * 3) / 4 },
        ]
        for (const { state, color, y } of points) {
          const distance =
            (state.position / motionScale) * Math.max(0, width - inset * 2)
          if (distance > 0) trails.rect(inset, y - 2, distance, 4).fill(color)
          discs.circle(inset + distance, y, 7).fill(color)
        }
        app.render()
      }

      const updateStyle = () => {
        const style = window.getComputedStyle(element)
        frameColor = style.getPropertyValue('--learn-violet').trim()
        timeColor = style.getPropertyValue('--learn-teal').trim()
        inset =
          Number.parseFloat(style.getPropertyValue('--learn-motion-inset')) ||
          12
        render()
      }
      const resize = new ResizeObserver(() => {
        app.renderer.resize(
          Math.max(1, element.clientWidth),
          Math.max(1, element.clientHeight),
        )
        render()
      })
      const theme = new MutationObserver(updateStyle)

      cleanup = () => {
        resize.disconnect()
        theme.disconnect()
        draw.current = null
        app.destroy({ removeView: true }, { children: true })
      }

      updateStyle()
      resize.observe(element)
      theme.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      })
      draw.current = render
      onReady(true)
    }

    void initialize(mount).catch(() => {
      cleanup?.()
      cleanup = undefined
      if (!disposed) onReady(false)
    })

    return () => {
      disposed = true
      cleanup?.()
    }
  }, [onReady])

  return <div ref={host} className="learn-motion-canvas" aria-hidden="true" />
}
