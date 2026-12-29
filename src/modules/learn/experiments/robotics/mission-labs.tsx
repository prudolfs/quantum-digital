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
  arrow,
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
import { Choices, Time } from './controls'
import { Quad } from './quad'
import {
  trajectory,
  footprint,
  budget,
  initialWh,
  reserveWh,
  power,
  inspection,
  rows,
} from './missions'

function Beds({ count = 4 }: { count?: number }) {
  return (
    <>
      {series(count, (i) => (
        <g key={i} transform={`translate(0 ${i * 35})`}>
          <rect width="146" height="27" rx="8" fill={mint} opacity=".1" />
          {series(6, (j) => (
            <g
              key={j}
              transform={`translate(${13 + 24 * j} 13)`}
              fill={mint}
              opacity=".4"
            >
              <ellipse rx="10" ry="4" transform="rotate(40)" />
              <ellipse rx="10" ry="4" transform="rotate(-40)" />
            </g>
          ))}
        </g>
      ))}
    </>
  )
}
const project = ({ x, y }: { x: number; y: number }): Point => [
  88 + x * 32,
  218 - y * 32,
]
const start = { x: 6, y: 6, limit: 4 }
export function Waypoints() {
  const [plan, set] = useState(start)
  const { x, y, limit } = plan
  const path = useMemo(() => trajectory(x, y, limit), [x, y, limit])
  const clock = usePlayback(Math.ceil(path.duration * 20) / 20, path.corner)
  function move(p: typeof plan) {
    set(p)
    clock.seek(trajectory(p.x, p.y, p.limit).corner)
  }
  const drag = useDrag(
    (u, v) =>
      move({
        ...plan,
        x: clamp(Math.round((u - 88) / 32), 3, 9),
        y: clamp(Math.round((218 - v) / 32), 0, 6),
      }),
    'xy',
  )
  const now = path.at(clock.time)
  const [px, py] = project(now)
  const [wx, wy] = project(plan)
  return (
    <div ref={clock.ref}>
      <Bench
        title="Round the corner"
        hint="Drag the gold waypoint. Replay the pass or choose Turn to compare both paths at the bend."
        drag={drag}
        stats={{
          Cruise: path.cruise.toFixed(2) + ' m/s',
          Speed: now.speed.toFixed(2) + ' m/s',
          Accel: now.accel.toFixed(2) + ' m/s²',
        }}
        reset={() => move(start)}
        result={
          y === 0
            ? 'All three points line up. The craft can keep its full speed.'
            : path.cruise < limit
              ? 'The acceleration cap lowers cruise speed. The craft slows further inside the turn.'
              : 'The selected speed fits the acceleration limit. The curved path still cuts the corner.'
        }
        plot={
          <>
            <g transform="translate(207 86)" opacity=".75">
              <Beds count={3} />
            </g>
            {trace(
              [
                [88, 218],
                [wx, wy],
                [472, 218],
              ],
              gold,
              2,
            )}
            {trace(
              series(121, (i) => project(path.at((path.duration * i) / 120))),
              mint,
              5,
            )}
            {dot(88, 218, 6, blue)}
            {dot(472, 218, 6, blue)}
            {line(px, py, ...project(now.sharp), violet, 3, true)}
            {dot(...project(now.sharp), 6, gold)}
            <g transform={`translate(${px} ${py}) scale(.23)`}>
              <Quad camera time={clock.time} />
            </g>
            {grip(wx, wy, gold)}
            {label(125, 254, 'Waypoints', gold)}
            {label(
              269,
              254,
              Math.hypot(now.sharp.x - now.x, now.sharp.y - now.y).toFixed(2) +
                ' m',
              violet,
            )}
            {label(409, 254, 'Trajectory', mint)}
          </>
        }
      >
        <Time clock={clock} />
        <LabRange
          label="Across (m)"
          min={3}
          max={9}
          step={1}
          value={x}
          onChange={(value) => move({ ...plan, x: value })}
          action={
            <Button size="sm" onClick={() => clock.seek(path.corner)}>
              Turn
            </Button>
          }
        />
        <LabRange
          label="Along (m)"
          min={0}
          max={6}
          step={1}
          value={y}
          onChange={(value) => move({ ...plan, y: value })}
        />
        <LabRange
          label="Speed cap (m/s)"
          min={1}
          max={4}
          step={0.5}
          value={limit}
          onChange={(value) => move({ ...plan, limit: value })}
        />
      </Bench>
    </div>
  )
}

export function Coverage() {
  const [height, lift] = useState(3),
    [angle, zoom] = useState(60),
    [spacing, space] = useState(4)
  const { width, xs, ys, percent, mmPerPixel } = footprint(
    height,
    angle,
    spacing,
  )
  const drag = useDrag(
    (_, y) => lift(clamp(Math.round((203 - y) / 12) / 2, 2, 6)),
    'xy',
  )
  const top = 203 - height * 24
  const half = width * 12
  return (
    <Bench
      title="Find the missing strips"
      hint="Drag the camera up or change its view angle. Gold gaps show canopy outside every frame."
      drag={drag}
      stats={{
        Width: width.toFixed(2) + ' m',
        Covered: percent.toFixed(1) + '%',
        Detail: mmPerPixel.toFixed(2) + ' mm/px',
      }}
      reset={() => {
        lift(3)
        zoom(60)
        space(4)
      }}
      result={
        percent > 99.999
          ? 'Every patch is in a frame. Try to keep full coverage with fewer millimetres per pixel.'
          : 'Check the edges as well as the gaps between passes. Smaller pixels give finer detail.'
      }
      plot={
        <>
          <g transform="translate(18 15)">
            <rect width="288" height="216" rx="3" fill={gold} opacity=".6" />
            {ys.map((cy) => (
              <g key={cy}>
                {xs.map((cx) => {
                  const l = Math.max(0, cx - width / 2),
                    r = Math.min(16, cx + width / 2),
                    t = Math.max(0, cy - width / 2),
                    b = Math.min(12, cy + width / 2)
                  return (
                    <g key={cx}>
                      <rect
                        x={l * 18}
                        y={t * 18}
                        width={(r - l) * 18}
                        height={(b - t) * 18}
                        fill={ink}
                      />
                      <rect
                        x={l * 18}
                        y={t * 18}
                        width={(r - l) * 18}
                        height={(b - t) * 18}
                        fill={mint}
                        fillOpacity=".42"
                        stroke={mint}
                        strokeWidth="1.5"
                      />
                    </g>
                  )
                })}
              </g>
            ))}
            {ys.map((y) => (
              <g key={y}>
                {line(36, 18 * y, 252, 18 * y, blue, 2, true)}
                {xs.map((x) => (
                  <g key={x}>{dot(x * 18, y * 18, 5, blue)}</g>
                ))}
              </g>
            ))}
          </g>
          {label(162, 255, '16 × 12 m', muted)}
          <path
            d={`M433 ${top} L${433 - half} 203 H${433 + half} Z`}
            stroke={mint}
            fill={mint}
            fillOpacity=".13"
            strokeWidth="2"
          />
          <g transform={`translate(433 ${top - 12}) scale(.45)`}>
            <Quad camera time={0} />
          </g>
          {grip(433, top, gold)}
          {line(326, 203, 540, 203, muted, 2)}
          {line(433 - half, 203, 433 + half, 203, mint, 6)}
          {label(433, 255, height.toFixed(1) + ' m up', gold)}
        </>
      }
    >
      <LabRange
        label="Height (m)"
        min={2}
        max={6}
        step={0.5}
        value={height}
        onChange={lift}
      />
      <LabRange
        label="View angle (°)"
        min={40}
        max={80}
        step={5}
        value={angle}
        onChange={zoom}
      />
      <LabRange
        label="Spacing (m)"
        min={2}
        max={5}
        step={0.5}
        value={spacing}
        onChange={space}
      />
    </Bench>
  )
}

export function Energy() {
  return <Battery windTrial={false} />
}
export function Wind() {
  return <Battery windTrial />
}

const ty = (wh: number) => 43 + 13 * (initialWh - wh)
const wattsY = (w: number) => 190 - (w - 120) * 0.75

function Battery({ windTrial }: { windTrial: boolean }) {
  const [speed, pace] = useState(4),
    [extra, detour] = useState(0),
    [wind, gust] = useState(2),
    [distance, turn] = useState(240)
  const run = budget(speed, !!extra, distance, windTrial ? wind : 0)
  const other = budget(speed, windTrial ? false : !extra, distance)
  const xmax = windTrial ? 380 : 300
  const tx = (s: number) => 221 + (310 * s) / xmax
  const [fraction, scrub] = useState(100)
  const drag = useDrag((px) => {
    if (px > 191)
      scrub(
        clamp(
          Math.round(((px - 221) * xmax * 100) / (310 * run.seconds)),
          0,
          100,
        ),
      )
    else if (windTrial) turn(clamp(10 * Math.round((px - 36) / 4), 60, 300))
    else pace(clamp(Math.round((px - 36) / 30) + 2, 2, 6))
  })
  const time = (run.seconds * fraction) / 100
  const home = time > run.outbound
  const cap = (s: number) => Math.min(s, (initialWh * 3600) / run.watts)
  const used = (s: number) => ty(run.remaining(cap(s)))
  return (
    <Bench
      title={
        windTrial ? 'Move the turnaround' : 'Compare two inspection routes'
      }
      hint={
        windTrial
          ? 'Increase the return headwind. Bring the turnaround closer until the margin reaches zero or better.'
          : 'Compare both routes at the same airspeed. Scrub the run to see when the return starts.'
      }
      drag={drag}
      stats={{
        Trip: run.seconds.toFixed(0) + ' s',
        Demand: ((run.watts * time) / 3600).toFixed(2) + ' Wh',
        Margin: run.margin.toFixed(2) + ' Wh',
      }}
      reset={() => {
        pace(4)
        detour(0)
        gust(2)
        turn(240)
        scrub(100)
      }}
      result={
        run.remaining(run.seconds) < 0
          ? 'Demand exceeds the entire battery. The charge trace reaches zero before the trip ends.'
          : run.margin < 0
            ? 'The projected trip uses some or all of the exercise reserve. Try a shorter route.'
            : run.margin === 0
              ? 'The trip finishes exactly at the simulated 2 Wh reserve.'
              : 'The trip finishes above the simulated 2 Wh reserve. The margin is for the full trip.'
      }
      plot={
        <>
          {line(191, 15, 191, 262, muted, 1, true)}
          {windTrial ? (
            <>
              {label(96, 25, 'Return', muted)}
              {line(36, 123, 156, 123, muted, 2)}
              {dot(36, 123, 7, mint)}
              {arrow(53, 76, wind * 28, 0, gold)}
              {arrow(147, 171, -run.ground * 25, 0, mint)}
              {grip(36 + distance * 0.4, 123, blue)}
              {label(96, 219, run.ground + ' m/s', mint)}
              {label(96, 249, 'Ground', muted)}
            </>
          ) : (
            <>
              {label(96, 25, 'Power', muted)}
              {trace(
                series(41, (i) => [36 + 3 * i, wattsY(power(2 + i / 10))]),
                blue,
                4,
              )}
              {line(36, 190, 156, 190, muted, 2)}
              {line(
                36 + (speed - 2) * 30,
                190,
                36 + (speed - 2) * 30,
                wattsY(run.watts),
                blue,
                2,
                true,
              )}
              {grip(36 + (speed - 2) * 30, wattsY(run.watts), blue)}
              {label(96, 224, run.watts + ' W', blue)}
            </>
          )}
          {label(
            286,
            19,
            windTrial ? 'Calm' : extra ? 'Direct' : 'Detour',
            muted,
          )}
          {label(460, 19, 'Selected', mint)}
          <rect
            x="221"
            y={ty(reserveWh)}
            width="310"
            height="26"
            fill={gold}
            opacity=".2"
          />
          {line(221, ty(reserveWh), 531, ty(reserveWh), gold, 2, true)}
          {line(221, 43, 221, 199, muted, 2)}
          {line(221, 199, 531, 199, muted, 2)}
          {line(
            tx(other.seconds),
            43,
            tx(other.seconds),
            ty(other.remaining(other.seconds)),
            muted,
            2,
            true,
          )}
          {dot(tx(other.seconds), ty(other.remaining(other.seconds)), 7, muted)}
          {line(221, 43, tx(cap(run.seconds)), used(run.seconds), mint, 4)}
          {line(
            tx(run.outbound),
            43,
            tx(run.outbound),
            used(run.outbound),
            blue,
            2,
            true,
          )}
          {dot(tx(run.outbound), used(run.outbound), 6, blue)}
          {dot(tx(cap(run.seconds)), used(run.seconds), 6, mint)}
          {line(tx(time), 43, tx(time), 199, violet, 2, true)}
          {dot(tx(time), used(time), 6, violet)}
          {label(300, 225, home ? 'Home' : 'Out', blue)}
          {label(453, 225, time.toFixed(0) + ' s', violet)}
          {label(378, 257, 'Reserve 2 Wh', gold)}
        </>
      }
    >
      {windTrial ? (
        <>
          <LabRange
            label="Headwind (m/s)"
            min={0}
            max={3}
            step={0.5}
            value={wind}
            onChange={gust}
          />
          <LabRange
            label="Turn at (m)"
            min={60}
            max={300}
            step={10}
            value={distance}
            onChange={turn}
          />
        </>
      ) : (
        <>
          <LabRange
            label="Airspeed (m/s)"
            min={2}
            max={6}
            step={1}
            value={speed}
            onChange={pace}
          />
          <Choices names={['Direct', 'Detour']} value={extra} choose={detour} />
        </>
      )}
      <LabRange
        label="Elapsed (%)"
        min={0}
        max={100}
        step={1}
        value={fraction}
        onChange={scrub}
      />
    </Bench>
  )
}

const logX = (t: number) => 51 + t * 46
const logY = (error: number) => 89 - 110 * error
export function Log() {
  const [lag, track] = useState(0.6),
    [delay, trigger] = useState(0)
  const clock = usePlayback(10, 4)
  const { at, captures } = useMemo(() => inspection(lag, delay), [lag, delay])
  const now = at(clock.time)
  const photos = captures.filter((p) => p.time <= clock.time)
  const last = photos.at(-1)
  const drag = useDrag((x) =>
    clock.seek(clamp(Math.round((x - 51) / 4.6) / 10, 0, 10)),
  )
  const error = last ? Math.round(last.error * 100) : 0
  return (
    <div ref={clock.ref}>
      <Bench
        title="Replay the inspection log"
        hint="Scrub to a gold trigger. Compare the lens position with the row centre, then change one delay and replay."
        drag={drag}
        stats={{
          Truth: now.truth.toFixed(2) + ' m',
          Offset: last ? error + ' cm' : '—',
          Hits: photos.filter((c) => c.hit).length + ' / ' + photos.length,
        }}
        reset={() => {
          track(0.6)
          trigger(0)
          clock.seek(4)
        }}
        result={
          !last
            ? 'No exposures yet. The first row is two metres from the start.'
            : last.hit
              ? 'The latest photo covers the row centre. Compare the two delays before trusting the timing.'
              : error < 0
                ? 'The camera fired before the drone reached the row. Check the gap between command and truth.'
                : 'The camera fired after the drone crossed the row. Check the trigger time.'
        }
        plot={
          <>
            {rows.map((x) => (
              <g key={x}>
                <rect
                  x={logX(x) - 11.5}
                  y="9"
                  width="23"
                  height="54"
                  rx="5"
                  fill={mint}
                  opacity=".25"
                />
                {series(3, (i) => (
                  <g key={i}>{dot(logX(x), 20 + i * 15, 5, mint)}</g>
                ))}
              </g>
            ))}
            {photos.map((c) => (
              <g key={c.row}>
                <rect
                  x={logX(c.truth) - 11.5}
                  y="6"
                  width="23"
                  height="60"
                  rx="4"
                  fill="none"
                  stroke={c.hit ? mint : gold}
                  strokeWidth="3"
                />
              </g>
            ))}
            <g transform={`translate(${logX(now.truth)} 38) scale(.24)`}>
              <Quad camera time={clock.time} />
            </g>
            {line(51, 89, 511, 89, blue, 3)}
            {line(51, 89, 51, 219, muted, 2)}
            {label(25, 89, '0', blue)}
            {label(25, 199, '−1')}
            {line(51, 199, 511, 199, muted, 1, true)}
            {trace(
              [
                [51, 89],
                [logX(lag + 0.1), logY(-lag - 0.1)],
                [511, logY(-lag - 0.1)],
              ],
              violet,
              3,
            )}
            {trace(
              [
                [51, 89],
                [logX(lag), logY(-lag)],
                [511, logY(-lag)],
              ],
              mint,
              3,
            )}
            {captures.map((c) => (
              <g key={c.row}>
                {line(logX(c.time), 82, logX(c.time), 219, gold, 2, true)}
                {dot(logX(c.time), logY(c.truth - c.command), 6, gold)}
              </g>
            ))}
            {line(logX(clock.time), 76, logX(clock.time), 222, muted, 3)}
            {dot(logX(clock.time), logY(0), 6, blue)}
            {dot(logX(clock.time), logY(now.truth - now.command), 5, mint)}
            {label(102, 235, 'Command', blue)}
            {label(255, 235, 'Estimate', violet)}
            {label(385, 235, 'Truth', mint)}
            {label(493, 235, 'Photo', gold)}
            {label(102, 262, now.command.toFixed(1) + ' m', blue)}
            {label(255, 262, now.estimate.toFixed(1) + ' m', violet)}
            {label(385, 262, now.truth.toFixed(1) + ' m', mint)}
            {label(493, 262, last ? last.time.toFixed(1) + ' s' : '—', gold)}
          </>
        }
      >
        <Time clock={clock} />
        <LabRange
          label="Tracking lag (s)"
          action={
            <Button size="sm" onClick={() => clock.restart()}>
              Rerun
            </Button>
          }
          min={0}
          max={1}
          step={0.1}
          value={lag}
          onChange={track}
        />
        <LabRange
          label="Trigger delay (s)"
          min={0}
          max={1}
          step={0.1}
          value={delay}
          onChange={trigger}
        />
        <Choices
          names={['Lag', 'Late photo']}
          value={lag === 0.6 && !delay ? 0 : !lag && delay === 0.6 ? 1 : -1}
          choose={(i) => {
            track(i ? 0 : 0.6)
            trigger(i ? 0.6 : 0)
            clock.seek(i ? 4.6 : 4)
          }}
        />
      </Bench>
    </div>
  )
}
