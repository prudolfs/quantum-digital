import {
  lab,
  series,
  dot,
  grip,
  trace,
  label,
  line,
  mint,
  violet,
  gold,
  muted,
  blue,
  type Point,
} from './stage'
import { target } from './ml-models'

const model = (config: Parameters<typeof lab>[0]) => lab(config, 'ml')
const pct = (x: number) => Math.round(x * 100) + '%'

export const Batches = model({
  title: 'Which examples get the last update?',
  hint: 'Each tile is one example. Drag across the shuffled set to change the batch size. Alternating colors separate full batches. Amber marks the final partial batch.',
  controls: [
    ['Batch size', 2, 16, 8],
    ['Examples', 17, 48, 35],
  ],
  choices: ['Keep tail', 'Drop tail'],
  drag: ([, n, drop], { x }) => [2 + ((x - 40) * 14) / 480, n, drop],
  draw: ([size, n, drop]) => {
    const tail = n % size
    const used = drop ? n - tail : n
    return {
      scene: (
        <>
          {series(n, (i) => (
            <rect
              key={i}
              x={34 + (i % 12) * 42}
              y={38 + Math.floor(i / 12) * 51}
              width={32}
              height={40}
              rx={6}
              fill={
                i >= n - tail ? gold : Math.floor(i / size) % 2 ? blue : mint
              }
              opacity={i >= used ? 0.2 : 1}
            />
          ))}
          {label(
            280,
            268,
            tail
              ? (drop ? 'Skipped ' : 'Kept ') + tail + ' in the tail'
              : 'All batches full',
          )}
        </>
      ),
      stats: { Updates: Math.ceil(used / size), Used: used, Skipped: n - used },
    }
  },
})

export function probabilities(logits: number[]) {
  const max = Math.max(...logits)
  const exp = logits.map((x) => Math.exp(x - max))
  const sum = exp.reduce((a, b) => a + b)
  return exp.map((x) => x / sum)
}
export const Softmax = model({
  title: 'Can every score rise without changing the prediction?',
  hint: 'The correct digit is 8. Drag to raise its logit, then add a shared offset to all three logits. Compare the normalized bars and the loss. The calculation subtracts the largest logit first.',
  controls: [
    ['Logit for 8', -4, 6, 1, 0.1],
    ['Shared offset', 0, 1000, 0],
  ],
  drag: ([, bias], { x }) => [(x - 90) / 40 - 4, bias],
  draw: ([z, bias]) => {
    const scores = [2, z, 0].map((x) => x + bias)
    const p = probabilities(scores)
    return {
      scene: (
        <>
          {[3, 8, 9].map((n, i) => (
            <g key={n} transform={`translate(0 ${57 + i * 92})`}>
              {label(36, 0, String(n))}
              {line(80, 0, 410, 0, muted, 2)}
              <rect
                x={80}
                y={-13}
                width={330 * p[i]}
                height={26}
                rx={5}
                fill={i === 1 ? gold : mint}
              />
              {label(489, 0, scores[i].toFixed(1), violet)}
            </g>
          ))}
        </>
      ),
      stats: {
        'P(8)': pct(p[1]),
        Loss: (-Math.log(p[1])).toFixed(3),
        Gradient: (p[1] - 1).toFixed(3),
      },
    }
  },
})

export function hingeApprox(x: number, n: number) {
  const i = Math.min(n - 1, Math.floor(x * n))
  return target(i / n) + (x * n - i) * (target((i + 1) / n) - target(i / n))
}
const plotY = (v: number) => 150 - 208 * v
const gradientPath = (v: number[]) =>
  v.map((a, i): Point => [
    520 - i * 40,
    110 - 21 * Math.log10(Math.max(1e-8, a)),
  ])
const magnitude = (v: number) => (v === 0 ? '0' : v.toExponential(1))

export const Hinges = model({
  title: 'Where does a straight segment miss the curve?',
  hint: 'Teal shows the target from the code. Each purple knot changes the slope of the approximation. Drag the amber probe between knots, then double the segment count.',
  controls: [
    ['Segments', 1, 20, 5],
    ['Probe (%)', 0, 100, 31],
  ],
  drag: ([n], { x }) => [n, (x - 30) / 5],
  draw: ([n, at]) => {
    const point = (x: number): Point => [30 + x * 500, plotY(target(x))]
    const points = series(n + 1, (i) => point(i / n))
    const x = at / 100,
      [px, py] = point(x),
      value = hingeApprox(x, n)
    return {
      scene: (
        <>
          {line(30, 150, 530, 150)}
          {trace(
            series(201, (i) => point(i / 200)),
            mint,
            4,
          )}
          {trace(points, violet, 4)}
          {points.map(([u, v], i) => (
            <g key={i}>{dot(u, v, 6, violet)}</g>
          ))}
          {line(px, 15, px, 285, gold, 2, true)}
          {dot(px, py)}
          {grip(px, plotY(value))}
        </>
      ),
      stats: {
        Target: target(x).toFixed(3),
        Estimate: value.toFixed(3),
        Error: Math.abs(value - target(x)).toFixed(3),
      },
    }
  },
})

export const Shortcut = model({
  title: 'What does the shortcut carry?',
  hint: 'In this scalar model each branch multiplies its input by b. The shortcut changes the derivative from b to 1 + b. Send a unit gradient backward and compare magnitudes on a log scale. Each horizontal guide marks a power of ten.',
  controls: [
    ['Blocks', 1, 12, 6],
    ['Branch b', -1, 1, -0.2, 0.05],
  ],
  drag: ([n], { x }) => [n, (x - 280) / 240],
  draw: ([n, b]) => {
    const values = (factor: number) =>
      series(n + 1, (i) => Math.abs(factor) ** i)
    const plain = values(b),
      skip = values(1 + b)
    return {
      scene: (
        <>
          {[4, 0, -4, -8].map((t) => (
            <g key={t}>
              {line(44, 110 - t * 21, 528, 110 - t * 21, muted, 1, true)}
              {label(23, 110 - t * 21, String(t))}
            </g>
          ))}
          {[plain, skip].map((v, i) => (
            <g key={i}>
              {trace(gradientPath(v), i ? mint : violet, 4)}
              {gradientPath(v).map(([x, y], j) => (
                <g key={j}>{dot(x, y, 6, i ? mint : violet)}</g>
              ))}
            </g>
          ))}
        </>
      ),
      stats: {
        'Plain · purple': magnitude(plain[n]),
        'Skip · teal': magnitude(skip[n]),
        'Axis floor': '1e-8',
      },
    }
  },
})

export const Pooling = model({
  title: 'Will the same readout fit a larger image?',
  hint: 'The input grid stays the same size on screen. Each 2 × 2 pool halves both dimensions, rounding down. Resize the input from 8 to 28 and count the features that reach the dense layer. Hold the final channel count at 32.',
  controls: [
    ['Input side', 8, 28, 8],
    ['Pooling steps', 1, 3, 2],
  ],
  drag: ([, steps], { x }) => [8 + (x - 30) / 25, steps],
  draw: ([side, steps]) => {
    const sizes = series(steps + 1, (i) => Math.floor(side / 2 ** i))
    const out = sizes[steps]
    return {
      scene: (
        <>
          {sizes.map((n, i) => {
            const x = [135, 335, 443, 512][i],
              unit = 196 / side,
              d = unit * n
            return (
              <g key={i} transform={`translate(${x} 135)`}>
                <rect
                  x={-d / 2}
                  y={-d / 2}
                  width={d}
                  height={d}
                  fill={i === steps ? gold : mint}
                  opacity={0.35}
                />
                {series(n + 1, (j) => (
                  <g key={j}>
                    {line(
                      j * unit - d / 2,
                      -d / 2,
                      j * unit - d / 2,
                      d / 2,
                      mint,
                      1,
                    )}
                    {line(
                      -d / 2,
                      j * unit - d / 2,
                      d / 2,
                      j * unit - d / 2,
                      mint,
                      1,
                    )}
                  </g>
                ))}
                {label(0, 125, n + '²')}
              </g>
            )
          })}
        </>
      ),
      stats: { Side: out, Channels: 32, Features: out * out * 32 },
    }
  },
})
