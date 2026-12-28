import {
  lab,
  mint,
  blue,
  violet,
  gold,
  muted,
  trace,
  series,
  dot,
} from '../stage'

const cols = 14,
  rows = 7,
  start = 43,
  end = 54
const coord = (i: number) => [i % cols, Math.floor(i / cols)]
export function search(grid: number[], corners: boolean, steps: number) {
  const costs = Array<number>(grid.length).fill(Infinity)
  costs[start] = 0
  const open = new Set([start]),
    closed = new Set<number>(),
    parents: number[] = []
  const score = (i: number) => {
    const [x, y] = coord(i),
      dx = Math.abs(12 - x),
      dy = Math.abs(3 - y)
    return costs[i] + Math.max(dx, dy) + (Math.SQRT2 - 1) * Math.min(dx, dy)
  }
  let current = start
  while (open.size && closed.size < steps) {
    current = Array.from(open).reduce((a, b) => (score(a) <= score(b) ? a : b))
    open.delete(current)
    closed.add(current)
    if (current === end) break
    const [x, y] = coord(current)
    for (const dx of [-1, 0, 1])
      for (const dy of [-1, 0, 1]) {
        const next = current + dx + cols * dy
        if (
          x + dx < 0 ||
          x + dx >= cols ||
          y + dy < 0 ||
          y + dy >= rows ||
          grid[next] === 0 ||
          closed.has(next)
        )
          continue
        if (
          dx &&
          dy &&
          !corners &&
          (!grid[current + dx] || !grid[current + cols * dy])
        )
          continue
        const cost = costs[current] + Math.hypot(dx, dy) * grid[next]
        if (cost < costs[next]) {
          costs[next] = cost
          parents[next] = current
          open.add(next)
        }
      }
  }
  const route: number[] = []
  if (open.size || current === end)
    for (let i: number | undefined = current; i !== undefined; i = parents[i])
      route.push(i)
  return { open, closed, route, cost: costs[current] }
}
const map = series(cols * rows, (i) =>
  [5, 19, 33, 47, 61, 75, 37, 51, 65, 79, 93].includes(i)
    ? 0
    : [48, 49, 50, 62, 63, 64].includes(i)
      ? 4
      : 1,
)
export const Search = lab({
  title: 'Can a cheaper path take more steps?',
  hint: 'Paint walls or expensive terrain. Teal cells have been visited, amber dots are the frontier and the line follows the best candidate. Focus the grid and use arrows and Space to paint with the keyboard. Set corner cutting to 1 to allow diagonal shortcuts.',
  controls: [
    ['Expanded cells', 1, 98, 98],
    ['Cut corners (0 / 1)', 0, 1, 0],
  ],
  choices: ['Wall', 'Cost ×4', 'Erase'],
  initial: [...map, 44],
  keyboard: (v, key) => {
    const next = v.slice()
    const cursor = next.at(-1)!
    const [x, y] = coord(cursor)
    let target = cursor
    if (key === 'ArrowLeft') target -= Number(x > 0)
    else if (key === 'ArrowRight') target += Number(x < cols - 1)
    else if (key === 'ArrowUp') target -= y > 0 ? cols : 0
    else if (key === 'ArrowDown') target += y < rows - 1 ? cols : 0
    else if (key === ' ' || key === 'Enter') {
      if (cursor !== start && cursor !== end) next[3 + cursor] = [0, 4, 1][v[2]]
    } else return
    next[next.length - 1] = target
    return next
  },
  drag: (v, { x, y }) => {
    const i = Math.floor((x - 14) / 38),
      j = Math.floor((y - 17) / 38),
      n = i + j * cols
    if (i < 0 || i >= cols || j < 0 || j >= rows || n === start || n === end)
      return
    const next = v.slice()
    next[next.length - 1] = n
    next[3 + n] = [0, 4, 1][v[2]]
    return next
  },
  draw: ([steps, corner, , ...grid]) => {
    const cursor = grid.pop()!
    const { open, closed, route, cost } = search(grid, !!corner, steps)
    return {
      scene: (
        <>
          {grid.map((value, i) => {
            const [x, y] = coord(i)
            return (
              <g key={i} transform={`translate(${14 + x * 38} ${17 + y * 38})`}>
                <rect
                  stroke={i === cursor ? gold : undefined}
                  strokeWidth="4"
                  width="35"
                  height="35"
                  rx="4"
                  fill={
                    !value
                      ? muted
                      : value === 4
                        ? blue
                        : closed.has(i)
                          ? mint
                          : violet
                  }
                  fillOpacity={
                    !value
                      ? 0.85
                      : value === 4
                        ? 0.6
                        : closed.has(i)
                          ? 0.26
                          : 0.09
                  }
                />
                {open.has(i) && dot(17, 17, 5, gold)}
                {(i === start || i === end) &&
                  dot(17, 17, 13, i === start ? mint : gold)}
              </g>
            )
          })}
          {trace(
            route.map((i) => [
              31 + (i % cols) * 38,
              34 + Math.floor(i / cols) * 38,
            ]),
            mint,
            5,
          )}
        </>
      ),
      stats: {
        Visited: closed.size,
        Frontier: open.size,
        Cost: closed.has(end)
          ? cost.toFixed(2)
          : open.size
            ? 'Searching'
            : 'No path',
      },
    }
  },
})
