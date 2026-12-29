import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { LabRange } from '../lab'
import { usePlayback } from '../playback'
import { useDrag } from '../use-drag'
import {
  mint,
  gold,
  blue,
  violet,
  ink,
  muted,
  line,
  dot,
  label,
  grip,
  series,
  trace,
  clamp,
  type Point,
} from '../stage'
import { Bench } from './bench'
import { Rover, Time } from './rover-stage'
import { scan, cols, stereo, loopPose, route, delivery } from './navigation'

function Choices({
  names,
  value,
  choose,
}: {
  names: string[]
  value: number
  choose: (i: number) => void
}) {
  return (
    <div className="learn-lab-choices">
      {names.map((name, i) => (
        <Button
          key={name}
          size="sm"
          aria-pressed={i === value}
          variant={i === value ? 'default' : 'outline'}
          onClick={() => choose(i)}
        >
          {name}
        </Button>
      ))}
    </div>
  )
}

const gx = (x: number) => 55 + x * 15
const gy = (y: number) => 125 + (y - 7) * 15
const gridPoint = (i: number): Point => [gx(i % cols), gy(Math.floor(i / cols))]
function tile(i: number, color: string, opacity: number) {
  const [x, y] = gridPoint(i)
  return (
    <rect
      key={i}
      x={x - 7}
      y={y - 7}
      width="14"
      height="14"
      rx="2"
      fill={color}
      opacity={opacity}
    />
  )
}

export function Lidar() {
  const [side, move] = useState(0)
  const clock = usePlayback(4, 4)
  const angle = Math.round(clock.time * 35) - 70
  const { start, cells, end } = scan(!!side, angle)
  const hits = cells.filter((c) => c === 'hit').length,
    free = cells.filter((c) => c === 'free').length
  const drag = useDrag((x) => clock.seek(clamp((x - 55) / 112.5, 0, 4)))
  return (
    <div ref={clock.ref}>
      <Bench
        title="Sweep the doorway"
        hint="Replay the scan. Move through the door and sweep again to reveal what the wall hid."
        drag={drag}
        stats={{
          Free: free + ' cells',
          Hits: hits + ' cells',
          Unknown: cells.length - free - hits + ' cells',
        }}
        result={
          side
            ? 'The second scan keeps the first map and exposes a shelf behind the wall.'
            : 'A beam stops at its first hit. The cells beyond it stay unknown.'
        }
        reset={() => {
          move(0)
          clock.seek(4)
        }}
        plot={
          <>
            {cells.map((c, i) =>
              tile(
                i,
                c === 'hit' ? gold : c === 'free' ? mint : muted,
                c === 'hit' ? 1 : c === 'free' ? 0.36 : 0.12,
              ),
            )}
            {line(
              gx(start),
              gy(7),
              gx(end.x),
              gy(clamp(end.y, 0, 14)),
              blue,
              3,
            )}
            {dot(gx(end.x), gy(clamp(end.y, 0, 14)), 5, blue)}
            <Rover x={gx(start)} y={gy(7)} size={0.65} />
            {label(122, 257, 'Free', mint)}
            {label(280, 257, 'Hit', gold)}
            {label(430, 257, 'Unknown', muted)}
          </>
        }
      >
        <Time clock={clock} />
        <Choices
          names={['Near side', 'Far side']}
          value={side}
          choose={(i) => {
            move(i)
            clock.seek(4)
          }}
        />
      </Bench>
    </div>
  )
}

export function Stereo() {
  const [z, depth] = useState(4),
    [baseline, width] = useState(12),
    [shift, match] = useState(1)
  const { disparity, estimate } = stereo(z, baseline, shift)
  const x = 86 + 24 * z
  const estimatedX = 86 + 24 * estimate
  const drag = useDrag((px) =>
    depth(clamp(Math.round((px - 86) / 12) / 2, 1, 10)),
  )
  return (
    <Bench
      title="Triangulate a seedling"
      hint="Drag the point to the right. Try the same one-pixel mismatch at the near and far ends."
      drag={drag}
      stats={{
        Disparity: disparity.toFixed(1) + ' px',
        Depth: estimate.toFixed(2) + ' m',
        Error: Math.abs(z - estimate).toFixed(2) + ' m',
      }}
      result={
        shift
          ? 'The extra pixel makes the seedling appear closer. Widen the baseline to reduce the error.'
          : 'Both views agree on the match. The recovered depth equals the true distance.'
      }
      reset={() => {
        depth(4)
        width(12)
        match(1)
      }}
      plot={
        <>
          {label(172, 27, 'Overhead', muted)}
          {label(453, 27, 'Image rows', muted)}
          {line(355, 15, 355, 263, muted, 1, true)}
          {line(54, 139, 337, 139, muted, 1, true)}
          {[-1, 1].map((side) => {
            const y = 139 + side * baseline * 4
            const color = side < 0 ? mint : blue
            const px = 450 - side * disparity * 0.85
            return (
              <g key={side}>
                {line(60, y, x, 139, color, 3)}
                <rect
                  x="29"
                  y={y - 15}
                  width="37"
                  height="30"
                  rx="7"
                  stroke={color}
                  fill={ink}
                  strokeWidth="3"
                />
                {dot(57, y, 6, color)}
                <rect
                  x="367"
                  y={139 + side * 45 - 23}
                  width="171"
                  height="46"
                  rx="6"
                  fill={muted}
                  opacity=".13"
                />
                {line(px, 139 + side * 45, px, 139 - side * 45, muted, 1, true)}
                {dot(px, 139 + side * 45, 8, color)}
              </g>
            )
          })}
          {line(
            450 - disparity * 0.85,
            139,
            450 + disparity * 0.85,
            139,
            gold,
            4,
          )}
          {shift === 1 && (
            <>
              {line(60, 139 + baseline * 4, estimatedX, 139, violet, 2, true)}
              {line(estimatedX, 139, estimatedX, 197, violet, 2)}
              {dot(estimatedX, 197, 6, violet)}
              {label(184, 216, estimate.toFixed(2) + ' m est.', violet)}
            </>
          )}
          {grip(x, 139)}
          {label(184, 250, z.toFixed(1) + ' m true', gold)}
          {label(451, 250, disparity.toFixed(1) + ' px', gold)}
        </>
      }
    >
      <LabRange
        label="Distance (m)"
        min={1}
        max={10}
        step={0.5}
        value={z}
        onChange={depth}
      />
      <LabRange
        label="Baseline (cm)"
        min={6}
        max={20}
        step={2}
        value={baseline}
        onChange={width}
      />
      <Choices names={['Exact', '+1 pixel']} value={shift} choose={match} />
    </Bench>
  )
}

export function Closure() {
  return <Loop falseMatch={false} />
}
export function Aliases() {
  return <Loop falseMatch />
}

const loopPoint = (i: number, c: number): Point => {
  const p = loopPose(i, c)
  return [190 + p.x * 51, 203 - p.y * 51]
}
function Loop({ falseMatch }: { falseMatch: boolean }) {
  const [accepted, accept] = useState(0)
  const clock = usePlayback(5, 5)
  const step = Math.min(clock.time * 4, 16)
  const correction =
    accepted * clamp(clock.time - 4, 0, 1) * (falseMatch ? -2.8 : -0.8)
  const path = (c: number) => [
    ...series(Math.ceil(step), (i) => loopPoint(i, c)),
    loopPoint(step, c),
  ]
  const [x, y] = loopPoint(step, correction)
  const drag = useDrag((px) => clock.seek(clamp((px - 30) / 100, 0, 5)))
  return (
    <div ref={clock.ref}>
      <Bench
        title={
          falseMatch ? 'Test a lookalike aisle' : 'Bring the wall back together'
        }
        hint={
          falseMatch
            ? 'The two bays look alike. Force the rover to finish at B and check the whole route against the floor plan.'
            : 'Replay the lap, then accept the match at A. Watch the earlier poses move in the final second.'
        }
        drag={drag}
        stats={{
          Steps: Math.floor(step) + '/16',
          Shift: Math.abs(correction).toFixed(2) + ' m',
          Error: ((Math.abs(0.8 + correction) * step) / 16).toFixed(2) + ' m',
        }}
        result={
          !accepted
            ? 'Wheel drift shifts each new observation farther to the right.'
            : falseMatch
              ? 'The endpoint fits B perfectly, but the rover returned to A. The map bends to fit a bad match.'
              : 'The known return to A distributes the correction across all sixteen moves.'
        }
        reset={() => {
          accept(0)
          clock.seek(5)
        }}
        plot={
          <>
            {trace(
              series(17, (i) => loopPoint(i, -0.8)),
              muted,
              2,
            )}
            {[190, ...(falseMatch ? [88] : [])].map((p, i) => (
              <g key={p}>
                {line(p - 25, 168, p - 25, 231, gold, 9)}
                {label(p, 252, i ? 'B' : 'A', gold)}
              </g>
            ))}
            {series(4, (i) => (
              <g key={i}>
                {line(229 + 57 * i, 87, 229 + 57 * i, 165, muted, 15)}
              </g>
            ))}
            {accepted === 1 && trace(path(0), violet, 2)}
            {trace(path(correction), mint, 4)}
            {path(correction).map(([u, v], i) => (
              <g key={i}>{dot(u, v, 5, mint)}</g>
            ))}
            {step === 16 && line(x - 25, 168, x - 25, 231, blue, 5)}
            <Rover
              x={x}
              y={y}
              size={0.6}
              heading={
                step < 5
                  ? 0
                  : step < 8
                    ? Math.PI / 2
                    : step < 13
                      ? Math.PI
                      : -Math.PI / 2
              }
            />
            {label(280, 21, 'Estimated path', mint)}
          </>
        }
      >
        <Time clock={clock} />
        <Choices
          names={['Odometry', falseMatch ? 'Force B' : 'Accept A']}
          value={accepted}
          choose={(i) => {
            accept(i)
            if (i) clock.restart(4)
            else clock.seek(5)
          }}
        />
      </Bench>
    </div>
  )
}

export function Clearance() {
  const [width, widen] = useState(60)
  const [mode, show] = useState(1)
  const radius = width / 40
  const { blocked, path } = useMemo(() => route(radius), [radius])
  const shortest = useMemo(() => route(0), [])
  const shown = mode ? path : shortest.path
  const [progress, move] = useState(50)
  const [x, y] = gridPoint(
    shown[Math.round(((shown.length - 1) * progress) / 100)] ??
      shortest.path[0],
  )
  const collision = !mode && width >= 60
  const drag = useDrag((px) =>
    move(clamp(Math.round((px - gx(4)) / 3.3), 0, 100)),
  )
  return (
    <Bench
      title="Fit the loaded rover"
      hint="Widen the tray. Compare the shortcut with the route for the full footprint. Scrub along either one."
      drag={drag}
      stats={{
        Gap: '60 cm',
        Route: shown.length
          ? ((shown.length - 1) * 0.2).toFixed(1) + ' m'
          : 'None',
        Fit: collision ? 'Contact' : shown.length ? 'Clear' : 'Blocked',
      }}
      result={
        collision
          ? 'The shortcut touches the wall. Switch to the full footprint to search for a detour.'
          : !shown.length
            ? 'Even the upper passage is too narrow for a contact-free crossing.'
            : shown.length > 23
              ? 'The upper passage costs another 2.8 m of travel.'
              : 'The footprint clears both edges of the doorway.'
      }
      reset={() => {
        widen(60)
        show(1)
        move(50)
      }}
      plot={
        <>
          {blocked.map((b, i) =>
            tile(
              i,
              shortest.blocked[i] ? gold : b ? violet : muted,
              shortest.blocked[i] ? 1 : b ? 0.38 : 0.1,
            ),
          )}
          {line(gx(4), gy(9), gx(26), gy(9), blue, 3, true)}
          {shown.length > 0 && trace(shown.map(gridPoint), mint, 4)}
          {dot(gx(26), gy(9), 8, mint)}
          <circle
            cx={x}
            cy={y}
            r={radius * 15}
            fill={collision ? gold : blue}
            fillOpacity=".25"
            stroke={collision ? gold : blue}
            strokeWidth="2"
          />
          <Rover x={x} y={y} size={0.4} />
          {label(126, 257, 'Shortcut', blue)}
          {label(280, 257, 'Wall', gold)}
          {label(425, 257, 'Buffer', violet)}
        </>
      }
    >
      <LabRange
        label="Width (cm)"
        min={40}
        max={100}
        step={10}
        value={width}
        onChange={widen}
      />
      <LabRange
        label="Route (%)"
        min={0}
        max={100}
        step={1}
        value={progress}
        onChange={move}
      />
      <Choices names={['Point', 'Footprint']} value={mode} choose={show} />
    </Bench>
  )
}

const project = ({ x, y }: { x: number; y: number }): Point => [
  64 + x * 54,
  246 - y * 54,
]
export function Pursuit() {
  const [{ look, blocked, frames }, setRun] = useState(() => ({
    look: 1,
    blocked: 0,
    frames: delivery(1, false),
  }))
  const last = frames[frames.length - 1]
  const clock = usePlayback(last.time, last.time)
  function configure(nextLook: number, nextBlocked: number) {
    const nextFrames = delivery(nextLook, !!nextBlocked)
    setRun({ look: nextLook, blocked: nextBlocked, frames: nextFrames })
    clock.seek(nextFrames.at(-1)!.time)
  }
  const t = Math.min(clock.time, last.time)
  const index = Math.min(frames.length - 1, Math.round(t / 0.05))
  const pose = frames[index]
  const [x, y] = project(pose),
    [u, v] = project(pose.target)
  const drag = useDrag((px) =>
    clock.seek(clamp((px - 64) / 432, 0, 1) * last.time),
  )
  return (
    <div ref={clock.ref}>
      <Bench
        title="Deliver the seed tray"
        hint="Compare short and long lookahead. Replay to follow the gold target, then block the final aisle."
        drag={drag}
        stats={{
          Peak: (pose.peak * 100).toFixed(0) + ' cm',
          Time: t.toFixed(2) + ' s',
          Status: t < last.time ? 'En route' : blocked ? 'Replan' : 'Arrived',
        }}
        result={
          blocked
            ? 'The rover stops short of the crate. It needs a new path around the blockage.'
            : 'A farther target cuts deeper across each bend. Compare the peak error at delivery.'
        }
        reset={() => {
          configure(1, 0)
        }}
        plot={
          <>
            {[
              [39, 32],
              [322, 166],
            ].map(([left, top]) => (
              <g key={left} transform={`translate(${left} ${top})`}>
                {series(3, (j) => (
                  <g key={j} transform={`translate(0 ${j * 31})`}>
                    <rect
                      width="195"
                      height="24"
                      rx="8"
                      fill={muted}
                      opacity=".13"
                    />
                    {series(8, (i) => (
                      <g
                        key={i}
                        transform={`translate(${14 + 24 * i} 12)`}
                        fill={mint}
                        opacity=".45"
                      >
                        <ellipse rx="9" ry="4" transform="rotate(40)" />
                        <ellipse rx="9" ry="4" transform="rotate(-40)" />
                      </g>
                    ))}
                  </g>
                ))}
              </g>
            ))}
            {trace(
              [
                [64, 246],
                [280, 246],
                [280, 30],
                [496, 30],
              ],
              muted,
              3,
            )}
            {trace(frames.slice(0, index + 1).map(project), mint, 5)}
            {line(x, y, u, v, gold, 2, true)}
            {dot(u, v, 8, gold)}
            {blocked === 1 && (
              <g transform="translate(388 30)">
                <rect
                  x="-9"
                  y="-19"
                  width="18"
                  height="38"
                  rx="3"
                  fill={gold}
                />
                {line(-6, -14, 6, 14, ink, 3)}
                {line(-6, 14, 6, -14, ink, 3)}
              </g>
            )}
            <Rover x={x} y={y} size={0.55} heading={pose.heading} />
            {label(134, 157, 'Actual', mint)}
            {label(426, 121, 'Target', gold)}
          </>
        }
      >
        <LabRange
          label="Lookahead (m)"
          min={0.5}
          max={2.5}
          step={0.5}
          value={look}
          onChange={(n) => {
            configure(n, blocked)
          }}
        />
        <Time clock={clock} />
        <Choices
          names={['Clear', 'Block aisle']}
          value={blocked}
          choose={(n) => {
            configure(look, n)
          }}
        />
      </Bench>
    </div>
  )
}
