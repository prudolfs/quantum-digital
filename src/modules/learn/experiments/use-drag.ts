import type { PointerEvent } from 'react'

export function useDrag(
  move: (x: number, y: number) => void,
  axis: 'x' | 'xy' = 'x',
) {
  function update(event: PointerEvent<SVGSVGElement>) {
    const matrix = event.currentTarget.getScreenCTM()
    if (!matrix) return
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
      matrix.inverse(),
    )
    move(point.x, point.y)
  }
  return {
    className: axis === 'x' ? 'learn-drag learn-drag-horizontal' : 'learn-drag',
    onPointerDown(event: PointerEvent<SVGSVGElement>) {
      if (!event.isPrimary || event.button !== 0) return
      event.currentTarget.setPointerCapture(event.pointerId)
      update(event)
    },
    onPointerMove(event: PointerEvent<SVGSVGElement>) {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) update(event)
    },
  }
}
