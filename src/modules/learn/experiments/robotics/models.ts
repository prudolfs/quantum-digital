export const threshold = 4.5
export const start = 0.4
export const settle = 1.2

// A prescribed load pulse. An independent controller watches the shared rail.
export function rail(resistance: number, time: number) {
  const current = time < start ? 0.2 : time < settle ? 2 : 0.6
  const voltage = 5 - current * resistance
  return { current, voltage, low: voltage < threshold }
}

export const gravity = 9.81
export const massWithCamera = 1.2
export const rest = { height: 0, speed: 0 }
export type Motion = typeof rest

// One second per trial. Up is positive. Thrust is constant within a trial.
export function flight(
  initial: Motion,
  mass: number,
  thrust: number,
  time: number,
) {
  const acceleration = (thrust - mass * gravity) / mass
  return {
    height:
      initial.height + initial.speed * time + (acceleration * time ** 2) / 2,
    speed: initial.speed + acceleration * time,
  }
}

export function brakeThrust(mass: number, speed: number) {
  return mass * (gravity - speed)
}
