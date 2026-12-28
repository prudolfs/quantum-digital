## Project and pick tiles

A true isometric projection foreshortens all three axes equally. Many games use a dimetric projection with a `2:1` ground diamond because it fits a regular pixel grid. Use world coordinates `(col, row, height)`, with positive height pointing up. Here a unit height raises the image by `28` pixels. Two ground coordinates can be recovered uniquely from a screen point once the height is known. Picking in this example assumes the ground plane.

## Depth, movement, and tile maps

Keep floor and actors in separate containers. Draw compact surface objects by the depth of their feet, here `col + row`. Tall or wide objects that overlap in complex ways can require per-footprint ordering, sliced art, or a depth buffer. Anchor sprite art at its ground contact point and load it with `Assets.load()` when replacing the generated shapes with textures. World positions and tile occupancy drive movement and collision. Changing the art leaves the simulation intact. [PixiJS assets guide](https://pixijs.com/8.x/guides/components/assets)

Store the tile map as rows of terrain IDs. Use one lookup for walkability and another for the view. For continuous motion, move in world coordinates, check the swept footprint or small substeps, then reproject the final world position. [The pathfinding example](/learn/animation-and-physics/advanced-pathfinding) computes a route around blocked tiles.

<!-- learn:experiment motion-tiles -->

## Example · Pick and sort a tile map

Click a floor diamond to move the orange marker. Blue blocks occupy blocked cells. Tile coordinates identify centers, so picking rounds to the nearest integer on each projected ground axis.

```ts
// src/main.ts
import { Container, Graphics } from 'pixi.js'
import { createScene } from './scene'

type Tile = { col: number; row: number }
const map = [
  '........',
  '..#.....',
  '...#....',
  '.....#..',
  '.#......',
  '........',
]
const halfWidth = 34
const halfHeight = 17
const elevation = 28
const origin = { x: 286, y: 67 }

function project({ col, row }: Tile, height = 0) {
  return {
    x: origin.x + (col - row) * halfWidth,
    y: origin.y + (col + row) * halfHeight - height * elevation,
  }
}

function pick(x: number, y: number, height = 0): Tile {
  const across = (x - origin.x) / halfWidth
  const down = (y - origin.y + height * elevation) / halfHeight
  return { col: Math.round((down + across) / 2), row: Math.round((down - across) / 2) }
}

const floorDiamond = [0, -halfHeight, halfWidth, 0, 0, halfHeight, -halfWidth, 0]

function drawBlock() {
  const x = halfWidth
  const y = halfHeight
  const h = elevation
  return new Graphics()
    .poly([0, y, -x, 0, -x, -h, 0, y - h]).fill(0x335da6)
    .poly([0, y, x, 0, x, -h, 0, y - h]).fill(0x274684)
    .poly([0, -y - h, x, -h, 0, y - h, -x, -h]).fill(0x79a9ff)
}

function place(view: Graphics, tile: Tile) {
  const { x, y } = project(tile)
  view.position.set(x, y)
  view.zIndex = tile.col + tile.row
}

const app = await createScene()
const floor = app.stage.addChild(new Container())
const objects = app.stage.addChild(new Container())
objects.sortableChildren = true

map.forEach((line, row) => {
  Array.from(line).forEach((kind, col) => {
    const tile = { col, row }
    const ground = new Graphics().poly(floorDiamond).fill(0x385569).stroke(0x658495)
    place(floor.addChild(ground), tile)
    if (kind === '#') place(objects.addChild(drawBlock()), tile)
  })
})

const marker = objects.addChild(new Graphics().circle(0, -8, 8).fill(0xffa768))
place(marker, { col: 0, row: 0 })
app.stage.on('pointerdown', ({ global }) => {
  const tile = pick(global.x, global.y)
  if (map[tile.row]?.[tile.col] === '.') place(marker, tile)
})
```

## Related lessons

- Compare tile projection with a perspective projection that uses depth. [3D basics](/learn/animation-and-physics/motion-3d-basics)

## Example setup

Use the [advanced practice project and shared scene helper](/learn/animation-and-physics/advanced-collision-detection#run-the-examples). Replace `src/main.ts` with this example.
