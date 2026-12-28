import { useEffect, useRef, useState } from 'react'
import { useHydrated } from '@tanstack/react-router'
import { Pause, Play, RotateCcw, StepForward } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LabRange } from './lab'

export function usePlayback(duration: number) {
  const [time, setTime] = useState(0)
  const [playing, setPlaying] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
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
  if (playing && time >= duration) setPlaying(false)
  return {
    time,
    playing,
    ref,
    duration,
    seek,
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
