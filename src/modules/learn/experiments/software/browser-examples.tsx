import { lab, grip } from '../stage'
import {
  bars,
  lanes,
  mint,
  blue,
  gold,
  violet,
  muted,
  line,
  series,
  label,
  clamp,
} from './figures'
import { scenario, show } from './scenario'

export const Selectors = scenario({
  title: 'Does saving a notice redraw the button?',
  hint: 'Simulate saves and dismissals. The button only needs the add action. Compare subscribing to that stable function with reading the whole store. Start after two saves and one dismissal.',
  choices: [['Button reads', 'Action', 'Store']],
  actions: ['Save', 'Dismiss oldest'],
  render: (_values, [whole], _text, events) => {
    let count = 1,
      updates = 3
    for (const event of events) {
      if (event === 1 && !count) continue
      count += event === 0 ? 1 : -1
      updates++
    }
    return show(
      bars(
        [
          ['Notices', count, blue],
          ['Inbox', updates],
          ['Button', whole ? updates : 0, gold],
        ],
        Math.max(4, updates),
      ),
      whole
        ? 'The button subscribes to each store update, even though its action stays the same.'
        : 'The inbox redraws on changes. The selected add function keeps the button stable.',
    )
  },
})

export function histogram(n: number) {
  const bins = Array<number>(10).fill(0)
  for (let i = 0; i < n; i++)
    bins[Math.min(9, Math.floor((Math.sin(i * 0.13) + 1) * 5))]++
  return bins
}
export const Histogram = scenario({
  title: 'Why do the end bins fill up first?',
  hint: 'Scrub through the worker’s sine samples. Each dot above the bars marks the current sample. Compare with a uniform ramp that takes equal steps from 0 to 1.',
  ranges: [['Samples', 1, 400, 72]],
  choices: [['Signal', 'Sine', 'Ramp']],
  render: ([n], [ramp]) => {
    const bins = ramp
      ? series(10, (i) => Math.floor(n / 10) + Number(i < n % 10))
      : histogram(n)
    const active = ramp
      ? (n - 1) % 10
      : Math.min(9, Math.floor((Math.sin((n - 1) * 0.13) + 1) * 5))
    const max = Math.max(...bins)
    return show(
      <>
        {bins.map((v, i) => (
          <g key={i}>
            <rect
              x={32 + i * 50}
              y={190 - (v / max) * 132}
              width="44"
              height={(v / max) * 132}
              rx="4"
              fill={i === active ? gold : blue}
            />
            {label(54 + i * 50, 212, String(v))}
            {i === active && (
              <circle cx={54 + i * 50} cy="30" r="9" fill={gold} />
            )}
          </g>
        ))}
      </>,
      ramp
        ? 'The ramp adds one sample per bin in each cycle.'
        : 'Sine changes slowly near its peaks, so more samples land near the ends over repeated cycles.',
    )
  },
})

export const Countdown = lab(
  {
    title: 'Can a delayed timer steal three seconds?',
    hint: 'Play a 30-second countdown at 5× speed. Block callbacks after second 5. Purple subtracts one per delivered tick. Teal recomputes from the deadline. The display catches up when callbacks resume.',
    controls: [['Blocked seconds', 0, 12, 4]],
    duration: 6,
    start: 3,
    draw: ([delay], t) => {
      const elapsed = Math.round(t * 5 * 100) / 100
      const blocked = elapsed > 5 && elapsed < 5 + delay
      const now = blocked ? 5 : Math.floor(elapsed)
      const ticks = now > 5 ? now - delay : now
      const rows = [30 - ticks, 30 - now]
      return {
        scene: (
          <>
            {rows.map((n, i) => (
              <g key={i} transform={`translate(${150 + i * 260} 136)`}>
                <circle
                  r="90"
                  fill="none"
                  stroke={muted}
                  opacity=".25"
                  strokeWidth="14"
                />
                <circle
                  r="90"
                  pathLength="30"
                  fill="none"
                  stroke={i ? mint : violet}
                  strokeWidth="14"
                  strokeDasharray={n + ' 30'}
                  transform="rotate(-90)"
                />
                {label(0, 0, n + ' s')}
                {label(0, 135, i ? 'Deadline' : 'Ticks')}
              </g>
            ))}
          </>
        ),
        stats: {
          Elapsed: elapsed.toFixed(1) + ' s',
          Callbacks: blocked ? 'Paused' : 'Open',
          Drift: now - ticks + ' s',
        },
      }
    },
  },
  'browser',
)

export const Debounce = scenario({
  title: 'How many searches leave the browser?',
  hint: 'Type the five letters of react at a steady interval. The last keystroke always starts a search after the delay. Amber marks timers cancelled by a later keystroke. Assume an empty cache.',
  ranges: [
    ['Key interval (ms)', 40, 400, 150],
    ['Delay (ms)', 0, 500, 220],
  ],
  render: ([gap, wait]) => {
    const cancel = gap < wait
    return show(
      lanes(
        series(5, (i) => [
          'react'.slice(0, i + 1),
          gap * i,
          gap * i + (cancel && i < 4 ? gap : wait),
          cancel && i < 4 ? gold : mint,
        ]),
        2100,
      ),
      (cancel ? '1 request' : '5 requests') +
        '. The final search starts at ' +
        (gap * 4 + wait) +
        ' ms. A timer wins a tie in this simulation.',
    )
  },
})

export const Gesture = lab(
  {
    title: 'How far can the marker travel?',
    hint: 'Drag the marker or change the horizontal translation. The marker starts at 60 and is 48 units wide. The amber line marks its requested center. The blue block stays inside the measured track.',
    controls: [
      ['Translation', -140, 360, 114],
      ['Track width', 120, 400, 270],
    ],
    drag: ([, w], { x }) => [x - 164, w],
    draw: ([dx, w]) => {
      const pos = clamp(60 + dx, 0, w - 48)
      return {
        scene: (
          <>
            {line(80, 150, 80 + w, 150, muted, 9)}
            {[80, 80 + w].map((x) => (
              <g key={x}>{line(x, 86, x, 215, mint, 3)}</g>
            ))}
            <rect
              x={80 + pos}
              y={126}
              width="48"
              height="48"
              rx="8"
              fill={blue}
            />
            {line(164 + dx, 70, 164 + dx, 232, gold, 2, true)}
            {grip(164 + dx, 70)}
            {label(80 + w / 2, 258, w + ' units')}
          </>
        ),
        stats: { Requested: 60 + dx, Maximum: w - 48, Position: pos },
      }
    },
  },
  'browser',
)

export const TextScale = scenario({
  title: 'Can the action still be read at double size?',
  hint: 'Increase the text size in this simulated counter. Compare a fixed button with one that wraps and grows. The example uses a fixed-width font and reserves two lines for large text.',
  ranges: [['Text scale (%)', 100, 200, 170]],
  choices: [['Layout', 'Fixed', 'Flexible']],
  render: ([scale], [grow]) => {
    const size = scale * 0.2
    const wrap = 13 * size * 0.6 > 246
    const rows = wrap && grow ? ['Increase', 'step'] : ['Increase step']
    const h = rows.length === 2 ? 118 : 64

    return show(
      <>
        <rect
          x="142"
          y={122 - h / 2}
          width="276"
          height={h}
          rx="12"
          fill={blue}
          opacity=".22"
        />
        <svg x="157" y={122 - h / 2} width="246" height={h} overflow="hidden">
          {rows.map((text, i) => (
            <text
              key={text}

              dominantBaseline="central"
              textAnchor="middle"
              fill={mint}
              textLength={text.length * size * 0.6}
              lengthAdjust="spacingAndGlyphs"
              transform={`translate(123 ${h / 2 + (i - (rows.length - 1) / 2) * 46}) scale(1 ${size / 24})`}
              className="learn-counter-label"
            >
              {text}
            </text>
          ))}
        </svg>
        {line(157, 50, 157, 194, gold, 2, true)}
        {line(403, 50, 403, 194, gold, 2, true)}
      </>,
      grow && wrap
        ? 'The label wraps to two lines. The control grows with the text.'
        : !wrap
          ? 'The label fits within the available width.'
          : 'The label no longer fits comfortably. Try the flexible layout.',
    )
  },
})
