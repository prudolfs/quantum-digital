import { describe, expect, it } from 'vitest'
import { forward, gradientTrace, weightProbe } from './network'
import { gradientStep, quadraticLoss, trainingRun } from './optimization'

describe('machine-learning lesson calculations', () => {
  it('uses the same network in the forward pass and the gradient check', () => {
    const values = forward()
    expect(values.z1).toBeCloseTo(0.07)
    expect(values.z2).toBeCloseTo(0.2)
    expect(values.prediction).toBeCloseTo(0.55746, 5)
    expect(gradientTrace().weightGradient).toBeCloseTo(-0.031894, 6)
    expect(weightProbe(0.01).slope).toBeCloseTo(
      gradientTrace().weightGradient,
      6,
    )
  })

  it('lowers the quadratic loss with the default rate and overshoots with a large rate', () => {
    const initial = -1
    const ordinary = gradientStep(initial, 0.2)
    const oversized = gradientStep(initial, 1.05)
    expect(ordinary).toBeCloseTo(0.2)
    expect(quadraticLoss(ordinary)).toBeCloseTo(3.24)
    expect(oversized).toBeCloseTo(5.3)
    expect(quadraticLoss(oversized)).toBeGreaterThan(quadraticLoss(initial))
  })

  it('shows a real divergence between training and validation loss after an early checkpoint', () => {
    const checkpoints = trainingRun()
    const first = checkpoints[0]
    const last = checkpoints[checkpoints.length - 1]
    const chosen = checkpoints.reduce((best, point) =>
      point.validation < best.validation ? point : best,
    )
    expect(checkpoints).toEqual(trainingRun())
    expect(first.train).toBeCloseTo(2.25)
    expect(chosen.epoch).toBeGreaterThan(first.epoch)
    expect(chosen.epoch).toBeLessThan(last.epoch)
    expect(last.train).toBeLessThan(chosen.train)
    expect(last.validation).toBeGreaterThan(chosen.validation)
    expect(last.test).toBeGreaterThan(chosen.test)
  })
})
