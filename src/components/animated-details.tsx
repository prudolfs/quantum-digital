import { motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { useRef, type ReactNode } from 'react'

export function AnimatedDetails({
  summary,
  children,
}: {
  summary: ReactNode
  children: ReactNode
}) {
  const controls = useAnimationControls()
  const reducedMotion = useReducedMotion()
  const expanded = useRef(false)
  const transitionId = useRef(0)
  return (
    <details>
      <summary
        onClick={(event) => {
          event.preventDefault()
          const details = event.currentTarget
            .parentElement as HTMLDetailsElement
          const opening = !expanded.current
          expanded.current = opening
          const operation = ++transitionId.current
          controls.stop()
          if (opening && !details.open)
            controls.set({ height: 0, opacity: 0, y: reducedMotion ? 0 : -8 })
          details.open = true
          void controls
            .start({
              height: opening ? 'auto' : 0,
              opacity: opening ? 1 : 0,
              y: opening || reducedMotion ? 0 : -8,
              transition: {
                duration: reducedMotion ? 0 : 0.32,
                ease: [0.22, 1, 0.36, 1],
                opacity: {
                  duration: reducedMotion ? 0 : 0.32,
                  ease: 'easeInOut',
                },
              },
            })
            .then(() => {
              if (
                operation === transitionId.current &&
                !expanded.current &&
                details.isConnected
              ) {
                details.open = false
              }
            })
        }}
      >
        {summary}
      </summary>
      <motion.div
        initial={false}
        animate={controls}
        style={{ overflow: 'hidden' }}
      >
        {children}
      </motion.div>
    </details>
  )
}
