import { expect, test } from 'vitest'
import { advance, buildMotionRun, initialMotion } from './motion-model'

test.each([
  { fps: 30, frameBasedPosition: 30, frameBasedVelocity: 40 },
  { fps: 60, frameBasedPosition: 80, frameBasedVelocity: 60 },
  { fps: 120, frameBasedPosition: 240, frameBasedVelocity: 100 },
])(
  'compares both update methods at $fps FPS over two seconds',
  ({ fps, frameBasedPosition, frameBasedVelocity }) => {
    const run = buildMotionRun(fps, 20)
    const finish = run[run.length - 1]
    expect(run).toHaveLength(2 * fps + 1)
    expect(finish.time).toBe(2)
    expect(finish.frameBased.position).toBeCloseTo(frameBasedPosition)
    expect(finish.frameBased.velocity).toBeCloseTo(frameBasedVelocity)
    expect(finish.elapsedTime.position).toBeCloseTo(80)
    expect(finish.elapsedTime.velocity).toBeCloseTo(60)
  },
)

test('one frame uses seconds and zero acceleration leaves velocity unchanged', () => {
  const firstFrame = buildMotionRun(30, 20)[1]
  expect(firstFrame.elapsedTime).toEqual(advance(initialMotion, 20, 1 / 30))
  expect(firstFrame.frameBased).toEqual(advance(initialMotion, 20, 1 / 60))

  const constant = buildMotionRun(120, 0).at(-1)!
  expect(constant.elapsedTime.position).toBeCloseTo(40)
  expect(constant.frameBased.position).toBeCloseTo(80)
  expect(constant.elapsedTime.velocity).toBe(20)
})
