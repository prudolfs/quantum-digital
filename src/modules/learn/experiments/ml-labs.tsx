import {
  lab,
  blue,
  mint,
  gold,
  violet,
  muted,
  series,
  dot,
  trace,
  grip,
  line,
  label,
  clamp,
} from './stage'
import {
  digits,
  classify,
  gradientCheck,
  fit,
  gradients,
  approximate,
  target,
} from './ml-models'
const model = (config: Parameters<typeof lab>[0]) => lab(config, 'ml')
const percent = (n: number) => Math.round(n * 100) + '%'
function grid(input: number[]) {
  return input.map((n, i) => (
    <rect
      key={i}
      x={24 + (i % 5) * 37}
      y={20 + Math.floor(i / 5) * 37}
      width="34"
      height="34"
      rx="5"
      fill={n ? mint : muted}
      opacity={n ? 1 : 0.13}
    />
  ))
}
export const Mask = model({
  title: 'How many strokes can an eight lose?',
  hint: 'Drag the mask over a synthetic digit. A tiny fixed classifier compares the remaining pixels with ten templates. Bars show normalized similarity scores.',
  controls: [
    ['Digit', 0, 9, 8],
    ['Mask column', 0, 4, 2],
    ['Mask row', 0, 6, 3],
    ['Width (pixels)', 1, 5, 1],
  ],
  drag: ([d, , , w], { x, y }) => [
    d,
    Math.floor((x - 24) / 37),
    Math.floor((y - 20) / 37),
    w,
  ],
  draw: ([d, x, y, w]) => {
    const left = clamp(x - Math.floor(w / 2), 0, 5 - w)
    const input = digits[d].map((p, i) =>
      Math.floor(i / 5) === y && i % 5 >= left && i % 5 < left + w ? 0 : p,
    )
    const scores = classify(input),
      best = Math.max(...scores),
      winner = scores.indexOf(best)
    return {
      scene: (
        <>
          {grid(input)}
          <rect
            x={24 + left * 37}
            y={20 + y * 37}
            width={37 * w - 3}
            height="34"
            fill={gold}
            fillOpacity=".2"
            stroke={gold}
            strokeWidth="3"
          />
          {scores.map((s, i) => (
            <g key={i} transform={`translate(264 ${29 + 27 * i})`}>
              {label(-18, 0, String(i))}
              {line(4, 0, 4 + 183 * s, 0, i === winner ? gold : violet, 12)}
              {label(243, 0, percent(s))}
            </g>
          ))}
        </>
      ),
      stats: {
        Prediction: winner,
        Best: percent(best),
        Original: percent(scores[d]),
      },
    }
  },
})
export const Difference = model({
  title: 'Does a smaller step always improve the check?',
  hint: 'Check one weight of a sigmoid unit with target 1 and half squared error. The teal tangent is analytic. The amber line uses two loss samples. Shrink h until rounding gets in the way.',
  controls: [
    ['Weight index', 0, 2, 0],
    ['Step exponent', -16, 0, -1],
  ],
  drag: ([i], { x }) => [i, (x - 280) / 17],
  draw: ([i, e]) => {
    const h = 10 ** e,
      { loss, analytic, numeric } = gradientCheck(i, h)
    const y = (v: number) => 150 - 1800 * (v - loss(0))
    return {
      scene: (
        <>
          {line(280, 20, 280, 280, muted, 2, true)}
          {trace(
            series(241, (j) => [40 + j * 2, y(loss((j - 120) / 110))]),
            violet,
            5,
          )}
          {[analytic, numeric].map((s, k) => (
            <g key={k}>
              {line(
                60,
                y(loss(k ? h : 0) - s * ((k ? h : 0) + 1)),
                500,
                y(loss(k ? h : 0) + s * (1 - (k ? h : 0))),
                k ? gold : mint,
                3,
                !!k,
              )}
            </g>
          ))}
          {dot(280 - 220 * h, y(loss(-h)), 8, gold)}
          {dot(280 + 220 * h, y(loss(h)), 8, gold)}
          {label(110, 32, 'h = 10^' + e)}
        </>
      ),
      stats: {
        Analytic: analytic.toFixed(5),
        Numeric: numeric.toFixed(5),
        Error: Math.abs(analytic - numeric).toExponential(1),
      },
    }
  },
})
const lossY = (v: number) => 270 - v * 330
export const Penalty = model({
  title: 'Which penalty leaves the smallest validation loss?',
  hint: 'Fit a two-feature logistic model. One cue changes direction on held-out examples. Teal tracks training loss, amber tracks validation, and the dashed line shows validation without L2. Scrub across updates.',
  controls: [
    ['L2 penalty', 0, 0.5, 0.1, 0.01],
    ['Update', 0, 100, 60],
  ],
  drag: ([p], { x }) => [p, (x - 30) / 5],
  draw: ([p, n]) => {
    const run = fit(p),
      base = fit(0)
    return {
      scene: (
        <>
          {line(30, 270, 530, 270)}
          {line(30, 30, 30, 270)}
          <g strokeDasharray="5 6">
            {trace(
              base.map((v, i) => [30 + 5 * i, lossY(v.validation)]),
              muted,
            )}
          </g>
          {(['train', 'validation'] as const).map((key, i) => (
            <g key={key}>
              {trace(
                run.map((v, k) => [30 + 5 * k, lossY(v[key])]),
                i ? gold : mint,
                4,
              )}
              {dot(30 + 5 * n, lossY(run[n][key]), 9, i ? gold : mint)}
            </g>
          ))}
          {line(30 + 5 * n, 30, 30 + 5 * n, 270, violet, 2, true)}
        </>
      ),
      stats: {
        Train: run[n].train.toFixed(3),
        Validation: run[n].validation.toFixed(3),
        Gap: (run[n].validation - run[n].train).toFixed(3),
      },
    }
  },
})
export const Bumps = model({
  title: 'How few sigmoid pairs can follow the curve?',
  hint: 'Teal is the target from the Python example. Each pair adds one smooth step up and one down. Drag sideways to shift the edges and minimize mean squared error over 101 samples.',
  controls: [
    ['Pairs', 2, 32, 6],
    ['Shift (intervals)', -0.5, 0.5, 0, 0.01],
  ],
  drag: ([n], { x }) => [n, (x - 280) / 500],
  draw: ([n, s]) => {
    const values = series(101, (i) => approximate(i / 100, n, s))
    return {
      scene: (
        <>
          {line(30, 172, 530, 172)}
          {series(n, (i) => (
            <g key={i}>
              {line(
                30 + (500 * (i + s)) / n,
                25,
                30 + (500 * (i + s)) / n,
                275,
                muted,
                1,
                true,
              )}
            </g>
          ))}
          {trace(
            series(101, (i) => [30 + 5 * i, 172 - 195 * target(i / 100)]),
            mint,
            4,
          )}
          {trace(
            values.map((v, i) => [30 + 5 * i, 172 - 195 * v]),
            gold,
            4,
          )}
          {grip(280 + 500 * s, 270)}
        </>
      ),
      stats: {
        Units: n * 2,
        Samples: 101,
        MSE: (
          values.reduce((sum, v, i) => sum + (target(i / 100) - v) ** 2, 0) /
          101
        ).toFixed(5),
      },
    }
  },
})
const logY = (v: number) =>
  clamp(100 - 10 * Math.log10(Math.max(1e-18, v)), 20, 280)
export const Depth = model({
  title: 'How far does the gradient travel?',
  hint: 'Follow a unit gradient from right to left through 16-wide layers. The seed and input stay fixed. Gain scales the initial weights. Each grid step is four powers of ten.',
  controls: [
    ['Layers', 2, 24, 12],
    ['Gain', 0.5, 2, 1, 0.01],
  ],
  choices: ['Sigmoid', 'ReLU'],
  drag: ([, g, m], { x }) => [x / 22, g, m],
  draw: ([n, g, m]) => {
    const data = gradients(n, g, !!m)
    return {
      scene: (
        <>
          {[4, 0, -4, -8, -12, -16].map((k) => (
            <g key={k}>
              {label(50, 100 - 10 * k, '10^' + k)}
              {line(100, 100 - 10 * k, 530, 100 - 10 * k, muted, 1, true)}
            </g>
          ))}
          {trace(data.map((v, i) => [100 + (430 * i) / n, logY(v)]))}
          {data.map((v, i) => (
            <g key={i}>
              {dot(100 + (430 * i) / n, logY(v), 7, i ? mint : gold)}
            </g>
          ))}
        </>
      ),
      stats: { 'Input RMS': data[0].toExponential(1), Layers: n, 'End RMS': 1 },
    }
  },
})
export const Kernel = model({
  title: 'Which patch wins the pool?',
  hint: 'Drag the 3 × 3 window over a synthetic eight. A zero-padded filter produces the middle map. ReLU clips negative values. The box on the right takes the maximum of the outlined 2 × 2 block.',
  controls: [
    ['Column', 0, 3, 1],
    ['Row', 0, 5, 2],
  ],
  choices: ['Right edge', 'Bottom edge'],
  drag: ([, , m], { x, y }) => [
    Math.floor((x - 24) / 37),
    Math.floor((y - 20) / 37),
    m,
  ],
  draw: ([x, y, m]) => {
    const input = digits[8]
    const map = series(35, (i) => {
      let total = 0
      for (let u = -1; u <= 1; u++)
        for (let v = -1; v <= 1; v++) {
          const a = (i % 5) + u,
            b = Math.floor(i / 5) + v
          if (a >= 0 && a < 5 && b >= 0 && b < 7)
            total += input[a + b * 5] * (m ? v : u)
        }
      return Math.max(0, total)
    })
    const index = x - (x % 2) + 5 * (y - (y % 2)),
      pool = Math.max(...[0, 1, 5, 6].map((k) => map[index + k]))
    return {
      scene: (
        <>
          {grid(input)}
          <rect
            x={x * 37 - 13}
            y={y * 37 - 17}
            width="108"
            height="108"
            stroke={gold}
            strokeWidth="4"
            fill="none"
          />
          {map.map((v, i) => (
            <g key={i}>
              {label(
                274 + (i % 5) * 29,
                42 + Math.floor(i / 5) * 35,
                String(v),
                i === x + y * 5 ? gold : v ? mint : muted,
              )}
            </g>
          ))}
          <rect
            x={260 + (index % 5) * 29}
            y={25 + Math.floor(index / 5) * 35}
            width="58"
            height="70"
            stroke={gold}
            strokeWidth="3"
            fill="none"
          />
          {line(413, 146, 466, 146, blue, 3)}
          {dot(494, 146, 32, violet)}
          {label(494, 146, String(pool), gold)}
        </>
      ),
      stats: { Activation: map[x + 5 * y], Maximum: pool, Stride: 2 },
    }
  },
})
