import { useEffect, useRef, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabRange } from './lab'

export function usePlayback(duration: number, initial = 0) {
  const [time, setTime] = useState(initial)
  const [requested, setPlaying] = useState(false)
  const playing = requested && time < duration
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      update()
    })
    document.addEventListener('visibilitychange', update)
    if (ref.current) observer.observe(ref.current)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])
  useEffect(() => {
    if (!playing || !visible) return
    let frame = 0
    let previous = performance.now()
    function tick(now: number) {
      const delta = Math.max(0, Math.min(100, now - previous)) / 1000
      previous = now
      setTime((t) => Math.min(duration, t + delta))
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [playing, visible, duration])
  function seek(t: number) {
    setPlaying(false)
    setTime(t)
  }
  return {
    time,
    playing,
    ref,
    duration,
    seek,
    restart(from = 0) {
      setTime(from)
      setPlaying(true)
    },
    toggle() {
      if (time >= duration) setTime(0)
      setPlaying(!playing)
    },
  }
}

export function Playback({
  clock,
  reset,
}: {
  clock: ReturnType<typeof usePlayback>
  reset: () => void
}) {
  const hydrated = useHydrated()
  const { playing, time, duration, seek } = clock
  return (
    <div className="learn-playback">
      <LabRange
        label="Time (s)"
        value={Math.round(time * 100) / 100}
        min={0}
        max={duration}
        step={0.01}
        onChange={seek}
      />
      <div className="learn-lab-actions">
        <Button disabled={!hydrated} size="sm" onClick={clock.toggle}>
          {playing ? <Pause /> : <Play />}
          {playing ? 'Pause' : time >= duration ? 'Replay' : 'Play'}
        </Button>
        <Button
          disabled={!hydrated || time >= duration}
          variant="outline"
          size="icon"
          title="Step 0.1 seconds"
          aria-label="Step 0.1 seconds"
          onClick={() => seek(Math.min(duration, time + 0.1))}
        >
          <StepForward />
        </Button>
        <Button
          disabled={!hydrated}
          variant="outline"
          size="icon"
          title="Reset experiment"
          aria-label="Reset experiment"
          onClick={() => {
            seek(0)
            reset()
          }}
        >
          <RotateCcw />
        </Button>
      </div>
    </div>
  )
}
