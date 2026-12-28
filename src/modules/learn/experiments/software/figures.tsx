import {
  blue,
  gold,
  mint,
  violet,
  ink,
  muted,
  label,
  line,
  arrow,
  series,
  clamp,
} from '../stage'
export {
  blue,
  gold,
  mint,
  violet,
  ink,
  muted,
  label,
  line,
  arrow,
  series,
  clamp,
}
export type Row = [name: string, value: string | number, color?: string]

export function flow(rows: Row[]) {
  const gap = 506 / rows.length
  return (
    <>
      {rows.map(([name, value, color = mint], i) => {
        const x = 27 + gap * (i + 0.5)
        return (
          <g key={i} transform={`translate(${x} 122)`}>
            {i > 0 && arrow(-gap + 32, 0, gap - 67, 0, muted)}
            <circle r="31" fill={ink} stroke={color} strokeWidth="3" />
            <circle r="23" fill={color} opacity=".2" />
            {label(0, 0, String(i + 1), color)}
            {label(0, -65, name)}
            {label(0, 68, String(value), color)}
          </g>
        )
      })}
    </>
  )
}
export type Span = [name: string, start: number, end: number, color?: string]
export function lanes(rows: Span[], max: number, cursor?: number, unit = 'ms') {
  const x = (t: number) => 138 + 386 * clamp(t / max, 0, 1)
  return (
    <>
      {series(5, (i) => (
        <g key={i}>
          {line(x((i * max) / 4), 45, x((i * max) / 4), 229, muted, 1, true)}
          {i % 2 === 0 &&
            label(x((i * max) / 4), 22, String(Math.round((i * max) / 4)))}
        </g>
      ))}
      {label(68, 22, unit)}
      {rows.map(([name, a, b, c = mint], i) => {
        const y = 44 + ((i + 0.5) * 186) / rows.length
        return (
          <g key={i}>
            {label(65, y, name)}
            <rect
              x={x(a)}
              y={y - 10}
              rx="6"
              width={Math.max(3, x(b) - x(a))}
              height="20"
              fill={c}
              opacity={cursor !== undefined && cursor < a ? 0.22 : 1}
            />
          </g>
        )
      })}
      {cursor !== undefined && line(x(cursor), 41, x(cursor), 231, gold, 4)}
    </>
  )
}
export function bars(
  rows: [name: string, value: number, color?: string][],
  max: number,
  unit = '',
) {
  return (
    <>
      {rows.map(([name, v, c = mint], i) => {
        const y = 20 + (204 * (i + 0.5)) / rows.length
        return (
          <g key={i}>
            {label(82, y, name)}
            {line(173, y, 406, y, muted, 2)}
            <rect
              x="170"
              y={y - 11}
              rx="4"
              width={clamp(v / max, 0, 1) * 244}
              height="22"
              fill={c}
            />
            {label(484, y, v + unit, c)}
          </g>
        )
      })}
    </>
  )
}
export function cells(
  count: number,
  paint: (i: number) => string,
  caption: string,
) {
  return (
    <>
      {series(count, (i) => (
        <rect
          key={i}
          x={32 + (i % 12) * 42}
          y={38 + Math.floor(i / 12) * 44}
          rx="5"
          width="34"
          height="34"
          fill={paint(i)}
        />
      ))}
      {label(280, 207, caption)}
    </>
  )
}
export function phone(rows: Row[]) {
  return (
    <>
      {rows.map(([name, value, c = mint], i) => {
        const x = 280 + 177 * (i - (rows.length - 1) / 2)
        return (
          <g key={i} transform={`translate(${x} 122)`}>
            <rect
              x="-73"
              y="-104"
              width="146"
              height="208"
              rx="22"
              fill={ink}
              stroke={muted}
              strokeWidth="3"
            />
            {line(-16, -90, 16, -90, muted, 5)}
            <rect
              x="-62"
              y="-75"
              width="124"
              height="112"
              rx="10"
              fill={c}
              opacity=".16"
            />
            {label(0, -18, String(value), c)}
            {label(0, 66, name)}
          </g>
        )
      })}
    </>
  )
}
