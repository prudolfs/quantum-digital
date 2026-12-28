## A* on a grid

Each cell is a node. Movement rules determine its edges. A* chooses the frontier node with the smallest `f = g + h`. The cost `g` measures the route already taken. The heuristic `h` estimates the remaining distance. Store predecessors and replace them whenever a cheaper route reaches a node. Reconstruct the path by walking those pointers backward from the goal.

For four directions, Manhattan distance times the cheapest possible step works. For eight directions with costs `1` and `√2`, octile distance works. If every diagonal costs `1`, use Chebyshev distance. An admissible heuristic never overestimates. With `h = 0`, A* becomes Dijkstra’s algorithm. A small visualizer can scan the frontier for its minimum. A larger search benefits from a priority queue.

## Corners and terrain

When adding diagonals, reject those that pass between blocked cardinal cells. A character with a footprint may need a grid expanded by its radius. To smooth the finished route, join waypoints only after a segment clearance test. To add terrain costs, charge for entering each tile and keep the heuristic scaled by the minimum movement cost. Replan when the goal or map changes, and use [arrive steering](/learn/animation-and-physics/advanced-steering-behaviors#desired-velocity-and-steering) to slow the agent near the last point.

<!-- learn:experiment motion-search -->

## Example · Compare route length and terrain cost

Click a walkable cell. Dark-blue tiles take four times as much effort to enter as normal tiles. Cyan cells show the chosen route.

```ts
// src/main.ts
import { Graphics } from 'pixi.js'
import { createScene } from './scene'

type Cell = { x: number; y: number }
type Frontier = { cell: Cell; key: string; cost: number; priority: number }
const keyOf = ({ x, y }: Cell) => `${x},${y}`
const distance = (a: Cell, b: Cell) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y)
const directions = [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]

function findPath(map: readonly string[], start: Cell, goal: Cell): Cell[] {
  const goalKey = keyOf(goal)
  const startKey = keyOf(start)
  const frontier: Frontier[] = [{ cell: start, key: startKey, cost: 0, priority: distance(start, goal) }]
  const costs = new Map([[startKey, 0]])
  const parents = new Map<string, Cell>()

  while (frontier.length) {
    frontier.sort((a, b) => b.priority - a.priority)
    const current = frontier.pop()!
    if (current.cost !== costs.get(current.key)) continue
    if (current.key === goalKey) {
      const route = [goal]
      while (keyOf(route.at(-1)!) !== startKey) {
        route.push(parents.get(keyOf(route.at(-1)!))!)
      }
      return route.reverse()
    }

    for (const direction of directions) {
      const cell = { x: current.cell.x + direction.x, y: current.cell.y + direction.y }
      const tile = map[cell.y]?.[cell.x]
      if (tile === undefined || tile === '#') continue
      const key = keyOf(cell)
      const cost = current.cost + (tile === '~' ? 4 : 1)
      if (cost >= (costs.get(key) ?? Infinity)) continue
      costs.set(key, cost)
      parents.set(key, current.cell)
      frontier.push({ cell, key, cost, priority: cost + distance(cell, goal) })
    }
  }
  return []
}

const map = [
  '................',
  '..~~~~...#......',
  '..~~~~...#..##..',
  '..~~~~...#..#...',
  '.....##.....#...',
  '........##..#...',
  '.............#..',
  '................',
]
const size = 40
const top = 20
const start = { x: 0, y: 3 }
const app = await createScene()
const board = app.stage.addChild(new Graphics())

function draw(goal: Cell) {
  const route = new Set(findPath(map, start, goal).map(keyOf))
  board.clear()
  map.forEach((row, y) => Array.from(row).forEach((tile, x) => {
    let color = tile === '#' ? 0x101827 : tile === '~' ? 0x244b78 : 0x42546c
    if (route.has(keyOf({ x, y }))) color = 0x299e94
    if (x === start.x && y === start.y) color = 0xfbbf24
    if (x === goal.x && y === goal.y) color = 0xf28559
    board.rect(x * size + 1, top + y * size + 1, size - 2, size - 2).fill(color)
  }))
}

app.stage.on('pointerdown', ({ global }) => {
  const goal = { x: Math.floor(global.x / size), y: Math.floor((global.y - top) / size) }
  const tile = map[goal.y]?.[goal.x]
  if (tile && tile !== '#') draw(goal)
})
draw({ x: 15, y: 3 })
```

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
